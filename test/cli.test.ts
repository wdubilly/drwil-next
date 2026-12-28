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
const SANS_OUTIL = ["bout-en-bout", "droits", "performances", "exploitation"];
const DISPENSES = Object.fromEntries(SANS_OUTIL.map((id) => [id, "plus tard"]));
const CADRAGE = "## Critères\n- EQUIPE-1 : créer une équipe\n";

function projet(config: object = {}): string {
  return depot({
    "preuves.json": JSON.stringify({ ...CONFIG, dispenses: DISPENSES, ...config }),
    "README.md": "[le code](src/a.x)\n",
    "cadrage.md": CADRAGE,
    "src/a.x": "1\n",
  });
}
const complete = (options: Parameters<typeof fiche>[0] = {}): Fiche =>
  fiche({
    ...options,
    commandes: { ...Object.fromEntries(OUTILLEES.map((id) => [id, reussit])), ...options.commandes },
  });

const verifier = async (racine: string, f: Fiche = complete(), args = ["--base", "main", "--cadrage", "cadrage.md"]) =>
  lancer(["verify", ...args], { racine, env: process.env, fiches: [f] });
/** Env d'une CI : ce que le poste ou la CI de ce dépôt contient ne doit pas fausser l'essai. */
const envCi = (plus: Record<string, string>) => ({ PATH: process.env["PATH"], ...plus });

test("--version donne la version du paquet", async () => {
  expect(await lancer(["--version"], ici)).toEqual({ code: 0, stdout: `${manifeste.version}\n`, stderr: "" });
});

test("--help donne l'usage, sans erreur", async () => {
  const sortie = await lancer(["--help"], ici);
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
])("une demande non comprise échoue : $args", async ({ args, message }) => {
  const sortie = await lancer(args, { racine: projet(), env: {}, fiches: [fiche()] });
  expect(sortie.code).toBe(2);
  expect(sortie.stdout).toBe("");
  expect(sortie.stderr).toContain(message);
});

test("sans configuration, la demande n'est pas comprise", async () => {
  expect(await lancer(["check"], { racine: dossier(), env: {} })).toMatchObject({ code: 2, stdout: "" });
});

test("un défaut imprévu n'est pas avalé", async () => {
  const cassee: Fiche = {
    ...fiche(),
    commandes: {
      types: () => {
        throw new Error("imprévu");
      },
    },
  };
  await expect(lancer(["check"], { racine: projet(), env: {}, fiches: [cassee] })).rejects.toThrow("imprévu");
});

test("verify accepte quand tout ce qui est exigé est prouvé, et montre ce qui ne l'est pas", async () => {
  const { code, stdout } = await verifier(projet());
  expect(stdout).toContain("VERDICT : ACCEPTÉ");
  expect(stdout).toContain("non prouvé  Performances (non exigé, dispense : plus tard)");
  expect(stdout).not.toContain("ne sont pas commités");
  for (const { libelle } of PREUVES) expect(stdout).toContain(libelle);
  expect(code).toBe(0);
});

test("C3 : une preuve qu'aucun outil ne fournit bloque tant qu'elle n'est pas dispensée", async () => {
  const { code, stdout } = await verifier(projet({ dispenses: {} }));
  expect(code).toBe(1);
  expect(stdout).toContain("exigé mais non prouvé : Parcours de bout en bout, Droits d'accès");
});

test("C3 : un outil absent donne « non prouvé », et verify échoue", async () => {
  const absent = () => ({ programme: "outil-absent", args: [] });
  const { code, stdout } = await verifier(projet(), complete({ commandes: { lint: absent } }));
  expect(code).toBe(1);
  expect(stdout).toContain("non prouvé  Lint\n              outil introuvable : outil-absent");
});

