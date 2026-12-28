export type Etat = "prouvé" | "échec" | "non prouvé";

export interface Constat {
  readonly etat: Etat;
  readonly detail: readonly string[];
  /** Raison pour laquelle cette preuve ne bloque pas ici. Absente : elle est exigée. */
  readonly libre?: string;
}

export interface Preuve {
  readonly id: string;
  readonly libelle: string;
  /** Jouée aussi au commit : seulement ce qui est rapide. */
  readonly commit: boolean;
}

export interface Resultat extends Constat {
  readonly preuve: Preuve;
}

/** Toutes les preuves visées, y compris celles qu'aucun outil ne fournit encore : elles s'affichent « non prouvé ». */
export const PREUVES = [
  { id: "criteres", libelle: "Critères d'acceptation", commit: false },
  { id: "types", libelle: "Types stricts", commit: true },
  { id: "lint", libelle: "Lint", commit: true },
  { id: "format", libelle: "Format", commit: true },
  { id: "tests", libelle: "Tests", commit: false },
  { id: "couverture", libelle: "Couverture", commit: false },
  { id: "diff", libelle: "Code modifié couvert", commit: false },
  { id: "architecture", libelle: "Architecture", commit: false },
  { id: "secrets", libelle: "Secrets", commit: true },
  { id: "dependances", libelle: "Dépendances", commit: false },
  { id: "analyse", libelle: "Analyse du code", commit: false },
  { id: "documentation", libelle: "Documentation", commit: false },
  { id: "bout-en-bout", libelle: "Parcours de bout en bout", commit: false },
  { id: "droits", libelle: "Droits d'accès", commit: false },
  { id: "performances", libelle: "Performances", commit: false },
  { id: "exploitation", libelle: "Exploitation", commit: false },
] as const satisfies readonly Preuve[];

export type IdPreuve = (typeof PREUVES)[number]["id"];

export const nonProuve = (...detail: string[]): Constat => ({ etat: "non prouvé", detail });
export const echec = (...detail: string[]): Constat => ({ etat: "échec", detail });
export const prouve = (...detail: string[]): Constat => ({ etat: "prouvé", detail });
