import { expect, test } from "vitest";
import { jugerLiens } from "../src/liens.js";
import { dossier } from "./outils.js";

const juger = (texte: string, autres: Record<string, string> = {}) =>
  jugerLiens(dossier({ "docs/page.md": texte, ...autres }), ["docs/page.md", "src/a.x"]);

test("les liens vers des fichiers présents sont prouvés, web, ancres et code laissés de côté", () => {
  const texte = [
    "[a](autre.md#titre) [b](<../src/a.x>) [c](/README.md 'titre') ![d](un%20deux.png) [e](100%.md)",
    "[web](https://exemple.fr) [mail](mailto:a@b.c) [ancre](#ici) [relatif au protocole](//exemple.fr)",
    "`[exemple](absent.md)`",
    "```md",
    "[exemple](absent.md)",
    "```",
    "[ref]: autre.md",
  ].join("\n");
  const autres = { "docs/autre.md": "", "src/a.x": "", "README.md": "", "docs/un deux.png": "", "docs/100%.md": "" };
  expect(juger(texte, autres)).toEqual({ etat: "prouvé", detail: ["6 lien(s) vers des fichiers, dans 1 page(s)"] });
});

test("chaque lien cassé est nommé", () => {
  expect(juger("[a](absent.md)\n[ref]: parti.md\n")).toEqual({
    etat: "échec",
    detail: ["docs/page.md : lien vers absent.md, introuvable", "docs/page.md : lien vers parti.md, introuvable"],
  });
});

test("sans documentation : non prouvé", () => {
  expect(jugerLiens(dossier(), ["src/a.x"])).toMatchObject({ etat: "non prouvé" });
});
