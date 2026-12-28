import type { CasDeTest } from "./junit.js";
import { type Constat, echec, nonProuve, prouve } from "./modele.js";

export interface Critere {
  readonly id: string;
  readonly texte: string;
  readonly humain: boolean;
}

export interface Cadrage {
  readonly criteres: readonly Critere[];
  /** Puces de la section qui ne sont pas des critères lisibles. */
  readonly illisibles: readonly string[];
}

const HUMAIN = /\[jugement humain\]/i;

/** Lit la section « Critères » d'un cadrage : `- EQUIPE-3 : texte`, avec `[jugement humain]` si aucun test ne peut juger. */
export function lireCadrage(markdown: string): Cadrage {
  const criteres: Critere[] = [];
  const illisibles: string[] = [];
  let dedans = false;
  // Un commentaire HTML est une consigne du modèle de PR, pas un critère.
  for (const ligne of markdown.replace(/<!--[\s\S]*?-->/g, "").split(/\r?\n/)) {
    if (/^#+\s/.test(ligne)) dedans = /^#+\s+crit[eè]res\b/i.test(ligne);
    const puce = dedans ? /^\s*[-*]\s+(?:\[[ xX]\]\s+)?(\S.*)$/.exec(ligne)?.[1] : undefined;
    if (puce === undefined) continue;
    const m = /^\**([A-Z][A-Z0-9]*-\d+)\**\s*:\s*\**\s*(\S.*)$/.exec(puce);
    if (m) criteres.push({ id: String(m[1]), texte: String(m[2]), humain: HUMAIN.test(puce) });
    else illisibles.push(puce);
  }
  return { criteres, illisibles };
}

export const motifDe = (id: string): string => id.replace("-", "[-_]");

/** `EQUIPE-3` est cité par « EQUIPE-3 : … » comme par `test_equipe_3_…`, mais pas par « EQUIPE-31 ». */
export function cite(id: string, nom: string): boolean {
  return new RegExp(`(?<![A-Za-z0-9])${motifDe(id)}(?!\\d)`, "i").test(nom);
}

function defautDe({ id }: Critere, cas: readonly CasDeTest[]): string[] {
  const cites = cas.filter((c) => cite(id, c.nom));
  if (cites.length === 0) return [`${id} : aucun test ne le cite`];
  return cites.filter((c) => c.issue !== "réussi").map((c) => `${id} : test ${c.issue}, « ${c.nom} »`);
}

/** `dejaPris` : identifiants cités par un test avant ce changement, dont le succès ne prouverait rien de neuf. */
export function jugerCriteres(
  { criteres, illisibles }: Cadrage,
  cas: readonly CasDeTest[] | null,
  dejaPris: ReadonlySet<string> = new Set(),
): Constat {
  const doubles = criteres.filter((c, i) => criteres.findIndex((d) => d.id === c.id) !== i);
  const malformes = [
    ...illisibles.map((l) => `critère sans identifiant lisible (attendu : « - EQUIPE-3 : … ») : ${l}`),
    ...doubles.map((c) => `${c.id} : identifiant utilisé deux fois`),
  ];
  if (malformes.length > 0) return echec(...malformes);
  if (criteres.length === 0) return nonProuve("le cadrage n'a aucun critère dans une section « Critères »");
  const humains = criteres.filter((c) => c.humain).map((c) => `${c.id} : laissé au jugement humain`);
  const testables = criteres.filter((c) => !c.humain);
  if (testables.length === 0) return { ...nonProuve(...humains), libre: "tous laissés au jugement humain" };
  if (!cas) return nonProuve("pas de rapport de tests");
  const defauts = testables.flatMap((c) =>
    dejaPris.has(c.id)
      ? [`${c.id} : identifiant déjà cité par un test avant ce changement, en prendre un neuf`]
      : defautDe(c, cas),
  );
  if (defauts.length > 0) return echec(...defauts);
  return prouve(`${String(testables.length)} critère(s) prouvé(s) par un test`, ...humains);
}
