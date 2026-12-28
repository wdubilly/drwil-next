import { readFileSync, readdirSync } from "node:fs";
import { expect, test } from "vitest";
import { motif } from "../src/motif.js";
import { FICHES } from "../src/fiches/index.js";
import { typescript } from "../src/fiches/typescript.js";

const RAPPORTS = { dossier: "/r", junit: "/r/junit.xml", lcov: "/r/couverture/lcov.info" };
const programmes = FICHES.flatMap((f) => [
  ...Object.values(f.commandes).map((c) => c({ moment: "complet", sources: ["src"] }).programme),
  ...(f.tests ? [f.tests(RAPPORTS).programme] : []),
]);

test("C7 : le noyau ne nomme ni technologie ni outil d'une fiche", () => {
  const interdits = [...new Set([...programmes, ...FICHES.map((f) => f.id), ...FICHES.flatMap((f) => f.outils)])];
  expect(interdits).toEqual(expect.arrayContaining(["tsc", "vitest", "typescript", "node_modules/.bin"]));
  const noyau = readdirSync("src").filter((f) => f.endsWith(".ts"));
  expect(noyau.length).toBeGreaterThan(5);
  for (const f of noyau) {
    const texte = readFileSync(`src/${f}`, "utf8").toLowerCase();
    expect({ f, cites: interdits.filter((mot) => new RegExp(`\\b${mot}\\b`).test(texte)) }).toEqual({ f, cites: [] });
  }
});

test("TypeScript : ses réglages sont à risque, où qu'ils soient, et ses désactivations reconnues", () => {
  const touche = (f: string) => typescript.regles.some((r) => motif(r).test(f));
  const reglages = [
    "package.json",
    "paquets/a/package.json",
    "tsconfig.build.json",
    "eslint.config.ts",
    ".gitleaksignore",
  ];
  expect(reglages.filter(touche)).toEqual(reglages);
  expect(touche("src/config.ts")).toBe(false);
  for (const texte of ["// @ts-ignore", "/* eslint-disable */", "/* v8 ignore next */", "// nosemgrep"])
    expect(typescript.derogations.test(texte)).toBe(true);
  expect(["a.test.ts", "a.spec.jsx", "a.ts"].filter(typescript.estTest)).toEqual(["a.test.ts", "a.spec.jsx"]);
});

test("TypeScript : ses outils viennent du projet, à la version choisie par lui", () => {
  const demande = { moment: "complet", sources: ["src"] } as const;
  for (const id of ["types", "lint", "format", "architecture"] as const)
    expect(typescript.commandes[id]?.(demande).duProjet).toBe(true);
  expect(typescript.tests?.(RAPPORTS).duProjet).toBe(true);
});

test("TypeScript : le code à couvrir exclut tests et déclarations", () => {
  const code = ["a.ts", "a.tsx", "a.mjs", "a.test.ts", "a.spec.jsx", "a.d.ts", "a.css"].filter(typescript.estCode);
  expect(code).toEqual(["a.ts", "a.tsx", "a.mjs"]);
});

test("les secrets : seulement l'index au commit, tout l'historique sinon", () => {
  const secrets = typescript.commandes.secrets;
  expect(secrets?.({ moment: "commit", sources: [] })).toMatchObject({ gardeGit: true });
  expect(secrets?.({ moment: "commit", sources: [] }).args).toContain("--staged");
  expect(secrets?.({ moment: "complet", sources: [] }).args).not.toContain("--staged");
});

test("les tests écrivent leurs rapports là où le noyau les lit", () => {
  const args = typescript.tests?.(RAPPORTS).args;
  expect(args).toContain("--outputFile.junit=/r/junit.xml");
  expect(args).toContain("--coverage.reportsDirectory=/r/couverture");
});
