import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { type Constat, echec, nonProuve, prouve } from "./modele.js";

/** Le code cité en exemple n'est pas un lien. */
const sansCode = (texte: string): string => texte.replace(/^ *(```|~~~)[\s\S]*?^ *\1/gm, "").replace(/`[^`\n]*`/g, "");

function cibles(texte: string): string[] {
  const liens = [...sansCode(texte).matchAll(/\]\(\s*<?([^)\s>]+)[^)]*\)|^ *\[[^\]]+\]:\s*<?([^\s>]+)/gm)].map(
    (m) => m[1] ?? String(m[2]),
  );
  // Une adresse web ou une ancre de la même page ne désigne pas un fichier.
  return liens.filter((l) => !/^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i.test(l));
}

function existe(racine: string, page: string, cible: string): boolean {
  const brut = cible.replace(/[#?].*$/, "");
  let chemin = brut;
  try {
    chemin = decodeURIComponent(brut);
  } catch {
    // Un « % » qui n'encode rien : le nom est pris tel quel.
  }
  return existsSync(chemin.startsWith("/") ? join(racine, chemin) : join(racine, dirname(page), chemin));
}

/** Les liens de la documentation vers un fichier du projet mènent quelque part. */
export function jugerLiens(racine: string, fichiers: readonly string[]): Constat {
  const pages = fichiers.filter((f) => /\.md$/i.test(f));
  if (pages.length === 0) return nonProuve("aucune page de documentation (.md)");
  let total = 0;
  const casses: string[] = [];
  for (const page of pages) {
    for (const cible of cibles(readFileSync(join(racine, page), "utf8"))) {
      total++;
      if (!existe(racine, page, cible)) casses.push(`${page} : lien vers ${cible}, introuvable`);
    }
  }
  if (casses.length > 0) return echec(...casses);
  return prouve(`${String(total)} lien(s) vers des fichiers, dans ${String(pages.length)} page(s)`);
}
