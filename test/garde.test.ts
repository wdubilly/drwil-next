import { join } from "node:path";
import { expect, test } from "vitest";
import { type Commentaire, lireAccord, phraseDAccord } from "../src/accord.js";
import { lancer } from "../src/cli.js";
import type { FichierModifie } from "../src/risque.js";
import { CONFIG, depot, dossier, fiche, git } from "./outils.js";

const SHA = "abcdef0123456789abcdef0123456789abcdef01";
const PHRASE = phraseDAccord(SHA);
const DATE = "2026-01-02T10:00:00Z";

const commentaire = (plus: Partial<Commentaire> = {}): Commentaire => ({
  body: PHRASE,
  created_at: DATE,
  updated_at: DATE,
  author_association: "OWNER",
  user: { login: "humain", type: "User" },
  performed_via_github_app: null,
  ...plus,
});
const fichier = (filename: string, plus: Partial<FichierModifie> = {}): FichierModifie => ({
  filename,
  changes: 1,
  patch: "@@ -1 +1 @@\n-a\n+b",
  ...plus,
});

interface Monde {
  fichiers?: FichierModifie[];
  commentaires?: Commentaire[];
  tete?: string;
  fusionnee?: string | null;
  evenement?: object;
  config?: object;
  env?: Record<string, string | undefined>;
  panne?: string;
}

/** Joue `garde` contre un faux GitHub ; rend aussi ce qui y a été écrit. */
async function garde(monde: Monde = {}) {
  const { fichiers = [fichier("src/a.x")], commentaires = [], tete = SHA, fusionnee = null, panne } = monde;
  const pr = { number: 7, head: { sha: tete }, merged_at: fusionnee, merge_commit_sha: "fusion" };
  const ecrits: string[] = [];
  const evenement = monde.evenement ?? { pull_request: { number: 7, body: null, head: { sha: SHA } } };
  const racine = dossier({
    "preuves.json": JSON.stringify({ ...CONFIG, risques: ["src/droits/**"], ...monde.config }),
    "e.json": JSON.stringify(evenement),
  });
  const sortie = await lancer(["garde"], {
    racine,
    fiches: [fiche()],
    env: { GITHUB_EVENT_PATH: join(racine, "e.json"), GITHUB_REPOSITORY: "a/b", GITHUB_TOKEN: "jeton", ...monde.env },
    appeler: (url, options) => {
      const { pathname, searchParams } = new URL(url);
      const chemin = pathname.replace("/repos/a/b", "");
      if (chemin === panne) return Promise.resolve(new Response("{}", { status: 502 }));
      if (options.method === "POST") {
        ecrits.push((JSON.parse(options.body as string) as { body: string }).body);
        return Promise.resolve(Response.json({}));
      }
      const reponses: Record<string, unknown[] | object> = {
        "/pulls/7": pr,
        "/pulls/7/files": fichiers,
        "/issues/7/comments": commentaires,
        "/commits/fusion/pulls": [pr],
        "/commits/direct/pulls": [],
      };
      const reponse = reponses[chemin];
      const debut = 100 * (Number(searchParams.get("page") ?? 1) - 1);
      return Promise.resolve(Response.json(Array.isArray(reponse) ? reponse.slice(debut, debut + 100) : reponse));
    },
  });
  return { ...sortie, ecrits };
}

test("un changement ordinaire passe sans rien demander", async () => {
  const { code, stdout, ecrits } = await garde({
    fichiers: [fichier("src/a.x"), fichier("docs/a.md"), fichier("image.png", { patch: undefined as never })],
  });
  expect(code).toBe(0);
  expect(stdout).toContain("aucun fichier à risque");
  expect(ecrits).toEqual([]);
});

