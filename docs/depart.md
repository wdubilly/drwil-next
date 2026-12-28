# Point de départ

Décisions prises avec le demandeur le 2026-12-28. Rien n'est encore codé. Lire ensuite `docs/contexte.md` : le pilote, la façon de
travailler, les pièges déjà rencontrés.

## But

Un kit qui aide une petite équipe, sur GitHub, à construire et faire vivre une application avec l'IA, avec une preuve automatique
par objectif : qualité, sécurité, évolutivité, performances, documentation à jour.

**Un développeur installe drwil pour son idée d'application à lui**, quelle qu'elle soit (demandeur, 2026-12-28). Le parcours à
tenir : installer, dire son idée, répondre au cadrage, puis laisser l'IA construire, prouver et livrer. Aucun projet tout prêt n'est
livré : le kit branche les bons outils sur ce que le développeur construit.

## Plus-value visée

Déléguer la construction à l'IA et savoir, preuves à l'appui, ce qui est fiable et ce qui ne l'est pas. Coder vite, l'IA le
fait déjà sans kit.

- **Un développeur seul** : cadrer puis revenir au résultat, au lieu de surveiller l'agent ; les règles métier rejouées à chaque
  changement ; lint, tests, sécurité et CI branchés selon la technologie ; les décisions gardées d'une session à l'autre.
- **Une petite équipe** : la même exigence pour tous ; des relectures là où elles comptent ; une reprise facile par un collègue.
- **Ce qui le distingue** : l'honnêteté des preuves. Un contrôle qui n'a pas tourné est « non prouvé », et l'IA ne peut pas
  affaiblir ses propres contrôles.
- **Rien à apporter** : un prototype jetable, un script, une équipe dont la CI et les règles sont déjà solides et suivies.

C'est une promesse, pas un fait mesuré. Première mesure, dès le premier chantier : le temps passé à surveiller l'IA, avec et
sans le kit.

## Objectif : le full auto entre deux décisions humaines

L'humain cadre (besoin, critères, seuils, budget), l'IA fait le reste sans l'interrompre, l'humain décide de la mise en
production. Un humain relit aussi les changements à risque.

- Toutes les questions au cadrage ; un point oublié reçoit un choix par défaut, noté, au lieu d'arrêter l'IA.
- Des preuves que l'IA ne peut pas affaiblir : contrôles rejoués par la CI, règles protégées.
- Un second agent, au contexte neuf, relit le travail du premier.
- Des limites : budget de tokens, nombre d'essais ; après trois échecs sur le même problème, l'IA s'arrête et explique.
- Un changement qui attend une relecture n'arrête pas les autres : l'IA passe au suivant s'il n'en dépend pas.
- Chaque fusion est petite et annulable.
- L'autonomie se gagne : le faible risque d'abord, le reste si les preuves tiennent sur le pilote.

Mesure : gestes humains par chantier, arrêts, et défauts découverts après coup.

## Décidé

- Un nouveau produit, inspiré de drwil, pas sa prochaine version : on part des besoins du développeur, puis on prend dans drwil ce
  qui l'aide. Aucune compatibilité, aucun retour dans l'ancien dépôt ; drwil est gelé après la 0.11.4, corrections graves exceptées.
- `drwil-next` est un nom de travail ; le vrai nom se choisit avant le second essai.
- Reprendre les morceaux qui ont fait leurs preuves, avec leurs tests, plutôt que réécrire. Partir des défauts réellement
  rencontrés, notés dans le journal de drwil : une protection née d'un incident est reprise, une règle « au cas où » doit convaincre.
- Tout changement passe par une branche et une PR, jamais directement sur `main`, dans ce dépôt comme dans les projets équipés.
- GitHub porte ce qu'il sait faire : la PR est la fiche, son approbation vaut accord. Seul sur un projet, l'accord se donne
  dans le chat, car GitHub ne laisse pas approuver sa propre PR.
- Relecture par un autre membre seulement pour les changements à risque (règles, sécurité, droits d'accès, données, mise en
  production), reconnus aux fichiers touchés, jamais à la déclaration de l'agent.
