# Contexte : ce que `depart.md` ne dit pas

Tiré des échanges avec le demandeur, du 2026-12-25 au 2026-12-28. À lire après `docs/depart.md`.

## Le pilote : analyse de vidéos de matchs de volley-ball

Une application que le demandeur gardera et utilisera, dans son propre dépôt privé.

- **Première version, utile sans IA** : équipes, joueurs, comptes et droits d'accès ; import d'une vidéo ; marquage des actions
  au clavier pendant la lecture ; statistiques par joueur et par set ; relecture des séquences d'un clic.
- **Évolutions, de la plus accessible à la plus difficile** (estimation, à vérifier) : découper les échanges ; suivre et placer
  les joueurs ; suivre le ballon ; proposer l'action, que l'humain confirme ; reconnaître chaque joueur.
- **Mesurer l'IA** : les actions marquées à la main servent de référence ; une évolution qui fait baisser le score est refusée.
- **Vidéos** : de sources variées ; le demandeur peut filmer derrière le terrain, caméra fixe et en hauteur, les deux équipes
  visibles. L'analyse automatique commence par ces matchs-là.
- **À surveiller** : images de personnes, dont peut-être des mineurs (accord, accès restreint, durée de conservation) ; coût du
  stockage et du calcul sur carte graphique ; licences des modèles de vision.
- Un prototype existe parmi les artifacts du demandeur sur claude.ai, « Au filet, prototype volley » : à lui demander.

## Comment travailler avec le demandeur

- En français, court et concret, souvent lu sur un téléphone. Dire ce que désigne un identifiant quand on le cite.
- Un avis franc et une recommandation, pas une liste d'options. Signaler ce qui n'est pas vérifié.
- Il préfère corriger un défaut plutôt que documenter un contournement.
- Il veut avancer sans être interrompu : grouper les questions, continuer sur ce qui n'en dépend pas.
- Les PR de documentation de ce dépôt se fusionnent sans lui demander, puis on lui dit ce qui change (2026-12-28). Règles, sécurité
  et code passent par lui.

## Ce que drwil a coûté, et pourquoi on repart

- Un projet neuf y reçoit 236 fichiers, dont 132 dans `.githooks/`. Git n'y lance que 4 hooks : le reste est l'outil, copié.
- Le dernier vrai chantier : 16,3 M de tokens pondérés, 262 000 tokens de contexte relus en moyenne à chaque requête. Une session
  longue coûte cher : préférer des sessions neuves et des sous-agents au contexte réduit.
- La 0.11.4, surtout documentaire : une dizaine de sondages, plusieurs clôtures refusées pour une formalité, environ la moitié du
  coût en gouvernance.
- Causes : tout copié dans le projet, aucun module au choix, un contrat et un contrôle créés à chaque ajout, un état local à chaque
  poste, un journal et un index communs.

## Pièges rencontrés, à ne pas redécouvrir

- **CI différente du poste** : couverture, CodeQL et Windows ont causé la plupart des réouvertures. Attendre la CI de la PR avant
  de déclarer un chantier fini ; rejouer les trois OS sur la branche, pas après la fusion.
- **Fins de ligne** : le git de Windows réécrit les fichiers ; comparer des empreintes sans en tenir compte fait croire qu'un
  fichier du kit a été modifié. Livrer un `.gitattributes`.
- **npm** : une autre version de npm réécrit des lignes du verrou sans rapport avec le paquet installé.
- **Un vrai projet montre ce que les tests cachent** : des étapes de CI perdues à la mise à jour n'ont été vues que sur une copie
  de projet réel.
- **Un journal d'essai écrasé ne prouve rien** : garder la trace de chaque essai cité comme preuve.
- **Dépôt privé sans offre payante** : GitHub refuse la protection de `main` ; le kit doit le dire, jamais la supposer active.
- **Session cloud de Claude Code** : GraphQL y est refusé, tag et release aussi ; passer par l'API REST.

## Où trouver le reste

Le dépôt `wdubilly/drwil` : `docs/projects/journal.md` (défauts réels, longs à lire : chercher « Cause », « Réouverture »,
« Limites connues »), `docs/contracts.md` (les règles), `docs/intentions/menage-du-kit.md` (relevé et pistes, sur la branche
`cadrage/feuille-de-route-apres-0-11-4` tant que sa PR n'est pas fusionnée).