test.each([
  ["le workflow de CI", fichier(".github/workflows/ci.yml")],
  ["la configuration, donc seuil, dispenses et exclusions", fichier("preuves.json")],
  ["le réglage d'un outil", fichier("outil.conf")],
  ["un fichier déclaré par le projet", fichier("src/droits/roles.x")],
  ["un fichier à risque déplacé ailleurs", fichier("src/b.x", { previous_filename: "src/droits/b.x" })],
  ["un contrôle désactivé dans le code", fichier("src/a.x", { patch: "@@\n+// sans-controle" })],
  ["un code trop gros pour être affiché", { filename: "src/a.x", changes: 9000 }],
])("C4 : retirer ou affaiblir un contrôle demande l'accord : %s", async (_, modifie) => {
  const { code, stdout, ecrits } = await garde({ fichiers: [modifie] });
  expect(code).toBe(1);
  expect(stdout).toContain("VERDICT : REFUSÉ");
  expect(ecrits).toHaveLength(1);
  expect(ecrits[0]).toContain(`\`${PHRASE}\``);
});

test("retirer une désactivation, ou renommer sans changer, reste ordinaire", async () => {
  const fichiers = [
    fichier("src/a.x", { patch: "@@\n-// sans-controle\n+b" }),
    { filename: "src/c.x", previous_filename: "src/b.x", changes: 0 },
  ];
  expect((await garde({ fichiers })).code).toBe(0);
});

test("un fichier à risque est vu au-delà de la première page, et une liste tronquée est à risque", async () => {
  const ordinaires = (n: number) => Array.from({ length: n }, (_, i) => fichier(`docs/${String(i)}.md`));
  expect((await garde({ fichiers: [...ordinaires(150), fichier("preuves.json")] })).code).toBe(1);
  expect((await garde({ fichiers: ordinaires(3000) })).stdout).toContain("trop de fichiers");
});

test("C1 : l'accord de l'humain sur ce commit fait passer", async () => {
  const { code, stdout } = await garde({ fichiers: [fichier("preuves.json")], commentaires: [commentaire()] });
  expect(code).toBe(0);
  expect(stdout).toContain("Accord donné par humain.");
});

test.each([
  ["l'IA, par son application", { performed_via_github_app: { slug: "claude" } }, "par l'application claude"],
  ["un humain, réécrit après coup", { updated_at: "2026-01-02T10:00:01Z" }, "modifié après coup"],
  ["un autre commit", { body: "accord 000000000000" }, "un autre commit"],
  ["un commit trop abrégé", { body: "accord abcdef0" }, "phrase attendue"],
  ["une phrase noyée dans un texte", { body: `${PHRASE} ? non, attends` }, "phrase attendue"],
  ["un robot", { user: { login: "robot", type: "Bot" } }, "n'a pas ce droit"],
  ["un passant", { author_association: "NONE" }, "n'a pas ce droit"],
  ["un compte supprimé", { user: null }, "accord de compte supprimé écarté"],
])("C1 : ne vaut pas accord : %s", async (_, plus, raison) => {
  const { code, stdout } = await garde({ fichiers: [fichier("preuves.json")], commentaires: [commentaire(plus)] });
  expect(code).toBe(1);
  expect(stdout).toContain(raison);
});

test("l'accord accepte les majuscules, le commit entier et les espaces autour", () => {
  expect(lireAccord([commentaire({ body: ` Accord ${SHA.toUpperCase()}\r\n` })], SHA).par).toBe("humain");
});

test("un second passage ne répète pas l'invitation, et une longue liste est résumée", async () => {
  const fichiers = Array.from({ length: 25 }, (_, i) => fichier(`.github/\`@${String(i)}`));
  const { ecrits } = await garde({ fichiers });
  expect(ecrits[0]).toContain("- et 5 autre(s)");
  expect(ecrits[0]).not.toContain("@");
  const encore = await garde({ fichiers, commentaires: [commentaire({ body: String(ecrits[0]) })] });
  expect(encore.code).toBe(1);
  expect(encore.ecrits).toEqual([]);
});

