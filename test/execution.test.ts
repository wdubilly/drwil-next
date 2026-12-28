import { chmodSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "vitest";
import { type Cadre, executer } from "../src/execution.js";
import { dossier } from "./outils.js";

const cadre = (plus: Partial<Cadre> = {}): Cadre => ({
  racine: dossier(),
  env: process.env,
  outils: [],
  delaiMs: 30_000,
  ...plus,
});
const node = (script: string, gardeGit = false) => ({ programme: process.execPath, args: ["-e", script], gardeGit });

test("un outil qui va au bout rend son code et ses deux sorties", () => {
  const issue = executer(node("console.log('a'); console.error('b'); process.exitCode = 3"), cadre());
  expect(issue).toEqual({ fini: true, code: 3, sortie: "a\nb\n" });
});

test("un outil absent, trop lent, tué ou non exécutable n'a pas fini", () => {
  expect(executer({ programme: "outil-absent", args: [] }, cadre())).toEqual({
    fini: false,
    raison: "outil introuvable : outil-absent",
  });
  expect(executer(node("setInterval(() => {}, 1000)"), cadre({ delaiMs: 300 }))).toMatchObject({
    fini: false,
    raison: expect.stringContaining("n'a pas fini en 0.3 s") as string,
  });
  expect(executer(node("process.kill(process.pid, 'SIGTERM')"), cadre())).toMatchObject({
    fini: false,
    raison: expect.stringContaining("interrompu (SIGTERM)") as string,
  });
  const racine = dossier({ "bin/outil": "" });
  chmodSync(join(racine, "bin/outil"), 0o644);
  expect(executer({ programme: join(racine, "bin/outil"), args: [] }, cadre({ racine }))).toMatchObject({
    fini: false,
    raison: expect.stringContaining("n'a pas pu tourner") as string,
  });
});

test("un outil du projet n'est jamais remplacé par celui de la machine", () => {
  const racine = dossier({ "bin/git": "#!/bin/sh\necho outil du projet\n" });
  chmodSync(join(racine, "bin/git"), 0o755);
  const git = { programme: "git", args: [], duProjet: true };
  expect(executer(git, cadre({ racine, outils: ["autre", "bin"] }))).toMatchObject({ sortie: "outil du projet\n" });
  expect(executer(git, cadre({ outils: ["bin"] }))).toEqual({
    fini: false,
    raison: "outil absent des dépendances du projet : git",
  });
});

test("une panne de l'outil n'est pas un défaut trouvé", () => {
  const sort = (code: number) => ({
    ...node(`console.log("dit"); process.exitCode = ${String(code)}`),
    codesDefaut: [1],
  });
  expect(executer(sort(0), cadre())).toMatchObject({ fini: true, code: 0 });
  expect(executer(sort(1), cadre())).toMatchObject({ fini: true, code: 1 });
  expect(executer(sort(2), cadre())).toEqual({
    fini: false,
    raison: expect.stringMatching(/panne \(code 2\)\ndit/) as string,
  });
});

test("les GIT_* d'un hook ne passent qu'à l'outil qui les demande", () => {
  const env = { ...process.env, GIT_INDEX_FILE: "index-du-commit" };
  const script = "process.stdout.write(String(process.env.GIT_INDEX_FILE))";
  expect(executer(node(script), cadre({ env }))).toMatchObject({ sortie: "undefined" });
  expect(executer(node(script, true), cadre({ env }))).toMatchObject({ sortie: "index-du-commit" });
});
