# drwil-next (nom de travail)

Construire et faire vivre une application avec l'IA, en sachant, preuves à l'appui, ce qui est fiable et ce qui ne l'est pas.

Nouveau produit, inspiré de [drwil](https://github.com/wdubilly/drwil), dont il reprend les leçons et les protections éprouvées,
sans compatibilité ni retour dans l'ancien dépôt. Commencer par `docs/depart.md` ; le noyau en cours est décrit dans `docs/noyau.md`.

## Développer

Il faut Node 22.13 ou plus récent, et [gitleaks](https://github.com/gitleaks/gitleaks) pour le contrôle des secrets.

```sh
npm ci
npm run verif      # types, lint, format, tests et couverture
npm run secrets    # secrets dans tout l'historique
```

La CI rejoue tout à chaque PR.
