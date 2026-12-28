import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { parseArgs } from "node:util";
import { ErreurConfig, lireConfig } from "./config.js";
import type { Fiche } from "./fiche.js";
import { FICHES } from "./fiches/index.js";
import { type Declencheur, garder } from "./garde.js";
import { depotDistant, modifie } from "./git.js";
import { type Appeler, ErreurGithub, Github } from "./github.js";
import { type Constat, nonProuve } from "./modele.js";
import { type Contexte, type Projet, jugerCommit, jugerTout } from "./moteur.js";
import { estBloquant, rendre } from "./rendu.js";
import { lireProtections } from "./statut.js";

export interface Sortie {
  readonly code: number;
  readonly stdout: string;
  readonly stderr: string;
}

export interface Lieu {
  readonly racine: string;
  readonly env: NodeJS.ProcessEnv;
  readonly fiches?: readonly Fiche[];
  readonly appeler?: Appeler;
}

const DELAI_MS = { check: 2 * 60_000, verify: 15 * 60_000 };

const AIDE = `Usage : drwil-next <commande>

  check       contrôles rapides, au commit
  verify      toutes les preuves
    --cadrage <fichier>   critères d'acceptation (sur une PR, lus dans sa description)
    --base <ref>          point de comparaison du code modifié (défaut : origin/main)
  status      ce qui protège vraiment la branche principale, lu sur GitHub
  garde       en CI, depuis la branche principale : refuse une PR à risque sans l'accord d'un humain
  --version   version installée
  --help      cette aide

Codes de retour : 0 accepté, 1 refusé, 2 demande ou configuration non comprise.
`;

class ErreurUsage extends Error {}

function version(): string {
  const manifeste = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8")) as {
    version: string;
  };
  return manifeste.version;
}

interface Evenement {
  readonly before?: string;
  readonly after?: string;
  readonly pull_request?: {
    readonly body: string | null;
    readonly number: number;
    readonly head: { readonly sha: string };
  };
}

function lireEvenement(env: NodeJS.ProcessEnv): Evenement {
  const chemin = env["GITHUB_EVENT_PATH"];
  return chemin ? (JSON.parse(readFileSync(chemin, "utf8")) as Evenement) : {};
}

function cadrageDe(fichier: string | undefined, evenement: Evenement, { racine, env }: Lieu): Contexte["cadrage"] {
  if (fichier !== undefined) {
    try {
      return { texte: readFileSync(resolve(racine, fichier), "utf8") };
    } catch {
      throw new ErreurUsage(`Cadrage introuvable : ${fichier}`);
    }
  }
  if (evenement.pull_request) return { texte: evenement.pull_request.body ?? "" };
  const absent: Constat =
    env["GITHUB_EVENT_NAME"] === "push"
      ? { ...nonProuve(), libre: "pas de PR : les critères ont été jugés sur la sienne" }
      : nonProuve("aucun cadrage donné (option --cadrage)");
  return { absent };
}

function baseDe(option: string | undefined, evenement: Evenement, env: NodeJS.ProcessEnv): string {
  if (option !== undefined) return option;
  if (env["GITHUB_BASE_REF"]) return `origin/${env["GITHUB_BASE_REF"]}`;
  return evenement.before ?? "origin/main";
}

function juger(commande: "check" | "verify", args: string[], lieu: Lieu): Sortie {
  const { racine, env, fiches = FICHES } = lieu;
  const { values } = parseArgs({
    args,
    options: commande === "verify" ? { base: { type: "string" }, cadrage: { type: "string" } } : {},
  });
  const { base, cadrage } = values as { base?: string; cadrage?: string };
  const config = lireConfig(racine);
  const fiche = fiches.find((f) => f.id === config.technologie);
  const projet: Projet = { racine, env, config, fiche, delaiMs: DELAI_MS[commande] };
  const notes: string[] = [];
  let resultats;
  if (commande === "check") {
    resultats = jugerCommit(projet);
    notes.push("Contrôles rapides seulement : « verify » juge le reste.");
  } else {
    const evenement = lireEvenement(env);
    resultats = jugerTout(projet, {
      base: baseDe(base, evenement, env),
      cadrage: cadrageDe(cadrage, evenement, lieu),
    });
    if (modifie(racine))
      notes.push("Des fichiers ne sont pas commités : ce verdict ne vaut pas pour le dernier commit.");
  }
  return { code: resultats.some(estBloquant) ? 1 : 0, stdout: rendre(resultats, notes), stderr: "" };
}

