import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "vitest";
import { lancer } from "../src/cli.js";
import type { Fiche } from "../src/fiche.js";
import { PREUVES } from "../src/modele.js";
import { CONFIG, depot, dossier, ecrire, fiche, git, reussit } from "./outils.js";

const manifeste = JSON.parse(readFileSync("package.json", "utf8")) as { version: string };
const ici = { racine: ".", env: {} };

const OUTILLEES = ["architecture", "dependances", "analyse"] as const;
const SANS_OUTIL = ["documentation", "bout-en-bout", "droits", "performances", "exploitation"];
const DISPENSES = Object.fromEntries(SANS_OUTIL.map((id) => [id, "plus tard"]));
const CADRAGE = "## Critères\n- EQUIPE-1 : créer une équipe\n";

function projet(config: object = {}): string {
  return depot({
    "preuves.json": JSON.stringify({ ...CONFIG, dispenses: DISPENSES, ...config }),
    "cadrage.md": CADRAGE,
    "src/a.x": "1\n",
  });
}
const complete = (options: Parameters<typeof fiche>[0] = {}): Fiche =>
  fiche({
    ...options,
    commandes: { ...Object.fromEntries(OUTILLEES.map((id) => [id, reussit])), ...options.commandes },
  });

const verifier = (racine: string, f: Fiche = complete(), args = ["--base", "main", "--cadrage", "cadrage.md"]) =>
  lancer(["verify", ...args], { racine, env: process.env, fiches: [f] });
/** Env d'une CI : ce que le poste ou la CI de ce dépôt contient ne doit pas fausser l'essai. */
const envCi = (plus: Record<string, string>) => ({ PATH: process.env["PATH"], ...plus });

test("--version donne la version du paquet", () => {
  expect(lancer(["--version"], ici)).toEqual({ code: 0, stdout: `${manifeste.version}\n`, stderr: "" });
});

test("--help donne l'usage, sans erreur", () => {
  const sortie = lancer(["--help"], ici);
  expect(sortie.code).toBe(0);
  expect(sortie.stdout).toContain("Usage : drwil-next");
});

test.each([
  { args: [], message: "Aucune commande donnée." },
  { args: ["inconnue"], message: "Commande inconnue : inconnue" },
  { args: ["--version", "verify"], message: "Commande inconnue : --version verify" },
  { args: ["--help", "verify"], message: "Commande inconnue : --help verify" },
  { args: ["verify", "--vite"], message: "--vite" },
  { args: ["check", "--base", "main"], message: "--base" },
  { args: ["verify", "--cadrage", "absent.md"], message: "Cadrage introuvable : absent.md" },
])("une demande non comprise échoue : $args", ({ args, message }) => {
  const sortie = lancer(args, { racine: projet(), env: {}, fiches: [fiche()] });
  expect(sortie.code).toBe(2);
  expect(sortie.stdout).toBe("");
  expect(sortie.stderr).toContain(message);
});

test("sans configuration, la demande n'est pas comprise", () => {
  expect(lancer(["check"], { racine: dossier(), env: {} })).toMatchObject({ code: 2, stdout: "" });
});

test("un défaut imprévu n'est pas avalé", () => {
  const cassee: Fiche = {
    ...fiche(),
    commandes: {
      types: () => {
        throw new Error("imprévu");
      },
    },
  };
  expect(() => lancer(["check"], { racine: projet(), env: {}, fiches: [cassee] })).toThrow("imprévu");
});

test("verify accepte quand tout ce qui est exigé est prouvé, et montre ce qui ne l'est pas", () => {
  const { code, stdout } = verifier(projet());
  expect(stdout).toContain("VERDICT : ACCEPTÉ");
  expect(stdout).toContain("non prouvé  Performances (non exigé, dispense : plus tard)");
  expect(stdout).not.toContain("ne sont pas commités");
  for (const { libelle } of PREUVES) expect(stdout).toContain(libelle);
  expect(code).toBe(0);
});

