# Lot 0 : l'essai de la trace de l'application

Déroulé écrit avant l'essai, le 2026-12-28. **Pas encore joué.** But : savoir si GitHub distingue un accord écrit par l'humain d'un
accord écrit par l'IA avec le même compte (critère C1 de `docs/noyau.md`).

| N° | Geste, sur une PR de ce dépôt | Attendu, lu par l'API | Résultat |
|---|---|---|---|
| E1 | L'IA écrit un commentaire depuis une session cloud | `performed_via_github_app` : `claude` | |
| E2 | L'humain écrit un commentaire sur github.com ou l'application mobile | Aucune trace d'application | |
| E3 | L'IA modifie le commentaire de l'humain | À observer : la modification doit pouvoir se voir | |

- **Réussi** si E1 et E2 donnent l'attendu, et si E3 ne permet pas à l'IA de détourner un accord sans que cela se voie.
- **Échec** sinon : l'accord est affiché « non prouvé » partout, et l'humain fusionne lui-même les changements à risque.

Non couvert, même en cas de réussite : une IA qui utilise la connexion GitHub de l'humain sur son poste.
