export type Issue = "réussi" | "échoué" | "sauté";

export interface CasDeTest {
  readonly nom: string;
  readonly issue: Issue;
}

const JETON =
  /<!\[CDATA\[[\s\S]*?\]\]>|<!--[\s\S]*?-->|<\?[\s\S]*?\?>|<(\/?)([\w:.-]+)((?:\s+[\w:.-]+\s*=\s*(?:"[^"]*"|'[^']*'))*)\s*(\/?)>/g;

const ENTITES: Readonly<Record<string, string>> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };

function decoder(texte: string): string {
  return texte.replace(/&(?:#x([\da-f]+)|#(\d+)|(\w+));/gi, (tout, hexa?: string, decimal?: string, nom?: string) => {
    if (hexa !== undefined) return String.fromCodePoint(parseInt(hexa, 16));
    if (decimal !== undefined) return String.fromCodePoint(Number(decimal));
    return ENTITES[String(nom)] ?? tout;
  });
}

function nomDe(attributs: string): string {
  const m = /\sname\s*=\s*(?:"([^"]*)"|'([^']*)')/.exec(attributs);
  return decoder(m?.[1] ?? m?.[2] ?? "");
}

/** Rapport JUnit → cas de test. `null` si le rapport est vide, tronqué ou n'est pas du JUnit. */
export function lireJunit(xml: string): CasDeTest[] | null {
  const cas: CasDeTest[] = [];
  const ouvertes: string[] = [];
  let courant: { nom: string; issue: Issue } | null = null;
  let racineFermee = false;
  for (const [, fermante, balise, attributs = "", seule] of xml.matchAll(JETON)) {
    if (balise === undefined) continue;
    if (fermante) {
      if (ouvertes.pop() !== balise) return null;
      if (balise === "testcase" && courant) {
        cas.push(courant);
        courant = null;
      }
      racineFermee = ouvertes.length === 0;
      continue;
    }
    if (ouvertes.length === 0 && balise !== "testsuites" && balise !== "testsuite") return null;
    if (balise === "testcase") {
      courant = { nom: nomDe(attributs), issue: "réussi" };
      if (seule) {
        cas.push(courant);
        courant = null;
      }
    } else if (courant && (balise === "failure" || balise === "error")) courant.issue = "échoué";
    else if (courant && balise === "skipped" && courant.issue === "réussi") courant.issue = "sauté";
    if (!seule) ouvertes.push(balise);
    else if (ouvertes.length === 0) racineFermee = true;
  }
  return racineFermee ? cas : null;
}
