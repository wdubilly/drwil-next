import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { expect, test } from "vitest";

const manifeste = JSON.parse(readFileSync("package.json", "utf8")) as {
  version: string;
  bin: Record<string, string>;
};

/** Le fichier construit, celui que le paquet déclare, dans un vrai processus. */
function executer(...args: string[]) {
  return spawnSync(process.execPath, [String(manifeste.bin["drwil-next"]), ...args], { encoding: "utf8" });
}

test("la commande construite répond", () => {
  const { status, stdout, stderr } = executer("--version");
  expect({ status, stdout, stderr }).toEqual({ status: 0, stdout: `${manifeste.version}\n`, stderr: "" });
});

test("la commande construite rend un code d'échec", () => {
  const { status, stdout, stderr } = executer("inconnue");
  expect(status).toBe(2);
  expect(stdout).toBe("");
  expect(stderr).toContain("Commande inconnue : inconnue");
});
