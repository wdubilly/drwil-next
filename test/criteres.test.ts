import { expect, test } from "vitest";
import { jugerCriteres, lireCadrage } from "../src/criteres.js";
import type { CasDeTest } from "../src/junit.js";

const cas = (nom: string, issue: CasDeTest["issue"] = "réussi"): CasDeTest => ({ nom, issue });
const juger = (puces: string, tests: CasDeTest[] | null) =>
  jugerCriteres(lireCadrage(`## Critères d'acceptation\n${puces}\n`), tests);

test("seule la section Critères est lue, sans ses commentaires", () => {
  const texte = `## Besoin
- EQUIPE-9 : hors section
## Critères
Une phrase.
<!-- - EQUIPE-8 : exemple
du modèle -->
- [ ] **EQUIPE-1** : créer une équipe
* EQUIPE-2 : la trouver jolie [jugement humain]
### Exclu
- supprimer une équipe`;
  expect(lireCadrage(texte)).toEqual({
    criteres: [
      { id: "EQUIPE-1", texte: "créer une équipe", humain: false },
      { id: "EQUIPE-2", texte: "la trouver jolie [jugement humain]", humain: true },
    ],
    illisibles: [],
  });
});

test("un critère cité par un test réussi est prouvé, en style TypeScript ou Python", () => {
  expect(juger("- EQUIPE-1 : a\n- EQUIPE-2 : b", [cas("EQUIPE-1 : crée"), cas("test_equipe_2_supprime")])).toEqual({
    etat: "prouvé",
    detail: ["2 critère(s) prouvé(s) par un test"],
  });
});

test.each([
  ["absent", [cas("autre"), cas("EQUIPE-11 : proche"), cas("SUPEREQUIPE-1 : proche")], "aucun test ne le cite"],
  ["sauté", [cas("EQUIPE-1 : crée"), cas("EQUIPE-1 : aussi", "sauté")], "test sauté"],
  ["en échec", [cas("EQUIPE-1 : crée", "échoué")], "test échoué"],
])("un critère dont le test est %s fait échouer", (_, tests, message) => {
  const constat = juger("- EQUIPE-1 : a", tests);
  expect(constat.etat).toBe("échec");
  expect(constat.detail.join()).toContain(message);
});

test("une puce sans identifiant et un identifiant en double font échouer", () => {
  const constat = juger("- créer une équipe\n- EQUIPE-1 : a\n- EQUIPE-1 : b", [cas("EQUIPE-1")]);
  expect(constat.etat).toBe("échec");
  expect(constat.detail).toHaveLength(2);
});

test("aucun critère, ou pas de rapport de tests : non prouvé, et exigé", () => {
  for (const constat of [juger("", []), juger("- EQUIPE-1 : a", null)]) {
    expect(constat.etat).toBe("non prouvé");
    expect(constat.libre).toBeUndefined();
  }
});

test("le jugement humain est affiché, et n'est jamais « prouvé » à lui seul", () => {
  expect(juger("- EQUIPE-1 : a\n- EQUIPE-2 : b [jugement humain]", [cas("EQUIPE-1")]).detail).toContain(
    "EQUIPE-2 : laissé au jugement humain",
  );
  expect(juger("- EQUIPE-2 : b [jugement humain]", [])).toMatchObject({
    etat: "non prouvé",
    libre: "tous laissés au jugement humain",
  });
});
