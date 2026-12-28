import type { Fiche } from "../fiche.js";
import { REGLES_COMMUNES, commun } from "./commun.js";

export const typescript: Fiche = {
  id: "typescript",
  outils: ["node_modules/.bin"],
  commandes: {
    ...commun,
    types: () => ({ programme: "tsc", duProjet: true, args: ["--noEmit", "--strict"] }),
    lint: () => ({ programme: "eslint", duProjet: true, args: ["--max-warnings", "0", "."], codesDefaut: [1] }),
    format: () => ({ programme: "prettier", duProjet: true, args: ["--check", "."], codesDefaut: [1] }),
    architecture: ({ sources }) => ({ programme: "depcruise", duProjet: true, args: [...sources] }),
    dependances: () => ({ programme: "npm", args: ["audit"] }),
  },
  tests: ({ dossier, junit }) => ({
    programme: "vitest",
    duProjet: true,
    args: [
      "run",
      "--allowOnly=false",
      "--reporter=default",
      "--reporter=junit",
      `--outputFile.junit=${junit}`,
      "--coverage",
      "--coverage.reporter=lcovonly",
      `--coverage.reportsDirectory=${dossier}/couverture`,
    ],
  }),
  estTest: (chemin) => /\.(?:test|spec)\.[cm]?[jt]sx?$/.test(chemin),
  regles: [
    ...REGLES_COMMUNES,
    "**/package.json",
    "**/package-lock.json",
    "**/.npmrc",
    "**/tsconfig*.json",
    "**/eslint.config.*",
    "**/.prettierrc*",
    "**/prettier.config.*",
    "**/.prettierignore",
    "**/vitest.config.*",
    "**/vitest.workspace.*",
    "**/vite.config.*",
    "**/.dependency-cruiser.*",
  ],
  derogations:
    /@ts-(?:ignore|expect-error|nocheck)|eslint-disable|prettier-ignore|(?:v8|c8|istanbul) ignore|nosemgrep|gitleaks:allow/,
  estCode: (chemin) => /\.[cm]?[jt]sx?$/.test(chemin) && !/\.d\.[cm]?ts$|\.(test|spec)\.[cm]?[jt]sx?$/.test(chemin),
};
