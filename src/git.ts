import { spawnSync } from "node:child_process";
import { lstatSync, readFileSync } from "node:fs";
import { join } from "node:path";

class ErreurGit extends Error {}

/** `git grep` sort avec 1 quand il ne trouve rien : ce n'est pas une erreur. */
const vide = (args: readonly string[], code: number | null): boolean => args[0] === "grep" && code === 1;

function git(racine: string, ...args: string[]): string {
  const env = Object.fromEntries(Object.entries(process.env).filter(([nom]) => !nom.startsWith("GIT_")));
  const r = spawnSync("git", ["-c", "core.quotePath=false", ...args], {
    cwd: racine,
    env,
    encoding: "utf8",
    maxBuffer: 1 << 28,
    timeout: 60_000,
  });
  if (r.status !== 0 && !vide(args, r.status)) throw new ErreurGit(r.stderr);
  return r.stdout;
}

/** `null` si git ne répond pas : l'appelant ne doit pas confondre « rien » et « on ne sait pas ». */
function ouNull<T>(lire: () => T): T | null {
  try {
    return lire();
  } catch (e) {
    if (e instanceof ErreurGit) return null;
    throw e;
  }
}

const liste = (texte: string): string[] => texte.split("\0").filter(Boolean);

/** Fichiers du projet, suivis ou nouveaux, hors fichiers ignorés et supprimés. */
export function fichiers(racine: string, dossiers: readonly string[]): string[] | null {
  return ouNull(() => {
    const lister = (...options: string[]) => liste(git(racine, "ls-files", "-z", ...options, "--", ...dossiers));
    const supprimes = lister("--deleted");
    return [...new Set(lister("--cached", "--others", "--exclude-standard"))].filter((f) => !supprimes.includes(f));
  });
}

/** Diff `--unified=0` → lignes ajoutées ou modifiées par fichier. */
export function lireDiff(texte: string): Map<string, Set<number>> {
  const modifies = new Map<string, Set<number>>();
  let courant: Set<number> | undefined;
  let aSauter = 0;
  for (const ligne of texte.split("\n")) {
    // Le contenu d'un bloc peut ressembler à un en-tête (« +++ ») : il se compte, il ne se lit pas.
    if (aSauter > 0) {
      if (/^[+-]/.test(ligne)) aSauter--;
      continue;
    }
    const bloc = /^@@ -\d+(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/.exec(ligne);
    if (bloc) {
      const ajoutees = Number(bloc[3] ?? 1);
      aSauter = Number(bloc[1] ?? 1) + ajoutees;
      for (let i = 0; i < ajoutees; i++) courant?.add(Number(bloc[2]) + i);
    } else if (ligne.startsWith("+++ ")) {
      courant = new Set();
      // Git ajoute une tabulation après un nom qui contient une espace.
      modifies.set(ligne.slice("+++ b/".length).replace(/\t$/, ""), courant);
    }
  }
  return modifies;
}

/** Lignes changées depuis le point de départ de la branche, modifications non commitées comprises. */
export function lignesModifiees(racine: string, base: string): Map<string, Set<number>> | null {
  return ouNull(() => {
    const depart = git(racine, "merge-base", base, "HEAD").trim();
    const options = ["--unified=0", "--no-color", "--no-ext-diff", "--no-textconv", "--no-renames", "--diff-filter=d"];
    const modifies = lireDiff(git(racine, "diff", ...options, "--src-prefix=a/", "--dst-prefix=b/", depart));
    for (const f of liste(git(racine, "ls-files", "-z", "--others", "--exclude-standard"))) {
      // Un lien symbolique n'a pas de lignes à lui, et sa cible peut manquer.
      const total = lstatSync(join(racine, f)).isFile() ? readFileSync(join(racine, f), "utf8").split("\n").length : 0;
      modifies.set(f, new Set(Array.from({ length: total }, (_, i) => i + 1)));
    }
    return modifies;
  });
}

/** Fichiers de la base, au départ de la branche, qui contiennent ce motif, avec leur texte. */
export function chercherDansBase(
  racine: string,
  base: string,
  motif: string,
): { fichier: string; texte: string }[] | null {
  return ouNull(() => {
    const depart = git(racine, "merge-base", base, "HEAD").trim();
    const trouves = liste(git(racine, "grep", "-l", "-z", "-I", "-i", "-E", "--no-color", "-e", motif, depart, "--"));
    return trouves.map((nom) => {
      const fichier = nom.slice(depart.length + 1);
      return { fichier, texte: git(racine, "show", nom) };
    });
  });
}

/** Vrai si le dossier de travail diffère du dernier commit, ou si git ne sait pas le dire. */
export function modifie(racine: string): boolean {
  return ouNull(() => git(racine, "status", "--porcelain")) !== "";
}

/** « compte/dépôt » de l'origine, quelle que soit la forme de son adresse. */
export function depotDistant(racine: string): string | undefined {
  const adresse = ouNull(() => git(racine, "remote", "get-url", "origin").trim());
  return /[/:]([^/:]+\/[^/]+?)(?:\.git)?\/?$/.exec(adresse ?? "")?.[1];
}
