import { expect, test } from "vitest";
import { motif } from "../src/motif.js";

test.each([
  ["src/**", "src/a/b.x", true],
  ["src/**/*.x", "src/b.x", true],
  ["src/**/*.x", "src/a/c/b.x", true],
  ["src/*.x", "src/a/b.x", false],
  ["src/a.x", "src/aXx", false],
  ["src/(a)+.x", "src/(a)+.x", true],
  ["src", "src/a.x", false],
])("%s sur %s : %s", (texte, chemin, attendu) => {
  expect(motif(texte).test(chemin)).toBe(attendu);
});
