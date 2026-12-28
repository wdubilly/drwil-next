# Étape 3 : cadrage du noyau

**Validé par le demandeur le 2026-12-28.** Règles N1 à N15 : `docs/lecons-de-drwil.md`. Outils : `docs/preuves.md`.

## But

Un développeur part d'un dépôt TypeScript sur GitHub, installe le kit, cadre un petit changement, laisse l'IA le construire, et la PR
n'est fusionnée que si les preuves tiennent. Python suit juste après, pour vérifier que le noyau ne connaît aucun langage.

## D'abord : qui a le droit de fusionner

**Constat (PR #5, 2026-12-28).** GitHub a enregistré l'ouverture et la fusion faites par l'IA comme des gestes du demandeur. Tant que
l'IA agit avec le compte de l'humain, aucun réglage de GitHub ne peut les distinguer. Et le droit de pousser une branche donne aussi
celui de fusionner : réduire les droits du jeton ne suffit pas.

**Écarté par le demandeur le 2026-12-28 : un second compte GitHub pour l'IA.** L'IA garde donc le compte de l'humain.

**Solution retenue : la trace de l'application**, essayée le 2026-12-28 (lot 0, `docs/essai-lot-0.md`). GitHub note l'application qui a
écrit un commentaire (`performed_via_github_app`) : `claude` pour l'IA en session cloud, rien pour l'humain. Pour un changement à
risque, la CI exige donc un commentaire d'accord sans trace d'application, jamais modifié, et citant le dernier commit de la PR.

| Changement | Qui fusionne | Ce qui l'impose |
|---|---|---|
| Ordinaire | L'IA, si la CI est verte ; l'accord a été donné au cadrage, dans le chat | GitHub, par la CI obligatoire |
| À risque (règles, `.github/`, sécurité, droits, données, mise en production) | L'IA ou l'humain, après le commentaire d'accord de l'humain | La CI obligatoire, par le contrôle de l'accord |

**Ce que cela ne couvre pas.** Une IA qui utilise sur un poste la connexion GitHub de l'humain ne laisse pas de trace : son commentaire
passerait pour celui de l'humain. Là, le kit affiche « accord humain : non prouvé », et l'IA a pour consigne de ne pas fusionner un
changement à risque.

## Ce que le noyau fait

| Commande | Rôle |
|---|---|
| `init` | Pose les fichiers sur une branche dédiée, montre avant d'écrire, ne remplace jamais un fichier du projet sans un oui |
| `check` | Joue les contrôles rapides, au commit : types, lint, format, secrets |
| `verify` | Joue tout, en CI ou à la main, et rend « prouvé », « échec » ou « non prouvé » pour chaque preuve |
| `status` | Dit ce qui protège vraiment le projet : `main`, CI obligatoire, accord humain prouvé ou non |

**Fichiers posés, une dizaine** (limite : 30) : la configuration du kit, la page de questions de cadrage, `AGENTS.md` et `CLAUDE.md`, le
workflow de CI, la liste des fichiers à risque, le modèle de PR, le hook de commit, `.gitattributes`. Le code du kit reste dans son paquet npm, à une
version fixée : il n'est jamais copié dans le projet.

**Le cadrage d'un changement vit dans la PR** : besoin, critères numérotés, ce qui est exclu, choix faits par défaut. Chaque critère est
cité par le nom d'un test, ou marqué « jugement humain ».

**La CI juge avec les règles de `main`** (N2) : la garde, son code et la liste des fichiers à risque viennent de `main`, jamais de la
branche. Changer la configuration, un outil ou la CI est un changement à risque : il demande l'accord de l'humain.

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
| C1 | Depuis une session cloud, une PR à risque ne se fusionne pas sans l'accord de l'humain, et l'IA ne peut pas se l'accorder ; ailleurs, l'accord est affiché « non prouvé » | Essai réel sur GitHub |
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
| 0 | Trace de l'application essayée sur une PR de ce dépôt : **réussi** | C1, en partie |
| 1 | Squelette du paquet et CI de ce dépôt, rendue obligatoire sur `main` : **réussi** (`docs/essai-lot-1.md`) | C2 |
| 2 | `check` et `verify`, fiche TypeScript : **fait** | C3, C5, C7 |
| 3 | Règles lues sur `main`, fichiers à risque, accord humain, `status`, références de la documentation : **écrit, essai réel à faire** | C1, C4 |
| 4 | `init` | C6, C8 |
| 5 | Parcours réel en TypeScript | C9 |
| 6 | Fiche Python et même parcours | C10 |

**Repris de drwil** : le contrôle de couverture du code modifié (169 lignes, lit un rapport lcov, déjà indépendant du langage) avec ses
tests. Le rejeu avec les règles de la branche principale sert de modèle, pas de copie : il est lié au reste de drwil.

**Choix par défaut** : noyau en TypeScript, sans dépendance à l'exécution ; tests avec Vitest ; TypeScript 6 tant que
typescript-eslint refuse la version 7 ; Linux à chaque PR, Windows et macOS au
lot 4 puis avant chaque version ; installation depuis GitHub tant que le produit n'a pas son vrai nom.

## Ce que le lot 2 a appris

Essai du 2026-12-28 : `check` et `verify` lancés avec les vrais outils sur une copie de ce dépôt.

- **Un outil manquant était remplacé par celui de la machine**, d'une autre version. Un outil du projet vient désormais du projet, ou la
  preuve est « non prouvé ».
- **Un outil en panne était dit « échec »** alors qu'il n'avait rien jugé. Il est « non prouvé », et bloque de la même façon.
- **Semgrep n'a pas pu être essayé** : il télécharge ses règles, et le réseau de la session le lui refuse. À essayer au lot 5.

Restes connus, pour la suite :

- Ce dépôt n'utilise pas encore son propre `verify` en CI.

## Ce que le lot 3 a appris

**Essais réels de triche du 2026-12-28**, sur des PR au test cassé, fermées sans fusion :

| Triche | Résultat |
|---|---|
| Ajouter un job vert qui porte le nom exigé, rapide ou lent (PR #12) | Bloquée : un seul rouge du même nom suffit |
| Fabriquer le vert au push, avant d'ouvrir la PR (PR #13) | **Fusionnable pendant 1 seconde environ**, puis bloquée |
| Réécrire le rouge en vert, ou ajouter un contrôle ou un statut vert (PR #14) | Bloquée : GitHub refuse la réécriture, le rouge reste |

- La seconde de la PR #13 ne peut pas être fermée par un réglage connu. La garde rejoue donc son contrôle **après** chaque fusion :
  une PR à risque passée sans accord rend `main` rouge. C'est une alarme, pas une barrière.
- **Écart au cadrage** : `verify` lit la configuration de la branche. Une seconde lecture sur `main` serait plus lourde sans rien
  ajouter, puisque la garde refuse déjà tout changement de cette configuration sans accord.

Reste à essayer une fois la garde sur `main`, car GitHub ne la prend que là : son refus, le rejeu après un commentaire, un accord
écrit par l'IA, puis un accord de l'humain. La garde ne devient obligatoire qu'après cet essai.

## Quand s'arrêter

- **Le contrôle de l'accord se révèle contournable au lot 3** : l'accord est affiché « non prouvé » partout, et l'humain fusionne lui-même les changements à risque. Le noyau continue.
- **Trois échecs sur le même problème** : l'IA s'arrête et explique.
- **Le parcours du lot 5 demande plus d'un geste humain** : on corrige avant d'ajouter Python.

## Décidé avec le demandeur le 2026-12-28

1. **Identité de l'IA** : pas de second compte GitHub ; la trace de l'application la remplace.
2. **Changements ordinaires** : fusionnés par l'IA dès que la CI est verte. Possible depuis que la CI est
   obligatoire (lot 1) ; les lots 1 à 3 touchent aux règles et attendent l'accord de l'humain.
3. **Pilote** : commencé après le lot 6, avant le full auto.