test("un commit arrivé entre-temps n'est pas jugé à la place du bon", async () => {
  expect((await garde({ tete: "autre" })).stdout).toContain("La PR a avancé");
});

test("après la fusion : une PR à risque sans accord, ou accordée trop tard, est signalée", async () => {
  const fusion = { evenement: { after: "fusion" }, fichiers: [fichier("preuves.json")] };
  const sans = await garde({ ...fusion, fusionnee: DATE });
  expect(sans).toMatchObject({ code: 1, ecrits: [] });
  expect(sans.stdout).toContain("PR #7, fusionnée.");
  const commentaires = [commentaire()];
  expect((await garde({ ...fusion, commentaires, fusionnee: "2026-01-02T09:00:00Z" })).stdout).toContain(
    "venu après la fusion",
  );
  expect((await garde({ ...fusion, commentaires, fusionnee: "2026-01-02T11:00:00Z" })).code).toBe(0);
});

test("un commit arrivé sans PR fusionnée est refusé", async () => {
  expect((await garde({ evenement: { after: "direct" } })).code).toBe(1);
  expect((await garde({ evenement: { after: "fusion" } })).stdout).toContain("sans PR fusionnée");
});

test("GitHub en panne : refusé, jamais « rien trouvé »", async () => {
  const { code, stderr } = await garde({ panne: "/pulls/7/files" });
  expect(code).toBe(1);
  expect(stderr).toContain("Non prouvé : GitHub répond 502");
});

test("sans événement, sans jeton ou sans fiche, la demande n'est pas comprise", async () => {
  expect((await garde({ evenement: {} })).code).toBe(2);
  expect((await garde({ env: { GITHUB_TOKEN: undefined } })).stderr).toContain("GITHUB_TOKEN");
  expect((await garde({ config: { technologie: "cobol" } })).stderr).toContain("cobol");
});

const REGLES = [
  { type: "pull_request" },
  { type: "non_fast_forward" },
  { type: "deletion" },
  {
    type: "required_status_checks",
    parameters: {
      required_status_checks: [
        { context: "verification", integration_id: 15368 },
        { context: "garde", integration_id: 15368 },
      ],
    },
  },
];

async function statut(regles: unknown[], racine = ".", env: Record<string, string> = { GITHUB_REPOSITORY: "a/b" }) {
  const urls: string[] = [];
  const sortie = await lancer(["status"], {
    racine,
    env: { GH_TOKEN: "jeton", ...env },
    appeler: (url) => {
      urls.push(url);
      return Promise.resolve(Response.json(url.includes("/rules/") ? regles : { default_branch: "main" }));
    },
  });
  return { ...sortie, urls };
}

test("status : tout est en place, mais l'accord reste « non prouvé » hors session cloud", async () => {
  const { code, stdout } = await statut(REGLES);
  expect(code).toBe(0);
  expect(stdout.match(/^prouvé/gm)).toHaveLength(4);
  expect(stdout).toContain("non prouvé  Accord humain");
});

test("status : sans règle, ou avec un contrôle que toute application peut donner, rien n'est protégé", async () => {
  expect((await statut([])).stdout.match(/^échec/gm)).toHaveLength(4);
  const ouverte = { type: "required_status_checks", parameters: { required_status_checks: [{ context: "garde" }] } };
  expect(await statut([...REGLES.slice(0, 3), ouverte])).toMatchObject({ code: 1 });
});

test.each(["https://github.com/un/deux.git", "git@github.com:un/deux.git", "https://github.com/un/deux"])(
  "status : le dépôt se lit dans l'origine %s",
  async (adresse) => {
    const racine = depot({ a: "" });
    git(racine, "remote", "add", "origin", adresse);
    expect((await statut(REGLES, racine, {})).urls[0]).toBe("https://api.github.com/repos/un/deux");
  },
);

test("status : sans origine connue, la demande n'est pas comprise", async () => {
  expect((await statut(REGLES, dossier(), {})).code).toBe(2);
});
