import { readFileSync } from "node:fs";

export interface Sortie {
  readonly code: number;
  readonly stdout: string;
  readonly stderr: string;
}

const AIDE = `Usage : drwil-next <option>

  --version   version installée
  --help      cette aide

Aucune commande n'est encore disponible (docs/noyau.md).
`;

function version(): string {
  const manifeste = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8")) as {
    version: string;
  };
  return manifeste.version;
}

/** Une demande non comprise n'est jamais un succès : une CI qui appelle une commande absente doit échouer. */
export function lancer(args: readonly string[]): Sortie {
  if (args.length === 1 && args[0] === "--version") return { code: 0, stdout: `${version()}\n`, stderr: "" };
  if (args.length === 1 && args[0] === "--help") return { code: 0, stdout: AIDE, stderr: "" };
  const demande = args.length === 0 ? "Aucune commande donnée." : `Commande inconnue : ${args.join(" ")}`;
  return { code: 2, stdout: "", stderr: `${demande}\n\n${AIDE}` };
}
