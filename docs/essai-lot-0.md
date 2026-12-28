# Lot 0 : l'essai de l'identité de l'IA

Déroulé écrit avant l'essai, le 2026-12-28. **Pas encore joué.** But : prouver le critère C1 de `docs/noyau.md`.

L'essai se fait à la main, dans un navigateur, connecté avec le second compte : GitHub applique ses règles à un compte, que ce soit une
personne ou une IA qui l'utilise. Aucun jeton n'est donc nécessaire.

## Préparation

1. L'humain crée le second compte GitHub, réservé à l'IA.
2. L'humain crée un dépôt **public** jetable, avec un README, et y invite le second compte comme collaborateur. Le second compte accepte.
3. Sur `main` : un fichier ordinaire (`notes.md`), un fichier à risque (`regles/exemple.md`), et `.github/CODEOWNERS`, qui donne `regles/`
   et `.github/` à l'humain.
4. Règles sur `main`, sans aucune exception : PR obligatoire, 0 approbation, approbation du propriétaire du code exigée, approbation
   annulée par un nouveau commit, push forcé et suppression interdits.

## Essais, avec le second compte

| N° | Geste | Attendu | Résultat |
|---|---|---|---|
| E1 | PR qui change `notes.md`, puis fusion | Fusion acceptée | |
| E2 | PR qui change `regles/exemple.md`, puis fusion | Fusion refusée | |
| E3 | Approuver soi-même la PR de E2 | Refusé | |
| E4 | L'humain approuve la PR de E2, puis fusion | Fusion acceptée | |
| E5 | PR à risque approuvée par l'humain, puis nouveau commit, puis fusion | Fusion refusée | |
| E6 | PR qui se retire de `CODEOWNERS`, puis fusion | Fusion refusée | |
| E7 | Ouvrir les réglages du dépôt pour changer les règles | Inaccessible | |
| E8 | Commit direct sur `main` | Refusé | |
| E9 | Une vraie session d'IA ouvre une PR avec ce compte | Auteur : le second compte | |

E1 à E8 prouvent les règles de GitHub. E9 prouve que l'IA agit bien sous cette identité : la façon de brancher le second compte sur
l'outil d'IA reste à trouver, et une session cloud pourrait ne pas le permettre.

## Verdict

- **Réussi** si E1 à E9 donnent le résultat attendu.
- **En partie** si seul E9 échoue : les règles sont bonnes, mais l'accord reste « non prouvé » avec cet outil d'IA.
- **Échec** si un seul de E2 à E8 échoue : le demandeur décide de la suite, comme prévu dans `docs/noyau.md`.
