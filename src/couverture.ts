import type { Config } from "./config.js";
import type { Mesure } from "./lcov.js";
import { type Constat, echec, nonProuve, prouve } from "./modele.js";
import { motif } from "./motif.js";

const taux = (couverts: number, total: number): number => (total === 0 ? 100 : (100 * couverts) / total);
/** Arrondi vers le bas : 99,99 % ne s'affiche jamais « 100 % ». */
const pourcent = (n: number): string => `${String(Math.floor(n * 10) / 10)} %`;

function trous(fichier: string, { lignes, branches }: Mesure, voulue: (n: number) => boolean): string[] {
  const numeros = [...new Set([...lignes.keys(), ...branches.keys()])].sort((a, b) => a - b).filter(voulue);
  return numeros.flatMap((n) => {
    if (lignes.get(n) === 0) return [`${fichier}:${String(n)} : ligne non couverte`];
    return branches.get(n)?.includes(false) ? [`${fichier}:${String(n)} : branche non couverte`] : [];
  });
}

export function sansExclus(code: readonly string[], config: Config): string[] {
  const exclus = config.exclusions.map((e) => motif(e.chemin));
  return code.filter((f) => !exclus.some((m) => m.test(f)));
}

/** `code` : fichiers à couvrir, exclusions déjà retirées. Un fichier absent du rapport n'est pas « sans défaut ». */
export function jugerCouverture(
  code: readonly string[],
  mesures: ReadonlyMap<string, Mesure>,
  config: Config,
): Constat {
  if (code.length === 0) return nonProuve(`aucun fichier de code dans ${config.sources.join(", ")}`);
  const critiques = config.critiques.map((texte) => ({ texte, regle: motif(texte) }));
  const perdus = critiques.filter(({ regle }) => !code.some((f) => regle.test(f)));
  if (perdus.length > 0)
    return nonProuve(...perdus.map(({ texte }) => `« critiques » : ${texte} ne désigne plus aucun fichier de code`));

  const defauts = code.filter((f) => !mesures.has(f)).map((f) => `${f} : absent du rapport de couverture`);
  let lignes = 0;
  let lignesVues = 0;
  let branches = 0;
  let branchesVues = 0;
  let nbCritiques = 0;
  for (const f of code) {
    const mesure = mesures.get(f);
    if (!mesure) continue;
    if (critiques.some(({ regle }) => regle.test(f))) {
      nbCritiques++;
      defauts.push(...trous(f, mesure, () => true));
      continue;
    }
    const prises = [...mesure.branches.values()].flat();
    lignes += mesure.lignes.size;
    lignesVues += [...mesure.lignes.values()].filter((n) => n > 0).length;
    branches += prises.length;
    branchesVues += prises.filter(Boolean).length;
  }
  const parLignes = taux(lignesVues, lignes);
  const parBranches = taux(branchesVues, branches);
  const reste = `reste du code : ${pourcent(parLignes)} des lignes, ${pourcent(parBranches)} des branches (seuil ${String(config.seuil)} %)`;
  if (Math.min(parLignes, parBranches) < config.seuil) defauts.push(reste);
  if (defauts.length > 0) return echec(...defauts);
  return prouve(
    nbCritiques === 0 ? "aucun fichier critique déclaré" : `${String(nbCritiques)} fichier(s) critique(s) à 100 %`,
    reste,
  );
}

/** Tout le code modifié est couvert, lignes et branches, quel que soit le seuil du reste. */
export function jugerDiff(
  code: readonly string[],
  mesures: ReadonlyMap<string, Mesure>,
  modifies: ReadonlyMap<string, ReadonlySet<number>>,
): Constat {
  const illisibles = [...modifies.keys()].filter((f) => f.startsWith('"'));
  if (illisibles.length > 0) return nonProuve(...illisibles.map((f) => `nom de fichier illisible dans le diff : ${f}`));
  const touches = code.filter((f) => modifies.has(f));
  if (touches.length === 0) return prouve("aucun code modifié");
  const defauts = touches.flatMap((f) => {
    const mesure = mesures.get(f);
    if (!mesure) return [`${f} : modifié mais absent du rapport de couverture`];
    return trous(f, mesure, (n) => modifies.get(f)?.has(n) === true);
  });
  return defauts.length > 0 ? echec(...defauts) : prouve(`${String(touches.length)} fichier(s) modifié(s)`);
}
