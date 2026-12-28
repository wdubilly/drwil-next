# Étape 1 : la liste des preuves

Proposition à valider avec `docs/lecons-de-drwil.md`. Pour chaque étape de `docs/depart.md` : ce qui est prouvé, par quel outil, et
quand. Rien n'est encore branché ni essayé.

## Trois états, jamais deux

- **Prouvé** : le contrôle a tourné sur ce commit et a réussi.
- **Échec** : il a tourné et a échoué.
- **Non prouvé** : il n'a pas tourné, l'outil manque, ou la technologie n'a pas de fiche. Jamais vert.

Le noyau ne lit que des résultats normalisés (code de retour, rapport lcov, rapport JUnit) : il ne connaît aucun langage. Les
colonnes TypeScript et Python sont le contenu des deux premières fiches de technologie.

## Les preuves

| Étape | Ce qui est prouvé | TypeScript | Python | Quand |
|---|---|---|---|---|
| Cadrage | Chaque critère d'acceptation désigne un test qui existe et réussit, ou est marqué « jugement humain » | noyau | noyau | CI |
| Architecture | Les dépendances interdites entre couches sont absentes | dependency-cruiser | import-linter | CI |
| Développement | Types stricts | `tsc --noEmit`, mode `strict` | mypy `--strict` | commit |
| Développement | Lint et format | ESLint avec typescript-eslint, Prettier | Ruff (les deux) | commit |
| Développement | Fichiers touchés hors du périmètre annoncé : signalés ; fichiers à risque : reconnus | noyau | noyau | CI |
| Tests | Tests unitaires et d'intégration | Vitest | pytest | CI |
| Tests | Couverture, branches comprises : 100 % sur métier et sécurité, seuil qui ne baisse pas ailleurs, code modifié couvert | `@vitest/coverage-v8` (lcov) | pytest-cov (lcov) | CI |
| Tests | Les parcours critiques, de bout en bout | Playwright | Playwright, ou pytest sur l'API sans interface | CI |
| Tests | Les tests détectent une erreur injectée | Stryker | mutmut | à trancher |
| Sécurité | Aucun secret dans le changement ni l'historique | gitleaks | gitleaks | commit et CI |
| Sécurité | Aucune dépendance à faille connue | `npm audit` | pip-audit | CI et chaque jour |
| Sécurité | Aucun motif dangereux connu dans le code | Semgrep | Semgrep | CI |
| Sécurité | Chaque route refuse qui n'a pas le droit ; une route absente du tableau des droits fait échouer | tests du projet | tests du projet | CI |
| Performances | Le budget chiffré au cadrage est tenu | size-limit (interface), k6 (API) | pytest-benchmark, k6 (API) | CI |
| Relecture | Un second agent, au contexte neuf, a relu ce commit ; un membre aussi si le changement est à risque | noyau et GitHub | noyau et GitHub | PR |
| Documentation | Chemins, commandes et liens cités existent ; la doc d'API générée est à jour | noyau | noyau | CI |
| Livraison | `main` est protégée, et ce qui est livré est le commit que la CI a vérifié | GitHub | GitHub | fusion, release |
| Exploitation | Le service répond après déploiement ; le retour arrière et la restauration ont été joués pour de vrai | script du projet | script du projet | déploiement, puis périodique |

## Ce que ces preuves ne disent pas

- Une couverture de 100 % dit que le code a été exécuté, pas que les tests vérifient le bon résultat : c'est l'objet des tests de mutation.
- Un test peut porter le nom d'un critère sans le vérifier. Seule la relecture le voit.
- Les mesures de temps varient d'une machine de CI à l'autre : un budget de performance a besoin d'une marge, et de plusieurs passages.
- L'exploitation dépend de l'hébergeur : « non prouvé » par défaut, tant que le projet n'a pas fourni ses scripts.

## Choix d'outils, et pourquoi

- **Les mêmes outils pour les deux langages** quand c'est possible (gitleaks, Semgrep, Playwright, k6) : une seule chose à apprendre.
- **Semgrep plutôt que CodeQL**, `npm audit` et pip-audit plutôt que la revue de dépendances de GitHub : sur un dépôt privé, ces
  fonctions de GitHub demandent une licence payante. Elles restent un bonus sur un dépôt public.
- **Au commit, seulement le rapide** (types, lint, format, secrets), pour tenir les 30 secondes. Tout le reste en CI, et la CI
  rejoue aussi ce que le commit a joué.

Relevé le 2026-12-28 : les outils npm et PyPI ci-dessus existent et ont publié en 2026. gitleaks et k6, distribués autrement, n'ont pas
été vérifiés, et aucun outil n'a été essayé ici.

## Un point bloquant : la protection de `main`

« La CI refuse » n'est vrai que si GitHub empêche de fusionner une PR rouge. Or ce dépôt est privé, sur un compte gratuit : le
2026-12-28, l'API de GitHub y refuse les règles de branche (« Upgrade to GitHub Pro or make this repository public »). `main` n'y
est donc pas protégée. Le pilote, privé lui aussi, aura le même problème.

| Option | Effet |
|---|---|
| Passer à GitHub Pro (compte personnel) ou Team (organisation) | Protection réelle ; coût mensuel, demandé à tout utilisateur au dépôt privé |
| Rendre le dépôt public | Protection réelle et gratuite ; le code est visible de tous |
| Rester ainsi | La CI signale sans bloquer : l'installation doit alors afficher « `main` non protégée : non prouvé » |

Proposition : GitHub Pro pour le pilote, et l'affichage honnête pour tout projet non protégé.

## À trancher

1. La protection de `main` pour le pilote et pour ce dépôt (ci-dessus).
2. Les tests de mutation : proposition, seulement sur les règles métier et la sécurité, hors de la PR, sans bloquer au début.
3. Le seuil de couverture du reste du code : 80 % proposé.
