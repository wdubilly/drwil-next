import { type Commentaire, lireAccord, phraseDAccord } from "./accord.js";
import type { Config } from "./config.js";
import type { Fiche } from "./fiche.js";
import type { Github } from "./github.js";
import { type FichierModifie, risques } from "./risque.js";

interface Pr {
  readonly number: number;
  readonly head: { readonly sha: string };
  readonly merged_at: string | null;
  readonly merge_commit_sha: string | null;
}

export type Declencheur =
  | { readonly type: "pr"; readonly numero: number; readonly commit: string }
  | { readonly type: "fusion"; readonly commit: string };

export interface Decision {
  readonly accepte: boolean;
  readonly lignes: readonly string[];
}

const refuse = (...lignes: string[]): Decision => ({ accepte: false, lignes });

async function juger(github: Github, pr: Pr, fiche: Fiche, config: Config): Promise<Decision> {
  const numero = String(pr.number);
  const raisons = risques(await github.lireTout<FichierModifie>(`/pulls/${numero}/files`), fiche, config);
  if (raisons.length === 0) return { accepte: true, lignes: ["Changement ordinaire : aucun fichier à risque."] };
  const commentaires = await github.lireTout<Commentaire>(`/issues/${numero}/comments`);
  const { par, refuses } = lireAccord(commentaires, pr.head.sha, pr.merged_at ?? undefined);
  const entete = ["Changement à risque :", ...raisons.map((r) => `  ${r}`)];
  if (par !== null) return { accepte: true, lignes: [...entete, `Accord donné par ${par}.`] };
  const phrase = phraseDAccord(pr.head.sha);
  if (pr.merged_at === null && !commentaires.some((c) => c.body.includes(`\`${phrase}\``)))
    await github.ecrire(`/issues/${numero}/comments`, { body: invitation(raisons, phrase) });
  return refuse(...entete, ...refuses, `Il manque l'accord d'un humain, en commentaire de la PR : ${phrase}`);
}

const MONTREES = 20;

function invitation(raisons: readonly string[], phrase: string): string {
  const reste = raisons.length - MONTREES;
  return [
    "**Cette PR touche à des fichiers à risque : elle attend l'accord d'un humain.**",
    "",
    ...raisons.slice(0, MONTREES).map((r) => `- ${r.replace(/[`<>[\]@]/g, " ")}`),
    ...(reste > 0 ? [`- et ${String(reste)} autre(s)`] : []),
    "",
    "Après relecture, pour accepter ce commit, écris toi-même ce commentaire, sans rien y ajouter :",
    "",
    `\`${phrase}\``,
    "",
    "Un nouveau commit demandera un nouvel accord. Un commentaire modifié ne compte pas : écris-en un autre.",
  ].join("\n");
}

/** Règles et code viennent de `main` ; la PR n'est lue que comme une donnée, jamais exécutée. */
export async function garder(
  github: Github,
  declencheur: Declencheur,
  fiche: Fiche,
  config: Config,
): Promise<Decision> {
  if (declencheur.type === "pr") {
    const pr = await github.lire<Pr>(`/pulls/${String(declencheur.numero)}`);
    if (pr.head.sha !== declencheur.commit) return refuse("La PR a avancé depuis : ce passage ne juge plus rien.");
    return juger(github, pr, fiche, config);
  }
  const prs = await github.lire<Pr[]>(`/commits/${declencheur.commit}/pulls`);
  const pr = prs.find((p) => p.merged_at !== null && p.merge_commit_sha === declencheur.commit);
  if (!pr) return refuse("Ce commit est arrivé sur la branche principale sans PR fusionnée.");
  const decision = await juger(github, pr, fiche, config);
  return { ...decision, lignes: [`PR #${String(pr.number)}, fusionnée.`, ...decision.lignes] };
}
