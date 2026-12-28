import type { Github } from "./github.js";
import { type Constat, echec, nonProuve, prouve } from "./modele.js";

/** Noms des jobs que la branche principale doit exiger. */
export const CONTROLES = { ci: "verification", garde: "garde" } as const;

interface Regle {
  readonly type: string;
  readonly parameters?: {
    readonly required_status_checks?: readonly { readonly context: string; readonly integration_id?: number }[];
  };
}

/** Identifiant de GitHub Actions : sans lui, n'importe quelle application pourrait donner le résultat exigé. */
const ACTIONS = 15368;

export interface Ligne extends Constat {
  readonly libelle: string;
}

/** Ce qui protège vraiment la branche principale, lu sur GitHub et non dans les fichiers du projet. */
export async function lireProtections(github: Github): Promise<Ligne[]> {
  const { default_branch: branche } = await github.lire<{ default_branch: string }>("");
  const regles = await github.lireTout<Regle>(`/rules/branches/${encodeURIComponent(branche)}`);
  const active = (type: string) => regles.some((r) => r.type === type);
  const exiges = regles.flatMap((r) => r.parameters?.required_status_checks ?? []);
  const exige = (nom: string) => exiges.some((c) => c.context === nom && c.integration_id === ACTIONS);
  const selon = (libelle: string, tenu: boolean, sinon: string): Ligne => ({
    libelle,
    ...(tenu ? prouve() : echec(sinon)),
  });
  return [
    selon(`PR obligatoire sur ${branche}`, active("pull_request"), "on peut pousser directement"),
    selon("Historique protégé", active("non_fast_forward") && active("deletion"), "il peut être réécrit ou supprimé"),
    selon("CI obligatoire", exige(CONTROLES.ci), `le contrôle « ${CONTROLES.ci} » de GitHub Actions n'est pas exigé`),
    selon("Garde obligatoire", exige(CONTROLES.garde), `le contrôle « ${CONTROLES.garde} » n'est pas exigé`),
    {
      libelle: "Accord humain",
      ...nonProuve(
        "La garde reconnaît une IA qui passe par une application GitHub, comme une session cloud.",
        "Sur un poste où l'IA utilise ta connexion, son commentaire passerait pour le tien.",
      ),
    },
  ];
}
