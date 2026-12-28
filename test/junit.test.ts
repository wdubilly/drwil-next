import { expect, test } from "vitest";
import { lireJunit } from "../src/junit.js";

test("réussi, échoué, en erreur et sauté", () => {
  const xml = `<?xml version="1.0"?>
<!-- <testcase name="en commentaire"/> -->
<testsuites><testsuite name="s">
  <testcase classname="c" name="un"></testcase>
  <testcase name="deux"><failure message="a > b">non</failure></testcase>
  <testcase name='trois'><error/><skipped/></testcase>
  <testcase name="quatre"><skipped/></testcase>
  <testcase name="cinq"><system-out><![CDATA[<testcase name="faux"><failure/>]]></system-out></testcase>
  <testcase name="six"/>
</testsuite></testsuites>`;
  expect(lireJunit(xml)).toEqual([
    { nom: "un", issue: "réussi" },
    { nom: "deux", issue: "échoué" },
    { nom: "trois", issue: "échoué" },
    { nom: "quatre", issue: "sauté" },
    { nom: "cinq", issue: "réussi" },
    { nom: "six", issue: "réussi" },
  ]);
});

test("les entités du nom sont décodées, une entité inconnue est laissée", () => {
  const xml = `<testsuite><testcase name="l&apos;&#233;quipe &#xE9; &amp;lt; &truc;"/><testcase classname="sans nom"/></testsuite>`;
  expect(lireJunit(xml)?.map((c) => c.nom)).toEqual(["l'équipe é &lt; &truc;", ""]);
});

test.each([
  ["vide", ""],
  ["tronqué", `<testsuites><testsuite><testcase name="a"/>`],
  ["mal emboîté", `<testsuites><testsuite></testsuites></testsuite>`],
  ["autre XML", `<html></html>`],
  ["texte", "erreur"],
])("un rapport %s n'est pas un rapport", (_, xml) => {
  expect(lireJunit(xml)).toBeNull();
});

test("un rapport sans aucun test est lisible, et vide", () => {
  expect(lireJunit("<testsuites/>")).toEqual([]);
});
