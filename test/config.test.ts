import { expect, test } from "vitest";
import { lireConfig, validerConfig } from "../src/config.js";
import { CONFIG, dossier } from "./outils.js";

test("une configuration minimale est complétée", () => {
  const racine = dossier({ "preuves.json": JSON.stringify(CONFIG) });
  expect(lireConfig(racine)).toEqual({ ...CONFIG, exclusions: [], risques: [], dispenses: {} });
});

test("exclusions et dispenses sont gardées avec leur raison", () => {
  const complete = {
    ...CONFIG,
    exclusions: [{ chemin: "src/gen/**", raison: "généré" }],
    risques: ["src/droits/**"],
    dispenses: { performances: "pas encore d'écran" },
  };
  expect(validerConfig(complete)).toEqual(complete);
});

test.each([
  [[], "un objet est attendu"],
  [null, "un objet est attendu"],
  [{ ...CONFIG, seuils: 80 }, "clé inconnue : seuils"],
  [{ ...CONFIG, technologie: " " }, "« technologie »"],
  [{ ...CONFIG, sources: [] }, "« sources »"],
  [{ ...CONFIG, sources: "src" }, "« sources »"],
  [{ ...CONFIG, critiques: undefined }, "« critiques »"],
  [{ ...CONFIG, seuil: "80" }, "« seuil »"],
  [{ ...CONFIG, seuil: -1 }, "« seuil »"],
  [{ ...CONFIG, seuil: 101 }, "« seuil »"],
  [{ ...CONFIG, exclusions: {} }, "chaque exclusion"],
  [{ ...CONFIG, exclusions: ["a"] }, "chaque exclusion"],
  [{ ...CONFIG, exclusions: [{ chemin: "a", raison: "" }] }, "chaque exclusion"],
  [{ ...CONFIG, exclusions: [{ chemin: "", raison: "r" }] }, "chaque exclusion"],
  [{ ...CONFIG, exclusions: [{ chemin: "a", raison: "r", lignes: 1 }] }, "chaque exclusion"],
  [{ ...CONFIG, risques: "src" }, "« risques »"],
  [{ ...CONFIG, dispenses: [] }, "« dispenses »"],
  [{ ...CONFIG, dispenses: { inconnue: "r" } }, "preuve inconnue : inconnue"],
  [{ ...CONFIG, dispenses: { lint: "" } }, "« lint » n'a pas de raison"],
])("une configuration fausse est refusée : %j", (valeur, message) => {
  expect(() => validerConfig(valeur)).toThrow(message);
});

test("un fichier absent ou illisible est refusé", () => {
  expect(() => lireConfig(dossier())).toThrow("introuvable");
  expect(() => lireConfig(dossier({ "preuves.json": "{" }))).toThrow("n'est pas un JSON lisible");
});