test("C3 : un langage sans fiche est « non prouvé », et check comme verify échouent", async () => {
  const racine = projet({ technologie: "cobol" });
  for (const commande of ["check", "verify"]) {
    const { code, stdout } = await lancer([commande], { racine, env: process.env, fiches: [fiche()] });
    expect(code).toBe(1);
    expect(stdout).toContain("aucune fiche pour la technologie « cobol »");
    // Les liens de la documentation ne dépendent d'aucun langage.
    expect(stdout).not.toMatch(/^prouvé(?! +Documentation$)/m);
  }
});

test("C3 : une fiche sans tests ne prouve ni tests, ni couverture", async () => {
  const { tests, ...sansTests } = complete();
  expect(tests).toBeDefined();
  expect((await verifier(projet(), sansTests)).stdout).toContain(
    "exigé mais non prouvé : Critères d'acceptation, Tests, Couverture",
  );
});

test.each([
  ["JUnit absent", { junit: "" }, "Critères d'acceptation, Tests"],
  ["JUnit tronqué", { junit: "<testsuites><testsuite>" }, "Critères d'acceptation, Tests"],
  ["lcov absent", { lcov: "" }, "Couverture, Code modifié couvert"],
])("C3 : rapport %s, exigé mais non prouvé", async (_, options, attendu) => {
  const { code, stdout } = await verifier(projet(), complete(options));
  expect(code).toBe(1);
  expect(stdout).toContain(`exigé mais non prouvé : ${attendu}\n`);
});

test("C3 : une suite sans aucun test réussi ne prouve rien", async () => {
  for (const junit of ["<testsuites/>", `<testsuite><testcase name="a"><skipped/></testcase></testsuite>`])
    expect((await verifier(projet(), complete({ junit }))).stdout).toContain("aucun test n'a tourné");
});

test("un outil de tests absent ne laisse aucune mesure", async () => {
  const f: Fiche = { ...complete(), tests: () => ({ programme: "outil-absent", args: [] }) };
  expect((await verifier(projet(), f)).stdout).toContain(
    "exigé mais non prouvé : Critères d'acceptation, Tests, Couverture, Code modifié couvert",
  );
});

test("des tests en échec refusent, par le code de retour comme par le rapport", async () => {
  expect((await verifier(projet(), complete({ code: 1 }))).stdout).toContain(
    "échec       Tests\n              sortie des tests",
  );
  const junit = `<testsuite><testcase name="EQUIPE-1 : a"/><testcase name="b"><failure/></testcase></testsuite>`;
  expect((await verifier(projet(), complete({ junit }))).stdout).toContain(
    "échec       Tests\n              échoué : b",
  );
});

test("les tests sautés sont comptés à part", async () => {
  const junit = `<testsuite><testcase name="EQUIPE-1 : a"/><testcase name="b"><skipped/></testcase></testsuite>`;
  expect((await verifier(projet(), complete({ junit }))).stdout).toContain("1 test(s), 1 sauté(s)");
});

test("C5 : un critère sans test fait échouer verify", async () => {
  const racine = projet();
  ecrire(racine, { "cadrage.md": `${CADRAGE}- EQUIPE-2 : la supprimer\n` });
  const { code, stdout } = await verifier(racine);
  expect(code).toBe(1);
  expect(stdout).toContain("EQUIPE-2 : aucun test ne le cite");
  expect(stdout).toContain("ne sont pas commités");
});

test("C5 : un critère qui reprend l'identifiant d'un ancien test est refusé", async () => {
  const racine = projet();
  const options = ["--base", "HEAD", "--cadrage", "cadrage.md"];
  ecrire(racine, { "test/a.test.x": 'test("equipe_1 : ancien")', "docs/autre.md": "EQUIPE-1" });
  expect((await verifier(racine, complete(), options)).code).toBe(0);
  git(racine, "add", "-A");
  git(racine, "commit", "-qm", "ancien test");
  const { code, stdout } = await verifier(racine, complete(), options);
  expect(code).toBe(1);
  expect(stdout).toContain("EQUIPE-1 : identifiant déjà cité par un test avant ce changement");
});

