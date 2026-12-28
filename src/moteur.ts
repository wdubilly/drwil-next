import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { Config } from "./config.js";
import { jugerCouverture, jugerDiff, sansExclus } from "./couverture.js";
import { cite, jugerCriteres, lireCadrage, motifDe } from "./criteres.js";
import { type Cadre, type Issue, executer } from "./execution.js";
import type { Demande, Fiche } from "./fiche.js";
import { chercherDansBase, fichiers, lignesModifiees } from "./git.js";
import { type CasDeTest, lireJunit } from "./junit.js";
import { type Mesure, lireLcov } from "./lcov.js";
import { jugerLiens } from "./liens.js";
import { type Constat, type IdPreuve, PREUVES, type Resultat, echec, nonProuve, prouve } from "./modele.js";

export interface Projet {
  readonly racine: string;
  readonly env: NodeJS.ProcessEnv;
  readonly config: Config;
  readonly fiche: Fiche | undefined;
  readonly delaiMs: number;
}

export interface Contexte {
  readonly base: string;
  /** Texte du cadrage, ou la raison de son absence. */
  readonly cadrage: { readonly texte: string } | { readonly absent: Constat };
}

const LIGNES_AFFICHEES = 30;

function fin(sortie: string): string[] {
  const lignes = sortie.trimEnd().split(/\r?\n/);
  const coupees = lignes.length - LIGNES_AFFICHEES;
  return coupees > 0 ? [`(${String(coupees)} lignes masquées)`, ...lignes.slice(-LIGNES_AFFICHEES)] : lignes;
}

function selonCode(issue: Issue): Constat {
  if (!issue.fini) return nonProuve(...fin(issue.raison));
  return issue.code === 0 ? prouve() : echec(...fin(issue.sortie));
}

function lire(chemin: string): string {
  try {
    return readFileSync(chemin, "utf8");
  } catch {
    return "";
  }
}

const cadreDe = ({ racine, env, delaiMs }: Projet, fiche: Fiche): Cadre => ({
  racine,
  env,
  delaiMs,
  outils: fiche.outils,
});

function parCommande(projet: Projet, id: IdPreuve, moment: Demande["moment"]): Constat {
  const { fiche, config } = projet;
  if (!fiche) return nonProuve(`aucune fiche pour la technologie « ${config.technologie} »`);
  const commande = fiche.commandes[id];
  if (!commande) return nonProuve("aucun outil ne fournit encore cette preuve");
  return selonCode(executer(commande({ moment, sources: config.sources }), cadreDe(projet, fiche)));
}

interface Mesures {
  readonly tests: Constat;
  readonly cas: CasDeTest[] | null;
  readonly couverture: { readonly mesures: Map<string, Mesure>; readonly estCode: Fiche["estCode"] } | null;
}

function jugerTests(issue: Issue, cas: CasDeTest[] | null): Constat {
  const parCode = selonCode(issue);
  if (parCode.etat !== "prouvé") return parCode;
  if (!cas) return nonProuve("rapport de tests absent, vide ou tronqué");
  const compter = (voulue: CasDeTest["issue"]) => cas.filter((c) => c.issue === voulue).length;
  const echoues = cas.filter((c) => c.issue === "échoué");
  if (echoues.length > 0) return echec(...echoues.map((c) => `échoué : ${c.nom}`));
  if (compter("réussi") === 0) return nonProuve("aucun test n'a tourné");
  const sautes = compter("sauté");
  return prouve(`${String(compter("réussi"))} test(s)${sautes > 0 ? `, ${String(sautes)} sauté(s)` : ""}`);
}

