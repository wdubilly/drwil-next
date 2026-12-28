# drwil-next (nom de travail)

Construire et faire vivre une application avec l'IA, en sachant, preuves à l'appui, ce qui est fiable et ce qui ne l'est pas.

Nouveau produit, inspiré de [drwil](https://github.com/wdubilly/drwil), dont il reprend les leçons et les protections éprouvées,
sans compatibilité ni retour dans l'ancien dépôt. Commencer par `docs/depart.md` ; le noyau en cours est décrit dans `docs/noyau.md`.

## Utiliser

En cours de construction : pas encore d'installation automatique. Le projet déclare ses réglages dans `preuves.json` :

```json
{
  "technologie": "typescript",
  "sources": ["src"],
  "critiques": ["src/metier/**"],
  "seuil": 80,
  "exclusions": [{ "chemin": "src/genere/**", "raison": "code généré" }],
  "risques": ["src/droits/**"],
  "dispenses": { "performances": "aucun budget chiffré pour l'instant" }
}
```

- `critiques` : règles métier et sécurité, couvertes à 100 %, branches comprises. `seuil` vaut pour le reste.
- `dispenses` : preuves non exigées, chacune avec sa raison. Elles restent affichées « non prouvé », et ne couvrent jamais un échec.

`drwil-next check` joue les contrôles rapides, `drwil-next verify` toutes les preuves. Les critères d'acceptation se lisent dans la
description de la PR, ou dans un fichier donné par `--cadrage` :

```md
## Critères
- EQUIPE-1 : créer une équipe
- EQUIPE-2 : l'écran est agréable [jugement humain]
```

Un critère est prouvé quand un test réussi porte son identifiant dans son nom (`EQUIPE-1`, ou `test_equipe_1` en Python).

Un identifiant déjà cité par un test avant ce changement est refusé : son succès ne prouverait rien de neuf.

`drwil-next status` lit sur GitHub ce qui protège vraiment la branche principale.

### Changements à risque

`drwil-next garde` tourne en CI depuis la branche principale (`.github/workflows/garde.yml`). Elle refuse une PR qui touche à la CI, à
`preuves.json`, au réglage d'un outil, à un fichier listé dans `risques`, ou qui désactive un contrôle dans le code. Pour l'accepter, un
humain écrit lui-même sur la PR le commentaire qu'elle demande : `accord` suivi du début du dernier commit. Un nouveau commit demande un
nouvel accord.

## Développer

Il faut Node 22.13 ou plus récent, et [gitleaks](https://github.com/gitleaks/gitleaks) pour le contrôle des secrets.

```sh
npm ci
npm run verif      # types, lint, format, tests et couverture
npm run secrets    # secrets dans tout l'historique
```

La CI rejoue tout à chaque PR.
