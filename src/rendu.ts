import type { Resultat } from "./modele.js";

export const estBloquant = ({ etat, libre }: Resultat): boolean =>
  etat === "échec" || (etat === "non prouvé" && libre === undefined);

const noms = (resultats: readonly Resultat[]): string => resultats.map((r) => r.preuve.libelle).join(", ");

export function rendre(resultats: readonly Resultat[], notes: readonly string[]): string {
  const lignes = resultats.flatMap((r) => [
    `${r.etat.padEnd(10)}  ${r.preuve.libelle}${r.libre === undefined ? "" : ` (non exigé, ${r.libre})`}`,
    ...r.detail.map((d) => `              ${d}`),
  ]);
  const echecs = resultats.filter((r) => r.etat === "échec");
  const manquants = resultats.filter((r) => r.etat === "non prouvé" && estBloquant(r));
  const libres = resultats.filter((r) => r.etat === "non prouvé" && !estBloquant(r));
  const bilan = [
    ...(echecs.length > 0 ? [`en échec : ${noms(echecs)}`] : []),
    ...(manquants.length > 0 ? [`exigé mais non prouvé : ${noms(manquants)}`] : []),
    ...(libres.length > 0 ? [`non prouvé et non exigé : ${noms(libres)}`] : []),
  ];
  const verdict = resultats.some(estBloquant) ? "REFUSÉ" : "ACCEPTÉ";
  return [...lignes, "", ...notes, `VERDICT : ${verdict}${bilan.map((b) => `\n  ${b}`).join("")}`, ""].join("\n");
}
