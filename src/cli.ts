import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { parseArgs } from "node:util";
import { ErreurConfig, lireConfig } from "./config.js";
import type { Fiche } from "./fiche.js";
import { FICHES } from "./fiches/index.js";
import { modifie } from "./git.js";
import { type Constat, nonProuve } from "./modele.js";
import { type Contexte, type Projet, jugerCommit, jugerTout } from "./moteur.js";
import { estBloquant, rendre } from "./rendu.js";

export interface Sortie {
  readonly code: number;
  readonly stdout: string;
  readonly stderr: string;
}

export interface Lieu {
  readonly racine: string;
  readonly env: NodeJS.ProcessEnv;
  readonly fiches?: readonly Fiche[];
}

const DELAI_MS = { check: 2 * 60_000, verify: 15 * 60_000 };

const AIDE = `Usage : drwil-next <commande>

  check       contrôles rapides, au commit
  verify      toutes les preuves
    --cadrage <fichier>   critères d'acceptation (sur une PR, lus dans sa description)
    --base <ref>          point de comparaison du code modifié (défaut : origin/main)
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
  readonly pull_request?: { readonly body: string | null };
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

const estErreurDArguments = (e: unknown): e is Error =>
  e instanceof Error && String((e as NodeJS.ErrnoException).code).startsWith("ERR_PARSE_ARGS");

/** Une demande non comprise n'est jamais un succès : une CI qui appelle une commande absente doit échouer. */
export function lancer(args: readonly string[], lieu: Lieu): Sortie {
  const [commande, ...reste] = args;
  if (args.length === 1 && commande === "--version") return { code: 0, stdout: `${version()}\n`, stderr: "" };
  if (args.length === 1 && commande === "--help") return { code: 0, stdout: AIDE, stderr: "" };
  if (commande !== "check" && commande !== "verify") {
    const demande = commande === undefined ? "Aucune commande donnée." : `Commande inconnue : ${args.join(" ")}`;
    return { code: 2, stdout: "", stderr: `${demande}\n\n${AIDE}` };
  }
  try {
    return juger(commande, reste, lieu);
  } catch (e) {
    if (e instanceof ErreurConfig || e instanceof ErreurUsage || estErreurDArguments(e))
      return { code: 2, stdout: "", stderr: `${e.message}\n` };
    throw e;
  }
}
