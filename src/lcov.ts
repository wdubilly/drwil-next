import { isAbsolute, relative } from "node:path";

export interface Mesure {
  /** Ligne → nombre de passages. */
  readonly lignes: ReadonlyMap<number, number>;
  /** Ligne → une entrée par branche, vraie si elle a été prise. */
  readonly branches: ReadonlyMap<number, readonly boolean[]>;
}

/** Rapport lcov → mesure par fichier. Deux blocs d'un même fichier s'additionnent. */
export function lireLcov(texte: string, racine: string): Map<string, Mesure> {
  const fichiers = new Map<string, { lignes: Map<number, number>; branches: Map<number, boolean[]> }>();
  let courant: { lignes: Map<number, number>; branches: Map<number, boolean[]> } | undefined;
  for (const ligne of texte.split(/\r?\n/)) {
    const [, cle, valeur = ""] = /^(\w+):(.*)$/.exec(ligne) ?? [];
    if (cle === "SF") {
      const chemin = (isAbsolute(valeur) ? relative(racine, valeur) : valeur).replaceAll("\\", "/");
      courant = fichiers.get(chemin) ?? { lignes: new Map(), branches: new Map() };
      fichiers.set(chemin, courant);
    } else if (cle === "DA" && courant) {
      const [n, passages] = valeur.split(",").map(Number);
      courant.lignes.set(Number(n), (courant.lignes.get(Number(n)) ?? 0) + Number(passages));
    } else if (cle === "BRDA" && courant) {
      const [n, , , prise] = valeur.split(",");
      const liste = courant.branches.get(Number(n)) ?? [];
      liste.push(prise !== "-" && Number(prise) > 0);
      courant.branches.set(Number(n), liste);
    }
  }
  return fichiers;
}
