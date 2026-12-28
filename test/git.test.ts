import { rmSync, symlinkSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "vitest";
import { chercherDansBase, fichiers, lignesModifiees, lireDiff, modifie } from "../src/git.js";
import { depot, dossier, ecrire, git } from "./outils.js";

test("lignes modifiées : commitées, en cours et nouvelles, noms accentués ou à espace compris", () => {
  const racine = depot({ "src/é a.x": "1\n2\n3\n", "src/supprime.x": "1\n", "src/intact.x": "1\n" });
  ecrire(racine, { "src/é a.x": "1\ndeux\n3\n" });
  rmSync(join(racine, "src/supprime.x"));
  git(racine, "commit", "-qam", "a");
  ecrire(racine, { "src/é a.x": "1\ndeux\n3\n4\n", "src/neuf.x": "1\n2" });
  expect(lignesModifiees(racine, "main")).toEqual(
    new Map([
      ["src/é a.x", new Set([2, 4])],
      ["src/neuf.x", new Set([1, 2])],
    ]),
  );
  expect(modifie(racine)).toBe(true);
});

test("ce que main a reçu depuis n'est pas attribué à la branche", () => {
  const racine = depot({ "a.x": "1\n", "b.x": "1\n" });
  git(racine, "switch", "-q", "main");
  ecrire(racine, { "b.x": "autre\n" });
  git(racine, "commit", "-qam", "main avance");
  git(racine, "switch", "-q", "travail");
  expect(lignesModifiees(racine, "main")).toEqual(new Map());
  expect(modifie(racine)).toBe(false);
});

test("une ligne ajoutée qui ressemble à un en-tête reste du contenu", () => {
  const racine = depot({ "a.x": "1\n-- b/vieux\n" });
  ecrire(racine, { "a.x": "1\n++ b/faux.x\n@@ -1 +50 @@\n" });
  expect(lignesModifiees(racine, "main")).toEqual(new Map([["a.x", new Set([2, 3])]]));
});

test("un bloc sans fichier est ignoré", () => {
  expect(lireDiff("@@ -1 +1 @@\n-a\n+b\n")).toEqual(new Map());
});

test("fichiers : suivis et nouveaux, sans les ignorés ni les supprimés", () => {
  const racine = depot({ ".gitignore": "ignore.x\n", "src/a.x": "", "src/b.x": "", "autre/c.x": "" });
  ecrire(racine, { "src/d.x": "", "src/ignore.x": "" });
  rmSync(join(racine, "src/b.x"));
  expect(fichiers(racine, ["src"])?.sort()).toEqual(["src/a.x", "src/d.x"]);
});

test("un lien symbolique nouveau, même cassé, n'a aucune ligne", () => {
  const racine = depot({ a: "" });
  symlinkSync("cible-absente", join(racine, "lien"));
  expect(lignesModifiees(racine, "main")).toEqual(new Map([["lien", new Set()]]));
});

test("base inconnue ou absence de dépôt : null, jamais « rien de modifié »", () => {
  expect(lignesModifiees(depot({ a: "" }), "origin/inconnue")).toBeNull();
  const sansDepot = dossier();
  expect(lignesModifiees(sansDepot, "main")).toBeNull();
  expect(chercherDansBase(sansDepot, "main", "a")).toBeNull();
  expect(fichiers(sansDepot, [])).toBeNull();
  expect(modifie(sansDepot)).toBe(true);
});

test("un défaut qui ne vient pas de git n'est pas pris pour une absence de réponse", () => {
  expect(() => fichiers(depot({ a: "" }), null as never)).toThrow(TypeError);
});

test("sans retour à la ligne final, le fichier suivant du diff est bien lu", () => {
  const racine = depot({ "a.x": "1", "b.x": "1\n" });
  ecrire(racine, { "a.x": "un", "b.x": "un\n" });
  expect(lignesModifiees(racine, "main")).toEqual(
    new Map([
      ["a.x", new Set([1])],
      ["b.x", new Set([1])],
    ]),
  );
});

test("un motif illisible n'est pas pris pour « rien trouvé »", () => {
  const racine = depot({ a: "EQUIPE-1" });
  expect(chercherDansBase(racine, "main", "EQUIPE-2")).toEqual([]);
  expect(chercherDansBase(racine, "main", "(")).toBeNull();
});
