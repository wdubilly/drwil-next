# Lot 0 : l'essai de la trace de l'application

Déroulé écrit avant l'essai, joué le 2026-12-28. But : savoir si GitHub distingue un accord écrit par l'humain d'un
accord écrit par l'IA avec le même compte (critère C1 de `docs/noyau.md`).

| N° | Geste, sur une PR de ce dépôt | Attendu, lu par l'API | Résultat |
|---|---|---|---|
| E1 | L'IA écrit un commentaire depuis une session cloud | `performed_via_github_app` : `claude` | Conforme |
| E2 | L'humain écrit un commentaire sur github.com ou l'application mobile | Aucune trace d'application | Conforme |
| E3 | L'IA modifie le commentaire de l'humain | À observer : la modification doit pouvoir se voir | Toujours aucune trace d'application ; seule la date `updated_at` a changé |

## Verdict : réussi, sous conditions

Joué le 2026-12-28 sur la PR #6, un seul passage par geste. La trace seule ne suffit pas : l'IA peut réécrire un commentaire de l'humain
sans y laisser son nom. Un accord ne vaut donc que si son commentaire :

1. vient d'un compte autorisé et ne porte aucune trace d'application ;
2. **n'a jamais été modifié** (`updated_at` égal à `created_at`) ;
3. cite le commit approuvé, qui est encore le dernier de la PR.

À prouver au lot 3 : le contrôle qui lit l'accord vient de `main`, et l'IA ne peut pas publier elle-même un résultat à son nom.

Non couvert : une IA qui utilise la connexion GitHub de l'humain sur son poste. L'accord y est affiché « non prouvé ».
