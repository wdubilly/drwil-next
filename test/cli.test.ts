import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { lancer } from "../src/cli.js";

const manifeste = JSON.parse(readFileSync("package.json", "utf8")) as { version: string };

test("--version donne la version du paquet", () => {
  expect(lancer(["--version"])).toEqual({ code: 0, stdout: `${manifeste.version}\n`, stderr: "" });
});

test("--help donne l'usage, sans erreur", () => {
  const sortie = lancer(["--help"]);
  expect(sortie.code).toBe(0);
  expect(sortie.stdout).toContain("Usage : drwil-next");
});

test.each([
  { args: [], message: "Aucune commande donnée." },
  { args: ["verify"], message: "Commande inconnue : verify" },
  { args: ["--version", "verify"], message: "Commande inconnue : --version verify" },
  { args: ["--help", "verify"], message: "Commande inconnue : --help verify" },
])("une demande non comprise échoue : $args", ({ args, message }) => {
  const sortie = lancer(args);
  expect(sortie.code).toBe(2);
  expect(sortie.stdout).toBe("");
  expect(sortie.stderr).toContain(message);
});
