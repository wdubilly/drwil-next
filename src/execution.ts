import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import type { Commande } from "./fiche.js";

export type Issue =
  | { readonly fini: true; readonly code: number; readonly sortie: string }
  | { readonly fini: false; readonly raison: string };

export interface Cadre {
  readonly racine: string;
  readonly env: NodeJS.ProcessEnv;
  /** Dossiers, relatifs à la racine, des outils du projet. */
  readonly outils: readonly string[];
  readonly delaiMs: number;
}

/** Les GIT_* posées par un hook viseraient le dépôt du commit en cours, même depuis un dépôt d'essai. */
function environnement({ env }: Cadre, gardeGit: boolean): NodeJS.ProcessEnv {
  return Object.fromEntries(Object.entries(env).filter(([nom]) => gardeGit || !nom.startsWith("GIT_")));
}

/** Lance un outil. Tout ce qui l'empêche d'aller au bout est « pas fini », jamais un code de retour. */
export function executer(commande: Commande, cadre: Cadre): Issue {
  const { programme, args, duProjet = false, gardeGit = false, codesDefaut } = commande;
  const chemin = duProjet
    ? cadre.outils.map((dossier) => resolve(cadre.racine, dossier, programme)).find((c) => existsSync(c))
    : programme;
  if (chemin === undefined) return { fini: false, raison: `outil absent des dépendances du projet : ${programme}` };
  const r = spawnSync(chemin, args, {
    cwd: cadre.racine,
    env: environnement(cadre, gardeGit),
    encoding: "utf8",
    timeout: cadre.delaiMs,
    killSignal: "SIGKILL",
    maxBuffer: 1 << 28,
    stdio: ["ignore", "pipe", "pipe"],
  });
  const erreur = r.error as NodeJS.ErrnoException | undefined;
  if (erreur?.code === "ENOENT") return { fini: false, raison: `outil introuvable : ${programme}` };
  if (erreur?.code === "ETIMEDOUT")
    return { fini: false, raison: `${programme} n'a pas fini en ${String(cadre.delaiMs / 1000)} s` };
  if (erreur) return { fini: false, raison: `${programme} n'a pas pu tourner : ${erreur.message}` };
  if (r.status === null) return { fini: false, raison: `${programme} a été interrompu (${String(r.signal)})` };
  const sortie = `${r.stdout}${r.stderr}`;
  if (r.status !== 0 && codesDefaut?.includes(r.status) === false)
    return { fini: false, raison: `${programme} est tombé en panne (code ${String(r.status)})\n${sortie}` };
  return { fini: true, code: r.status, sortie };
}
