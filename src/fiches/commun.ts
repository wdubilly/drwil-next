import type { Fiche } from "../fiche.js";

/** Outils qui ne dépendent pas de la technologie. */
export const commun: Fiche["commandes"] = {
  secrets: ({ moment }) => ({
    programme: "gitleaks",
    args: ["git", "--redact", "--no-banner", ...(moment === "commit" ? ["--staged"] : []), "."],
    gardeGit: moment === "commit",
  }),
  analyse: () => ({
    programme: "semgrep",
    args: ["scan", "--error", "--strict", "--quiet", "--metrics=off", "--config=p/default", "."],
    codesDefaut: [1],
  }),
};

/** Fichiers qui font taire ces outils. */
export const REGLES_COMMUNES = ["**/.gitleaks*", "**/.semgrepignore"];
