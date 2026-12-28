/** Un commentaire de PR, tel que GitHub le décrit. */
export interface Commentaire {
  readonly body: string;
  readonly created_at: string;
  readonly updated_at: string;
  readonly author_association: string;
  readonly user: { readonly login: string; readonly type: string } | null;
  readonly performed_via_github_app?: { readonly slug: string } | null;
}

/** Assez long pour qu'on ne puisse pas fabriquer un autre commit de même début. */
const LONGUEUR = 12;
const AUTORISES = ["OWNER", "MEMBER", "COLLABORATOR"];

export const phraseDAccord = (commit: string): string => `accord ${commit.slice(0, LONGUEUR)}`;

/** Pourquoi ce commentaire ne vaut pas accord sur ce commit, ou `null` s'il vaut accord. */
function refus(c: Commentaire, commit: string, avant: string | undefined): string | null {
  const cite = new RegExp(`^accord\\s+([\\da-f]{${String(LONGUEUR)},40})$`, "i").exec(c.body.trim())?.[1];
  if (cite === undefined) return "la phrase attendue n'y est pas exactement";
  if (!commit.startsWith(cite.toLowerCase())) return "il porte sur un autre commit";
  if (c.performed_via_github_app) return `il a été écrit par l'application ${c.performed_via_github_app.slug}`;
  // Une application peut réécrire le commentaire d'un humain sans y laisser son nom : seule la date change.
  if (c.updated_at !== c.created_at) return "il a été modifié après coup";
  if (c.user?.type !== "User" || !AUTORISES.includes(c.author_association)) return "son auteur n'a pas ce droit";
  if (avant !== undefined && Date.parse(c.created_at) > Date.parse(avant)) return "il est venu après la fusion";
  return null;
}

export interface Lecture {
  /** Compte qui a donné son accord. */
  readonly par: string | null;
  readonly refuses: readonly string[];
}

export function lireAccord(commentaires: readonly Commentaire[], commit: string, avant?: string): Lecture {
  const candidats = commentaires.filter((c) => /^\s*accord\b/i.test(c.body));
  const juges = candidats.map((c) => ({ qui: c.user?.login ?? "compte supprimé", raison: refus(c, commit, avant) }));
  return {
    par: juges.find((j) => j.raison === null)?.qui ?? null,
    refuses: juges.filter((j) => j.raison !== null).map((j) => `accord de ${j.qui} écarté : ${String(j.raison)}`),
  };
}
