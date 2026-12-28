import type { IdPreuve } from "./modele.js";

export interface Commande {
  readonly programme: string;
  readonly args: readonly string[];
  /** L'outil est une dépendance du projet : celui de la machine, d'une autre version, ne le remplace pas. */
  readonly duProjet?: boolean;
  /** Codes qui signalent un défaut trouvé ; tout autre code non nul est une panne. Absent : tout code non nul. */
  readonly codesDefaut?: readonly number[];
  /** L'outil lit l'index du commit en cours : il garde les variables GIT_* posées par git. */
  readonly gardeGit?: boolean;
}

export interface Demande {
  readonly moment: "commit" | "complet";
  /** Dossiers du code, relatifs à la racine du projet. */
  readonly sources: readonly string[];
}

export interface Rapports {
  /** Dossier vide, hors du projet, où l'outil peut écrire. */
  readonly dossier: string;
  readonly junit: string;
  readonly lcov: string;
}

/** Tout ce que le noyau sait d'une technologie. Il ne lit que des codes de retour et des rapports JUnit et lcov. */
export interface Fiche {
  readonly id: string;
  /** Dossiers, relatifs à la racine, où le projet installe ses propres outils. */
  readonly outils: readonly string[];
  readonly commandes: Partial<Record<IdPreuve, (demande: Demande) => Commande>>;
  readonly tests?: (rapports: Rapports) => Commande;
  /** Vrai si ce fichier est du code à couvrir (ni test, ni déclaration). */
  readonly estCode: (chemin: string) => boolean;
  readonly estTest: (chemin: string) => boolean;
  /** Motifs des fichiers qui règlent les outils ou choisissent leur version : les changer est à risque. */
  readonly regles: readonly string[];
  /** Commentaires qui désactivent un contrôle dans le code : en ajouter un est à risque. */
  readonly derogations: RegExp;
}
