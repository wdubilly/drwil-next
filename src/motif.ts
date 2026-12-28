/** Motif de chemin : `**` traverse les dossiers, `*` non. */
export function motif(texte: string): RegExp {
  const source = texte
    .split(/(\*\*\/|\*\*|\*)/)
    .map((morceau) => {
      if (morceau === "**/") return "(?:.*/)?";
      if (morceau === "**") return ".*";
      if (morceau === "*") return "[^/]*";
      return morceau.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    })
    .join("");
  return new RegExp(`^${source}$`);
}
