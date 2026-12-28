# Lot 1 : l'essai de la CI obligatoire

Joué le 2026-12-28, critère C2 de `docs/noyau.md`. L'IA a tenté chaque fusion par l'API, avec le compte du demandeur, qui est
propriétaire du dépôt. `main` n'a pas bougé (`b238417` avant et après) ; les deux PR d'essai sont fermées.

| Cas | PR | Réponse de GitHub (405) |
|---|---|---|
| CI en cours | #8, un test cassé exprès | `Required status check "verification" is in progress.` |
| CI rouge | #8 | `Required status check "verification" is failing.` |
| CI absente | #9, workflow supprimé exprès | `Required status check "verification" is expected.` |

**Verdict : réussi.**

Non couvert, à traiter au lot 3 : une PR qui garde le job `verification` mais le vide de ses contrôles est verte, donc fusionnable.
