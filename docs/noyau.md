# Étape 3 : cadrage du noyau

**Validé par le demandeur le 2026-12-28.** Rien n'est codé. Règles N1 à N15 : `docs/lecons-de-drwil.md`. Outils : `docs/preuves.md`.

## But

Un développeur part d'un dépôt TypeScript sur GitHub, installe le kit, cadre un petit changement, laisse l'IA le construire, et la PR
n'est fusionnée que si les preuves tiennent. Python suit juste après, pour vérifier que le noyau ne connaît aucun langage.

## D'abord : qui a le droit de fusionner

**Constat (PR #5, 2026-12-28).** GitHub a enregistré l'ouverture et la fusion faites par l'IA comme des gestes du demandeur. Tant que
l'IA agit avec le compte de l'humain, aucun réglage de GitHub ne peut les distinguer. Et le droit de pousser une branche donne aussi
celui de fusionner : réduire les droits du jeton ne suffit pas.

**Solution retenue : un second compte GitHub, réservé à l'IA**, plus deux réglages sur `main`.

1. L'IA pousse et ouvre ses PR sous son identité, sans droit d'administration, donc sans pouvoir changer les règles.
2. `CODEOWNERS` donne les fichiers à risque à l'humain, et `main` exige l'approbation du propriétaire. GitHub lit ce fichier sur
   `main` : une PR ne peut pas s'en dispenser elle-même.
3. La CI verte est obligatoire.

| Changement | Qui fusionne | Ce qui l'impose |
|---|---|---|
| Ordinaire | L'IA, si la CI est verte ; l'accord a été donné au cadrage, dans le chat | GitHub, par la CI obligatoire |
| À risque (règles, `.github/`, sécurité, droits, données, mise en production) | Personne sans l'approbation de l'humain sur GitHub | GitHub, par `CODEOWNERS` |

**Ce que cela ne couvre pas.** Si l'IA tourne sur un poste où l'humain est connecté à GitHub, elle peut se servir de son compte. Une
session cloud de Claude Code agit aujourd'hui avec le compte du demandeur. Dans ces deux cas, le kit affiche « accord humain : non prouvé ».

**À prouver avant de coder le reste (lot 0)**, car ce n'est que déduit de la documentation : l'humain peut approuver la PR de cette
identité, elle ne le peut pas, et la fusion est refusée sans lui. Déroulé et résultats : `docs/essai-lot-0.md`.

## Ce que le noyau fait

| Commande | Rôle |
|---|---|
| `init` | Pose les fichiers sur une branche dédiée, montre avant d'écrire, ne remplace jamais un fichier du projet sans un oui |
| `check` | Joue les contrôles rapides, au commit : types, lint, format, secrets |
| `verify` | Joue tout, en CI ou à la main, et rend « prouvé », « échec » ou « non prouvé » pour chaque preuve |
| `status` | Dit ce qui protège vraiment le projet : `main`, CI obligatoire, identité de l'IA |

**Fichiers posés, une dizaine** (limite : 30) : la configuration du kit, la page de questions de cadrage, `AGENTS.md` et `CLAUDE.md`, le
workflow de CI, `CODEOWNERS`, le modèle de PR, le hook de commit, `.gitattributes`. Le code du kit reste dans son paquet npm, à une
version fixée : il n'est jamais copié dans le projet.

**Le cadrage d'un changement vit dans la PR** : besoin, critères numérotés, ce qui est exclu, choix faits par défaut. Chaque critère est
cité par le nom d'un test, ou marqué « jugement humain ».

**La CI juge avec les règles de `main`** (N2) : configuration et version du kit sont lues sur `main`, pas sur la branche. Les changer est
un changement à risque.

## Les preuves de la première version

- **Incluses** : critères reliés à un test, types, lint et format, tests, couverture et code modifié couvert, architecture, secrets,
  dépendances, analyse du code, références de la documentation, fichiers à risque.
- **Affichées « non prouvé »** : bout en bout, performances, droits d'accès, exploitation. Elles arrivent avec le pilote, qui seul
  donnera de quoi les essayer.
- **Hors du noyau** : enchaînement de chantiers et relecture par un second agent (étape 4), tableau de preuves (étape 5), autres outils
  d'IA, GitLab, publication sur npm.

## Critères d'acceptation

| N° | Critère | Preuve |
|---|---|---|
| C1 | Une PR à risque de l'IA ne se fusionne pas sans l'approbation de l'humain ; l'IA ne peut ni se l'accorder ni changer les règles | Essai réel sur GitHub |
| C2 | Une PR à la CI rouge, en cours ou absente ne se fusionne pas | Essai réel sur GitHub |
| C3 | Un outil absent, un rapport vide ou un langage sans fiche donne « non prouvé », et `verify` échoue si cette preuve est exigée | Tests |
| C4 | Une PR qui retire ou affaiblit un contrôle est jugée avec les règles de `main` | Tests, puis essai réel |
| C5 | Un critère sans test, ou dont le test est absent, sauté ou en échec, fait échouer `verify` | Tests |
| C6 | `init` sur un projet qui a déjà sa CI, son `AGENTS.md` et ses hooks n'en perd aucune ligne ; le relancer ne change rien | Tests, puis copie d'un vrai projet |
| C7 | Le noyau ne nomme aucun outil de TypeScript : tout est dans la fiche | Test ; confirmé par Python |
| C8 | Moins de 30 fichiers posés ; commit contrôlé en moins de 30 secondes sur le projet d'essai | Mesure |
| C9 | Un petit changement va du besoin à la fusion avec un seul geste humain, en TypeScript | Essai réel, trace gardée |
| C10 | Le même parcours réussit en Python sans changer le noyau, hors correction de défaut | Essai réel, trace gardée |

Le code du noyau suit sa propre règle : 100 % de couverture, branches comprises, sur ce qui rend un verdict ou protège des fichiers.

## Lots

Chacun est une PR, petite et annulable. Les lots 1 à 3 touchent à la CI ou aux règles : l'humain les approuve.

| Lot | Contenu | Critères |
|---|---|---|
| 0 | Identité de l'IA essayée sur un dépôt jetable | C1 |
| 1 | Squelette du paquet et CI de ce dépôt, rendue obligatoire sur `main` | C2 |
| 2 | `check` et `verify`, fiche TypeScript | C3, C5, C7 |
| 3 | Règles lues sur `main`, fichiers à risque, `status` | C4 |
| 4 | `init` | C6, C8 |
| 5 | Parcours réel en TypeScript | C9 |
| 6 | Fiche Python et même parcours | C10 |

**Repris de drwil** : le contrôle de couverture du code modifié (169 lignes, lit un rapport lcov, déjà indépendant du langage) avec ses
tests. Le rejeu avec les règles de la branche principale sert de modèle, pas de copie : il est lié au reste de drwil.

**Choix par défaut** : noyau en TypeScript, sans dépendance à l'exécution ; tests avec Vitest ; Linux à chaque PR, Windows et macOS au
lot 4 puis avant chaque version ; installation depuis GitHub tant que le produit n'a pas son vrai nom.

## Quand s'arrêter

- **Le lot 0 échoue** : on garde le compte de l'humain, l'accord est affiché « non prouvé », et le demandeur décide s'il continue ainsi.
- **Trois échecs sur le même problème** : l'IA s'arrête et explique.
- **Le parcours du lot 5 demande plus d'un geste humain** : on corrige avant d'ajouter Python.

## Décidé avec le demandeur le 2026-12-28

1. **Identité de l'IA** : un second compte GitHub, simple à créer et à essayer. Une application GitHub (droits plus fins, jetons
   courts, installation plus longue) reste possible plus tard.
2. **Changements ordinaires** : fusionnés par l'IA dès que la CI est verte. Vaut une fois le lot 0 réussi et la CI obligatoire (lot 1) ;
   d'ici là, l'humain donne son accord à chaque PR de code.
3. **Pilote** : commencé après le lot 6, avant le full auto.