test("C3 : une preuve qu'aucun outil ne fournit bloque tant qu'elle n'est pas dispensée", () => {
  const { code, stdout } = verifier(projet({ dispenses: {} }));
  expect(code).toBe(1);
  expect(stdout).toContain("exigé mais non prouvé : Documentation, Parcours de bout en bout, Droits d'accès");
});

test("C3 : un outil absent donne « non prouvé », et verify échoue", () => {
  const absent = () => ({ programme: "outil-absent", args: [] });
  const { code, stdout } = verifier(projet(), complete({ commandes: { lint: absent } }));
  expect(code).toBe(1);
  expect(stdout).toContain("non prouvé  Lint\n              outil introuvable : outil-absent");
});

test("C3 : un langage sans fiche est « non prouvé », et check comme verify échouent", () => {
  const racine = projet({ technologie: "cobol" });
  for (const commande of ["check", "verify"]) {
    const { code, stdout } = lancer([commande], { racine, env: process.env, fiches: [fiche()] });
    expect(code).toBe(1);
    expect(stdout).toContain("aucune fiche pour la technologie « cobol »");
    expect(stdout).not.toMatch(/^prouvé/m);
  }
});

test("C3 : une fiche sans tests ne prouve ni tests, ni couverture", () => {
  const { id, outils, commandes, estCode } = complete();
  const sansTests: Fiche = { id, outils, commandes, estCode };
  expect(verifier(projet(), sansTests).stdout).toContain(
    "exigé mais non prouvé : Critères d'acceptation, Tests, Couverture",
  );
});

test.each([
  ["JUnit absent", { junit: "" }, "Critères d'acceptation, Tests"],
  ["JUnit tronqué", { junit: "<testsuites><testsuite>" }, "Critères d'acceptation, Tests"],
  ["lcov absent", { lcov: "" }, "Couverture, Code modifié couvert"],
])("C3 : rapport %s, exigé mais non prouvé", (_, options, attendu) => {
  const { code, stdout } = verifier(projet(), complete(options));
  expect(code).toBe(1);
  expect(stdout).toContain(`exigé mais non prouvé : ${attendu}\n`);
});

test("C3 : une suite sans aucun test réussi ne prouve rien", () => {
  for (const junit of ["<testsuites/>", `<testsuite><testcase name="a"><skipped/></testcase></testsuite>`])
    expect(verifier(projet(), complete({ junit })).stdout).toContain("aucun test n'a tourné");
});

test("un outil de tests absent ne laisse aucune mesure", () => {
  const f: Fiche = { ...complete(), tests: () => ({ programme: "outil-absent", args: [] }) };
  expect(verifier(projet(), f).stdout).toContain(
    "exigé mais non prouvé : Critères d'acceptation, Tests, Couverture, Code modifié couvert",
  );
});

test("des tests en échec refusent, par le code de retour comme par le rapport", () => {
  expect(verifier(projet(), complete({ code: 1 })).stdout).toContain(
    "échec       Tests\n              sortie des tests",
  );
  const junit = `<testsuite><testcase name="EQUIPE-1 : a"/><testcase name="b"><failure/></testcase></testsuite>`;
  expect(verifier(projet(), complete({ junit })).stdout).toContain("échec       Tests\n              échoué : b");
});

test("les tests sautés sont comptés à part", () => {
  const junit = `<testsuite><testcase name="EQUIPE-1 : a"/><testcase name="b"><skipped/></testcase></testsuite>`;
  expect(verifier(projet(), complete({ junit })).stdout).toContain("1 test(s), 1 sauté(s)");
});

test("C5 : un critère sans test fait échouer verify", () => {
  const racine = projet();
  ecrire(racine, { "cadrage.md": `${CADRAGE}- EQUIPE-2 : la supprimer\n` });
  const { code, stdout } = verifier(racine);
  expect(code).toBe(1);
  expect(stdout).toContain("EQUIPE-2 : aucun test ne le cite");
  expect(stdout).toContain("ne sont pas commités");
});

