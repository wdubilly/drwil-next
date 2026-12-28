import type { Config } from "./config.js";
import type { Fiche } from "./fiche.js";
import { motif } from "./motif.js";

/** Un fichier d'une PR, tel que GitHub le décrit. */
export interface FichierModifie {
  readonly filename: string;
  readonly previous_filename?: string;
  readonly changes: number;
  /** Absent pour un fichier binaire ou un diff trop gros. */
  readonly patch?: string;
}

/** Au-delà, GitHub tronque la liste des fichiers d'une PR. */
const LIMITE_GITHUB = 3000;

/** Ce qui décide des contrôles, dans tout projet. */
const REGLES = [".github/**", "preuves.json", "AGENTS.md", "CLAUDE.md", ".claude/**", ".gitattributes"];

/** Raisons qui rendent une PR risquée, lues dans les fichiers touchés. Aucune : le changement est ordinaire. */
export function risques(
  fichiers: readonly FichierModifie[],
  fiche: Pick<Fiche, "regles" | "derogations" | "estCode">,
  config: Config,
): string[] {
  if (fichiers.length >= LIMITE_GITHUB) return ["trop de fichiers pour que GitHub les liste tous"];
  const surveilles = [
    ...[...REGLES, ...fiche.regles].map((m) => ({ regle: motif(m), pourquoi: "règle ou réglage d'un contrôle" })),
    ...config.risques.map((m) => ({ regle: motif(m), pourquoi: "déclaré à risque par le projet" })),
  ];
  return fichiers.flatMap(({ filename, previous_filename, changes, patch }) => {
    // Déplacer un fichier à risque le retire de sa place : l'ancien nom compte autant que le nouveau.
    const noms = previous_filename === undefined ? [filename] : [filename, previous_filename];
    const touche = surveilles.find(({ regle }) => noms.some((n) => regle.test(n)));
    if (touche) return [`${filename} : ${touche.pourquoi}`];
    if (!noms.some(fiche.estCode)) return [];
    if (patch === undefined) return changes > 0 ? [`${filename} : modification que GitHub n'affiche pas`] : [];
    const ajoutees = patch.split("\n").filter((l) => l.startsWith("+"));
    return ajoutees.some((l) => fiche.derogations.test(l)) ? [`${filename} : contrôle désactivé dans le code`] : [];
  });
}