- TypeScript et Python pris en charge dès la première version. Le noyau ne connaît aucun langage : une fiche par technologie
  dit quel outil fournit chaque preuve. Un langage sans fiche est dit « non prouvé », jamais vert.
- Trois livrables : le noyau, avec une page de questions de cadrage ; le mode full auto ; le tableau de preuves généré par la CI.
- GitLab, recette par une équipe séparée et autres outils d'IA : des modules, plus tard.
- Couvrir toutes les étapes : avant d'abandonner un mécanisme de drwil, dire quelle étape il couvrait et par quoi elle l'est.
- Ce dépôt n'est pas gouverné par drwil : une CI simple et des tests, jusqu'à ce qu'il se contrôle lui-même.
- Tests unitaires et couverture (format lcov) gardés : 100 %, branches comprises, sur les règles métier et la sécurité, droits
  d'accès compris ; ailleurs, un seuil plus bas qui ne baisse jamais, et le code modifié couvert.
- Aucun nouveau mécanisme sans défaut constaté ; aucun contrat pour un simple texte.

## Étapes et preuves à couvrir

| Étape | Preuve visée |
|---|---|
| Besoin et cadrage | Une séance de cadrage, des critères vérifiables, des seuils chiffrés |
| Architecture | Règles entre les couches, vérifiées |
| Développement | Périmètre du changement, typage strict, lint |
| Tests | Unitaires, intégration, bout en bout ; couverture mesurée |
| Sécurité | Secrets, dépendances, analyse du code, droits d'accès testés |
| Performances | Budgets chiffrés |
| Relecture | L'agent se relit ; un membre si le changement est à risque |
| Documentation | Générée si possible, références vérifiées |
| Livraison | CI, fusion, release par GitHub |
| Exploitation | Retour arrière, sauvegarde restaurée pour de vrai, surveillance |

## Limites proposées, à confirmer au pilote

- moins de 30 fichiers posés dans un projet ;
- un commit contrôlé en moins de 30 secondes, le reste en CI ;
- un geste humain par chantier ordinaire ;
- la gouvernance sous 15 % du coût total (environ la moitié sur la 0.11.4).

## Plan

| Étape | Ce qu'on fait | C'est fini quand |
|---|---|---|
| 1. Liste des preuves | Pour chaque étape ci-dessus, la preuve et l'outil, en TypeScript et en Python | Une page, prête à valider avec l'étape 2 |
| 2. Leçons de drwil | Les défauts réellement rencontrés, et la protection à reprendre pour chacun | Il valide les étapes 1 et 2 en une fois |
| 3. Noyau | Installer, cadrer, contrôler, vérifier, CI GitHub | Un petit chantier va du besoin à la fusion, dans les deux langages |
| 4. Full auto | Enchaînement, relecture par un second agent, budget, arrêts | Trois petits chantiers de suite sans interruption |
| 5. Tableau de preuves | Une page générée par la CI : prouvé, non prouvé, coût, gestes humains | L'état du projet se comprend sans rien demander |
| 6. Pilote | Une application que le demandeur garde et fait évoluer, dans son propre dépôt privé | Il s'en sert pour de vrai |
| 7. Second essai | Une idée très différente, par quelqu'un d'autre si possible | Il aboutit sans aide |
| 8. Verdict | Comparer avec l'IA seule : un développeur y gagne-t-il ? | Le produit continue, change ou s'arrête |

Étapes 1 et 2 validées le 2026-12-28 (`docs/preuves.md`, `docs/lecons-de-drwil.md`), étape 3 cadrée le même jour (`docs/noyau.md`) :
TypeScript d'abord, puis Python. **Le pilote commence dès le noyau fini, avant les étapes 4 et 5** ; les numéros ne changent pas.

Ce qui se révèle réutilisable au pilote remonte dans le noyau. Si le noyau tarde, le pilote commence avec ce qui marche.

## À trancher

- Le seuil de couverture du reste du code (80 % proposé) et l'outil de tests de mutation.
- La limite de temps avant le verdict.
- Le budget de tokens d'un chantier.
