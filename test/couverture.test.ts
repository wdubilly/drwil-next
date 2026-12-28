import { expect, test } from "vitest";
import type { Config } from "../src/config.js";
import { jugerCouverture, jugerDiff, sansExclus } from "../src/couverture.js";
import { lireLcov } from "../src/lcov.js";
import { CONFIG } from "./outils.js";

const config = (plus: Partial<Config> = {}): Config => ({
  ...CONFIG,
  exclusions: [],
  risques: [],
  dispenses: {},
  ...plus,
});
const lcov = lireLcov(
  [
    "DA:9,9",
    "BRDA:9,0,0,1",
    "SF:src/plein.x",
    "DA:1,2",
    "BRDA:1,0,0,1",
    "BRDA:1,0,1,3",
    "end_of_record",
    "SF:/projet/src/troue.x",
    "DA:1,1",
    "DA:2,0",
    "DA:3,1",
    "BRDA:3,0,0,-",
    "BRDA:3,0,1,1",
    "BRDA:4,1,0,0",
    "SF:src\\vide.x",
  ].join("\r\n"),
  "/projet",
);

test("lcov : chemins absolus et Windows ramenés à la racine, deux blocs additionnés", () => {
  expect([...lcov.keys()]).toEqual(["src/plein.x", "src/troue.x", "src/vide.x"]);
  const double = lireLcov("SF:a\nDA:1,0\nSF:b\nSF:a\nDA:1,2\n", "/");
  expect(double.get("a")?.lignes.get(1)).toBe(2);
});

test("tout couvert : prouvé, et l'absence de fichier critique est dite", () => {
  const constat = jugerCouverture(["src/plein.x", "src/vide.x"], lcov, config());
  expect(constat.etat).toBe("prouvé");
  expect(constat.detail[0]).toBe("aucun fichier critique déclaré");
});

test("sous le seuil : échec, avec les deux taux arrondis vers le bas", () => {
  const constat = jugerCouverture(["src/troue.x"], lcov, config({ seuil: 50 }));
  expect(constat).toEqual({
    etat: "échec",
    detail: ["reste du code : 66.6 % des lignes, 33.3 % des branches (seuil 50 %)"],
  });
});

test("un fichier critique est exigé à 100 %, sans peser sur le reste", () => {
  const code = ["src/plein.x", "src/troue.x"];
  expect(jugerCouverture(code, lcov, config({ critiques: ["src/troue.x"] }))).toEqual({
    etat: "échec",
    detail: [
      "src/troue.x:2 : ligne non couverte",
      "src/troue.x:3 : branche non couverte",
      "src/troue.x:4 : branche non couverte",
    ],
  });
  expect(jugerCouverture(code, lcov, config({ critiques: ["src/plein.x"], seuil: 30 }))).toMatchObject({
    etat: "prouvé",
    detail: ["1 fichier(s) critique(s) à 100 %", expect.any(String)],
  });
});

test("un fichier absent du rapport est un défaut", () => {
  expect(jugerCouverture(["src/plein.x", "src/oublie.x"], lcov, config())).toEqual({
    etat: "échec",
    detail: ["src/oublie.x : absent du rapport de couverture"],
  });
});

test("sans code, ou avec un motif critique qui ne désigne rien : non prouvé", () => {
  expect(jugerCouverture([], lcov, config())).toMatchObject({ etat: "non prouvé" });
  expect(jugerCouverture(["src/plein.x"], lcov, config({ critiques: ["src/metier/**"] }))).toEqual({
    etat: "non prouvé",
    detail: ["« critiques » : src/metier/** ne désigne plus aucun fichier de code"],
  });
});

test("les exclusions sont retirées du code", () => {
  const exclusions = [{ chemin: "src/gen/**", raison: "généré" }];
  expect(sansExclus(["src/a.x", "src/gen/b.x"], config({ exclusions }))).toEqual(["src/a.x"]);
});

test("code modifié : seules les lignes touchées comptent, quel que soit le seuil", () => {
  const juger = (modifies: [string, number[]][], code = ["src/plein.x", "src/troue.x", "src/oublie.x"]) =>
    jugerDiff(code, lcov, new Map(modifies.map(([f, n]) => [f, new Set(n)])));
  expect(juger([["src/troue.x", [1]]])).toEqual({ etat: "prouvé", detail: ["1 fichier(s) modifié(s)"] });
  expect(juger([["src/troue.x", [2, 3]]])).toEqual({
    etat: "échec",
    detail: ["src/troue.x:2 : ligne non couverte", "src/troue.x:3 : branche non couverte"],
  });
  expect(juger([["src/oublie.x", [1]]])).toMatchObject({ etat: "échec" });
  expect(juger([["README.md", [1]]])).toEqual({ etat: "prouvé", detail: ["aucun code modifié"] });
  expect(juger([['"src/a\\tb.x', [1]]])).toMatchObject({ etat: "non prouvé" });
});