test("un lien cassé dans la documentation refuse", async () => {
  const racine = projet();
  ecrire(racine, { "docs/a.md": "[absent](b.md)" });
  expect((await verifier(racine)).stdout).toContain("docs/a.md : lien vers b.md, introuvable");
});

test("une dispense ne couvre jamais un échec", async () => {
  const casse = () => ({ programme: process.execPath, args: ["-e", "process.exitCode = 1"] });
  const racine = projet({ dispenses: { ...DISPENSES, lint: "trop bavard" } });
  expect((await verifier(racine, complete({ commandes: { lint: casse } }))).stdout).toContain("en échec : Lint");
});

test("une sortie longue garde sa fin", async () => {
  const bavard = () => ({
    programme: process.execPath,
    args: ["-e", "for (let i = 1; i <= 50; i++) console.log('ligne ' + i); process.exitCode = 1"],
  });
  const { stdout } = await verifier(projet(), complete({ commandes: { lint: bavard } }));
  expect(stdout).toContain("(20 lignes masquées)\n              ligne 21\n");
  expect(stdout).toContain("ligne 50");
});

test("hors d'un dépôt git, la couverture n'est pas prouvée", async () => {
  const racine = dossier({ "preuves.json": JSON.stringify(CONFIG), "cadrage.md": CADRAGE, "src/a.x": "1\n" });
  const { code, stdout } = await verifier(racine);
  expect(code).toBe(1);
  expect(stdout).toContain("non prouvé  Couverture\n              git ne répond pas");
});

test("sans base connue, le code modifié n'est pas prouvé", async () => {
  const { code, stdout } = await verifier(projet(), complete(), ["--cadrage", "cadrage.md", "--base", "absente"]);
  expect(code).toBe(1);
  expect(stdout).toContain("base de comparaison introuvable : absente");
});

test("sans cadrage, sur un poste, les critères sont exigés", async () => {
  const { code, stdout } = await lancer(["verify"], { racine: projet(), env: envCi({}), fiches: [complete()] });
  expect(code).toBe(1);
  expect(stdout).toContain("aucun cadrage donné");
  expect(stdout).toContain("base de comparaison introuvable : origin/main");
});

test("sur une PR, le cadrage est sa description et la base sa branche cible", async () => {
  const racine = projet();
  git(racine, "update-ref", "refs/remotes/origin/cible", "main");
  const surPr = async (body: string | null) => {
    const evenement = join(dossier({ "e.json": JSON.stringify({ pull_request: { body } }) }), "e.json");
    const env = envCi({ GITHUB_EVENT_PATH: evenement, GITHUB_EVENT_NAME: "pull_request", GITHUB_BASE_REF: "cible" });
    return lancer(["verify"], { racine, env, fiches: [complete()] });
  };
  expect(await surPr(CADRAGE)).toMatchObject({ code: 0 });
  const vide = await surPr(null);
  expect(vide.code).toBe(1);
  expect(vide.stdout).toContain("aucun critère dans une section");
});

test("sur un push, il n'y a pas de cadrage à juger, et la base est le commit d'avant", async () => {
  const racine = projet();
  const evenement = join(dossier({ "e.json": JSON.stringify({ before: git(racine, "rev-parse", "HEAD") }) }), "e.json");
  const env = envCi({ GITHUB_EVENT_PATH: evenement, GITHUB_EVENT_NAME: "push" });
  const { code, stdout } = await lancer(["verify"], { racine, env, fiches: [complete()] });
  expect(stdout).toContain("non prouvé  Critères d'acceptation (non exigé, pas de PR");
  expect(code).toBe(0);
});

test("check ne joue que le rapide, et le dit", async () => {
  const { code, stdout } = await lancer(["check"], { racine: projet(), env: process.env, fiches: [fiche()] });
  expect(code).toBe(0);
  expect(stdout.match(/^prouvé/gm)).toHaveLength(4);
  expect(stdout).not.toContain("Tests");
  expect(stdout).toContain("« verify » juge le reste");
});