/** Un seul lancement des tests sert à quatre preuves. */
function mesurer(projet: Projet): Mesures {
  const { fiche, config } = projet;
  if (!fiche?.tests) {
    const raison = fiche
      ? "la fiche ne dit pas comment lancer les tests"
      : `aucune fiche pour la technologie « ${config.technologie} »`;
    return { tests: nonProuve(raison), cas: null, couverture: null };
  }
  // Hors du projet, et neuf : un rapport laissé par un passage précédent ne peut pas être relu.
  const dossier = mkdtempSync(join(tmpdir(), "preuves-"));
  try {
    const rapports = { dossier, junit: join(dossier, "junit.xml"), lcov: join(dossier, "couverture", "lcov.info") };
    const issue = executer(fiche.tests(rapports), cadreDe(projet, fiche));
    if (!issue.fini) return { tests: selonCode(issue), cas: null, couverture: null };
    const cas = lireJunit(lire(rapports.junit));
    const mesures = lireLcov(lire(rapports.lcov), projet.racine);
    const couverture = mesures.size > 0 ? { mesures, estCode: fiche.estCode } : null;
    return { tests: jugerTests(issue, cas), cas, couverture };
  } finally {
    rmSync(dossier, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
  }
}

function jugerCadrage({ racine, fiche }: Projet, { cadrage, base }: Contexte, cas: CasDeTest[] | null): Constat {
  if ("absent" in cadrage) return cadrage.absent;
  const lu = lireCadrage(cadrage.texte);
  const ids = lu.criteres.filter((c) => !c.humain).map((c) => c.id);
  if (!fiche || !cas || ids.length === 0) return jugerCriteres(lu, cas);
  const avant = chercherDansBase(racine, base, ids.map(motifDe).join("|"));
  if (!avant) return nonProuve(`base de comparaison introuvable : ${base} (option --base)`);
  const anciens = avant.filter(({ fichier }) => fiche.estTest(fichier));
  return jugerCriteres(lu, cas, new Set(ids.filter((id) => anciens.some(({ texte }) => cite(id, texte)))));
}

function jugerDocumentation(racine: string): Constat {
  const tous = fichiers(racine, []);
  return tous ? jugerLiens(racine, tous) : nonProuve("git ne répond pas");
}

function jugerMesures(projet: Projet, contexte: Contexte): Map<string, Constat> {
  const { racine, config } = projet;
  const { tests, cas, couverture } = mesurer(projet);
  const constats = new Map([
    ["tests", tests],
    ["criteres", jugerCadrage(projet, contexte, cas)],
    ["documentation", jugerDocumentation(racine)],
  ]);

  const suivis = fichiers(racine, config.sources);
  if (!couverture || !suivis) {
    const constat = nonProuve(suivis ? "rapport de couverture absent ou vide" : "git ne répond pas");
    return constats.set("couverture", constat).set("diff", constat);
  }
  const code = sansExclus(suivis.filter(couverture.estCode), config);
  constats.set("couverture", jugerCouverture(code, couverture.mesures, config));
  const modifies = lignesModifiees(racine, contexte.base);
  constats.set(
    "diff",
    modifies
      ? jugerDiff(code, couverture.mesures, modifies)
      : nonProuve(`base de comparaison introuvable : ${contexte.base} (option --base)`),
  );
  return constats;
}

function dispenser(constat: Constat, raison: string | undefined): Constat {
  return raison !== undefined && constat.etat === "non prouvé"
    ? { ...constat, libre: `dispense : ${raison}` }
    : constat;
}

/** Contrôles rapides, au commit. */
export function jugerCommit(projet: Projet): Resultat[] {
  return PREUVES.filter((p) => p.commit).map((preuve) => ({
    preuve,
    ...dispenser(parCommande(projet, preuve.id, "commit"), projet.config.dispenses[preuve.id]),
  }));
}

/** Toutes les preuves. */
export function jugerTout(projet: Projet, contexte: Contexte): Resultat[] {
  const mesures = jugerMesures(projet, contexte);
  return PREUVES.map((preuve) => ({
    preuve,
    ...dispenser(
      mesures.get(preuve.id) ?? parCommande(projet, preuve.id, "complet"),
      projet.config.dispenses[preuve.id],
    ),
  }));
}