test("une dispense ne couvre jamais un échec", () => {
  const casse = () => ({ programme: process.execPath, args: ["-e", "process.exitCode = 1"] });
  const racine = projet({ dispenses: { ...DISPENSES, lint: "trop bavard" } });
  expect(verifier(racine, complete({ commandes: { lint: casse } })).stdout).toContain("en échec : Lint");
});

test("une sortie longue garde sa fin", () => {
  const bavard = () => ({
    programme: process.execPath,
    args: ["-e", "for (let i = 1; i <= 50; i++) console.log('ligne ' + i); process.exitCode = 1"],
  });
  const { stdout } = verifier(projet(), complete({ commandes: { lint: bavard } }));
  expect(stdout).toContain("(20 lignes masquées)\n              ligne 21\n");
  expect(stdout).toContain("ligne 50");
});

test("hors d'un dépôt git, la couverture n'est pas prouvée", () => {
  const racine = dossier({ "preuves.json": JSON.stringify(CONFIG), "cadrage.md": CADRAGE, "src/a.x": "1\n" });
  const { code, stdout } = verifier(racine);
  expect(code).toBe(1);
  expect(stdout).toContain("non prouvé  Couverture\n              git ne répond pas");
});

test("sans base connue, le code modifié n'est pas prouvé", () => {
  const { code, stdout } = verifier(projet(), complete(), ["--cadrage", "cadrage.md", "--base", "absente"]);
  expect(code).toBe(1);
  expect(stdout).toContain("base de comparaison introuvable : absente");
});

test("sans cadrage, sur un poste, les critères sont exigés", () => {
  const { code, stdout } = lancer(["verify"], { racine: projet(), env: envCi({}), fiches: [complete()] });
  expect(code).toBe(1);
  expect(stdout).toContain("aucun cadrage donné");
  expect(stdout).toContain("base de comparaison introuvable : origin/main");
});

test("sur une PR, le cadrage est sa description et la base sa branche cible", () => {
  const racine = projet();
  git(racine, "update-ref", "refs/remotes/origin/cible", "main");
  const surPr = (body: string | null) => {
    const evenement = join(dossier({ "e.json": JSON.stringify({ pull_request: { body } }) }), "e.json");
    const env = envCi({ GITHUB_EVENT_PATH: evenement, GITHUB_EVENT_NAME: "pull_request", GITHUB_BASE_REF: "cible" });
    return lancer(["verify"], { racine, env, fiches: [complete()] });
  };
  expect(surPr(CADRAGE)).toMatchObject({ code: 0 });
  const vide = surPr(null);
  expect(vide.code).toBe(1);
  expect(vide.stdout).toContain("aucun critère dans une section");
});

test("sur un push, il n'y a pas de cadrage à juger, et la base est le commit d'avant", () => {
  const racine = projet();
  const evenement = join(dossier({ "e.json": JSON.stringify({ before: git(racine, "rev-parse", "HEAD") }) }), "e.json");
  const env = envCi({ GITHUB_EVENT_PATH: evenement, GITHUB_EVENT_NAME: "push" });
  const { code, stdout } = lancer(["verify"], { racine, env, fiches: [complete()] });
  expect(stdout).toContain("non prouvé  Critères d'acceptation (non exigé, pas de PR");
  expect(code).toBe(0);
});

test("check ne joue que le rapide, et le dit", () => {
  const { code, stdout } = lancer(["check"], { racine: projet(), env: process.env, fiches: [fiche()] });
  expect(code).toBe(0);
  expect(stdout.match(/^prouvé/gm)).toHaveLength(4);
  expect(stdout).not.toContain("Tests");
  expect(stdout).toContain("« verify » juge le reste");
});