function declencheurDe({ pull_request: pr, after }: Evenement): Declencheur {
  if (pr) return { type: "pr", numero: pr.number, commit: pr.head.sha };
  if (after !== undefined) return { type: "fusion", commit: after };
  throw new ErreurUsage("« garde » se lance en CI, sur une PR ou sur un push de la branche principale.");
}

function githubDe({ env, appeler = fetch }: Lieu, depot: string | undefined): Github {
  const jeton = env["GITHUB_TOKEN"] ?? env["GH_TOKEN"];
  if (!depot || !jeton) throw new ErreurUsage("Il faut GITHUB_REPOSITORY (« compte/dépôt ») et GITHUB_TOKEN.");
  return new Github(env["GITHUB_API_URL"] ?? "https://api.github.com", depot, jeton, appeler);
}

async function direStatut(args: string[], lieu: Lieu): Promise<Sortie> {
  parseArgs({ args, options: {} });
  const depot = lieu.env["GITHUB_REPOSITORY"] ?? depotDistant(lieu.racine);
  const lignes = await lireProtections(githubDe(lieu, depot));
  const texte = lignes.flatMap((l) => [
    `${l.etat.padEnd(12)}${l.libelle}`,
    ...l.detail.map((d) => `              ${d}`),
  ]);
  return { code: lignes.some((l) => l.etat === "échec") ? 1 : 0, stdout: `${texte.join("\n")}\n`, stderr: "" };
}

async function jugerGarde(args: string[], lieu: Lieu): Promise<Sortie> {
  const { racine, env, fiches = FICHES } = lieu;
  parseArgs({ args, options: {} });
  const declencheur = declencheurDe(lireEvenement(env));
  const config = lireConfig(racine);
  const fiche = fiches.find((f) => f.id === config.technologie);
  if (!fiche) throw new ErreurConfig(`aucune fiche pour la technologie « ${config.technologie} »`);
  const github = githubDe(lieu, env["GITHUB_REPOSITORY"]);
  const { accepte, lignes } = await garder(github, declencheur, fiche, config);
  const verdict = `VERDICT : ${accepte ? "ACCEPTÉ" : "REFUSÉ"}`;
  return { code: accepte ? 0 : 1, stdout: [...lignes, "", verdict, ""].join("\n"), stderr: "" };
}

const estErreurDArguments = (e: unknown): e is Error =>
  e instanceof Error && String((e as NodeJS.ErrnoException).code).startsWith("ERR_PARSE_ARGS");

/** Une demande non comprise n'est jamais un succès : une CI qui appelle une commande absente doit échouer. */
export async function lancer(args: readonly string[], lieu: Lieu): Promise<Sortie> {
  const [commande, ...reste] = args;
  if (args.length === 1 && commande === "--version") return { code: 0, stdout: `${version()}\n`, stderr: "" };
  if (args.length === 1 && commande === "--help") return { code: 0, stdout: AIDE, stderr: "" };
  if (!["check", "verify", "garde", "status"].includes(String(commande))) {
    const demande = commande === undefined ? "Aucune commande donnée." : `Commande inconnue : ${args.join(" ")}`;
    return { code: 2, stdout: "", stderr: `${demande}\n\n${AIDE}` };
  }
  try {
    if (commande === "garde") return await jugerGarde(reste, lieu);
    if (commande === "status") return await direStatut(reste, lieu);
    return juger(commande === "check" ? "check" : "verify", reste, lieu);
  } catch (e) {
    if (e instanceof ErreurConfig || e instanceof ErreurUsage || estErreurDArguments(e))
      return { code: 2, stdout: "", stderr: `${e.message}\n` };
    if (e instanceof ErreurGithub) return { code: 1, stdout: "", stderr: `Non prouvé : ${e.message}\n` };
    throw e;
  }
}
