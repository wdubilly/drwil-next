import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PREUVES } from "./modele.js";

export const FICHIER_CONFIG = "preuves.json";

export interface Exclusion {
  readonly chemin: string;
  readonly raison: string;
}

export interface Config {
  readonly technologie: string;
  readonly sources: readonly string[];
  /** Règles métier et sécurité : couvertes à 100 %, branches comprises. */
  readonly critiques: readonly string[];
  /** Seuil de couverture du reste du code, en pourcentage. */
  readonly seuil: number;
  readonly exclusions: readonly Exclusion[];
  /** Fichiers à risque propres au projet : droits d'accès, données, mise en production… */
  readonly risques: readonly string[];
  /** Preuves non exigées, avec leur raison. Elles restent affichées « non prouvé ». */
  readonly dispenses: Readonly<Record<string, string>>;
}

export class ErreurConfig extends Error {}

const CLES = ["technologie", "sources", "critiques", "seuil", "exclusions", "risques", "dispenses"];

const estObjet = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const estTexte = (v: unknown): v is string => typeof v === "string" && v.trim() !== "";
const estListe = (v: unknown): v is string[] => Array.isArray(v) && v.every(estTexte);
const estExclusion = (v: unknown): v is Exclusion =>
  estObjet(v) && Object.keys(v).length === 2 && estTexte(v["chemin"]) && estTexte(v["raison"]);

function exiger(condition: boolean, message: string): asserts condition {
  if (!condition) throw new ErreurConfig(`${FICHIER_CONFIG} : ${message}`);
}

/** Une clé mal écrite est refusée : ignorée, elle ferait croire à un réglage qui ne s'applique pas. */
export function validerConfig(v: unknown): Config {
  exiger(estObjet(v), "un objet est attendu");
  const inconnues = Object.keys(v).filter((cle) => !CLES.includes(cle));
  exiger(inconnues.length === 0, `clé inconnue : ${inconnues.join(", ")}`);
  const { technologie, sources, critiques, seuil, exclusions = [], risques = [], dispenses = {} } = v;
  exiger(estTexte(technologie), "« technologie » est un texte");
  exiger(estListe(sources) && sources.length > 0, "« sources » est une liste de dossiers, non vide");
  exiger(
    estListe(critiques),
    "« critiques » est une liste de motifs, vide si le projet n'a encore ni métier ni sécurité",
  );
  exiger(typeof seuil === "number" && seuil >= 0 && seuil <= 100, "« seuil » est un nombre de 0 à 100");
  exiger(
    Array.isArray(exclusions) && exclusions.every(estExclusion),
    "chaque exclusion a un « chemin » et une « raison », rien d'autre",
  );
  exiger(estListe(risques), "« risques » est une liste de motifs");
  exiger(estObjet(dispenses), "« dispenses » associe une preuve à sa raison");
  const raisons: Record<string, string> = {};
  for (const [id, raison] of Object.entries(dispenses)) {
    exiger(
      PREUVES.some((p) => p.id === id),
      `dispense d'une preuve inconnue : ${id}`,
    );
    exiger(estTexte(raison), `la dispense de « ${id} » n'a pas de raison`);
    raisons[id] = raison;
  }
  return { technologie, sources, critiques, seuil, exclusions, risques, dispenses: raisons };
}

export function lireConfig(racine: string): Config {
  let texte: string;
  try {
    texte = readFileSync(join(racine, FICHIER_CONFIG), "utf8");
  } catch {
    throw new ErreurConfig(`${FICHIER_CONFIG} est introuvable dans ${racine}`);
  }
  let valeur: unknown;
  try {
    valeur = JSON.parse(texte);
  } catch {
    throw new ErreurConfig(`${FICHIER_CONFIG} n'est pas un JSON lisible`);
  }
  return validerConfig(valeur);
}
