import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { onTestFinished } from "vitest";
import type { Fiche, Rapports } from "../src/fiche.js";

export function dossier(fichiers: Record<string, string> = {}): string {
  const racine = mkdtempSync(join(tmpdir(), "preuves-test-"));
  onTestFinished(() => {
    rmSync(racine, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
  });
  ecrire(racine, fichiers);
  return racine;
}

export function ecrire(racine: string, fichiers: Record<string, string>): void {
  for (const [nom, contenu] of Object.entries(fichiers)) {
    mkdirSync(dirname(join(racine, nom)), { recursive: true });
    writeFileSync(join(racine, nom), contenu);
  }
}

const ENV = {
  ...Object.fromEntries(Object.entries(process.env).filter(([n]) => !n.startsWith("GIT_"))),
  GIT_AUTHOR_NAME: "essai",
  GIT_AUTHOR_EMAIL: "essai@exemple.invalid",
  GIT_COMMITTER_NAME: "essai",
  GIT_COMMITTER_EMAIL: "essai@exemple.invalid",
};

export function git(racine: string, ...args: string[]): string {
  const r = spawnSync("git", args, { cwd: racine, encoding: "utf8", env: ENV });
  if (r.status !== 0) throw new Error(r.stderr);
  return r.stdout.trim();
}

/** Dépôt d'essai : `fichiers` commités sur `main`, puis une branche de travail. */
export function depot(fichiers: Record<string, string>): string {
  const racine = dossier(fichiers);
  git(racine, "init", "-q", "-b", "main");
  git(racine, "add", "-A");
  git(racine, "commit", "-q", "-m", "départ");
  git(racine, "switch", "-q", "-c", "travail");
  return racine;
}

export const CONFIG = { technologie: "essai", sources: ["src"], critiques: [] as string[], seuil: 80 };

const node = (script: string) => () => ({ programme: process.execPath, args: ["-e", script] });
export const reussit = node("");

/** Une technologie imaginaire : le noyau ne doit rien savoir d'une vraie. */
export function fiche({
  junit = `<testsuites><testsuite><testcase name="EQUIPE-1 : crée une équipe"/></testsuite></testsuites>`,
  lcov = "SF:src/a.x\nDA:1,1\nend_of_record\n",
  code = 0,
  commandes = {},
}: { junit?: string; lcov?: string; code?: number; commandes?: Fiche["commandes"] } = {}): Fiche {
  const script = ({ junit: j, lcov: l }: Rapports) => `
    const fs = require("node:fs"), path = require("node:path");
    const ecrire = (f, t) => { if (t) { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, t); } };
    ecrire(${JSON.stringify(j)}, ${JSON.stringify(junit)});
    ecrire(${JSON.stringify(l)}, ${JSON.stringify(lcov)});
    console.log("sortie des tests");
    process.exitCode = ${String(code)};`;
  return {
    id: "essai",
    outils: [],
    commandes: { types: reussit, lint: reussit, format: reussit, secrets: reussit, ...commandes },
    tests: (rapports) => ({ programme: process.execPath, args: ["-e", script(rapports)] }),
    estCode: (f) => f.endsWith(".x"),
    estTest: (f) => f.includes(".test."),
    regles: ["outil.conf"],
    derogations: /sans-controle/,
  };
}
