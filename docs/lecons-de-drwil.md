# Étape 2 : les leçons de drwil

Proposition à valider avec `docs/preuves.md`. drwil 0.11.4 compte 346 contrats ; il en reste **15**, qui condensent 128 d'entre eux. Le
sort de chaque contrat, un par un : `docs/lecons-de-drwil-annexe.md`.

**Méthode et limites.** Tri fait sur le titre et le champ « Raison » de chaque contrat, qui raconte souvent le défaut d'origine, et sur
l'audit de drwil du 2026-11-12. Le journal n'a pas été dépouillé et aucun défaut n'a été rejoué. 95 contrats citent une date dans leur
raison ; pour les autres, l'incident n'est pas prouvé par cette lecture.

## Les 15 contrats proposés

Numéros provisoires.

| N° | Règle | Ce qui s'est passé dans drwil | Étape |
|---|---|---|---|
| N1 | Un contrôle qui n'a pas tourné est « non prouvé », jamais vert | `verify` disait PASS avec un critère non prouvé (QUA-034, critère non prouvé) ; un workflow au YAML invalide n'a lancé aucun job, tout était vert en local (QUA-046, YAML valide) | Toutes |
| N2 | L'IA ne peut pas affaiblir ses propres contrôles : la CI juge avec les règles de `main` | Une PR qui affaiblissait un contrôle se validait elle-même (QUA-113, hooks de la branche principale) | Toutes |
| N3 | `main` est protégée pour de vrai, et l'installation le vérifie | Deux PR d'essai fusionnées avant l'échec de leur contrôle, le 2026-11-27 (QUA-339, PR en échec non fusionnable) ; une ligne de `CODEOWNERS` devenue fausse, ignorée en silence (QUA-112) | Livraison |
| N4 | L'accord humain ne vient jamais de l'agent, et les critères acceptés sont figés | Un agent pouvait réécrire les critères puis clore sur les siens (QUA-174, critères figés) | Cadrage, livraison |
| N5 | Chaque règle métier et chaque critère désigne un test qui existe | Un test supprimé laissait sa règle verte (QUA-029, tests cités) ; 13 règles sur un même contrôle échouaient ensemble (QUA-033, un contrôle par règle) | Cadrage, tests |
| N6 | La couverture suit les seuils décidés et ne baisse jamais | Couverture qui régresse en silence (QUA-004, seuil) ; un seuil global bloque un projet en dette ou laisse passer du code neuf non testé (QUA-191, couverture du diff) | Tests |
| N7 | Les parcours critiques ont un test de bout en bout | Exigé nulle part (QUA-089) ; « bout en bout » compris par chacun à sa façon (QUA-195, une seule définition) | Tests |
| N8 | Droits décidés côté serveur, aucun secret, aucune dépendance à faille connue | Faille critique dans une dépendance, corrigée le 2026-12-07 (SEC-006, dépendances) ; un téléchargement d'outil en erreur a rougi la CI deux fois sans rapport avec le code (QUA-269) | Sécurité |
| N9 | Installer, mettre à jour ou retirer le kit n'efface jamais le travail du projet | Étapes de CI, `AGENTS.md` et tableaux de fiches écrasés chez des adoptants, les 2026-10-26, 11-08 et 11-21 (QUA-283, CI du projet ; QUA-284, documents ; QUA-287, `doctor` muet) | Livraison |
| N10 | « CI verte » se dit seulement après l'avoir vue, sur le bon commit ; la suite attend une `main` verte | Des jobs sautés comptés comme réussis (audit, RSK-1) ; deux PR vertes peuvent casser `main` ensemble (QUA-251) | Livraison |
| N11 | Un contrôle est isolé et stable : il ne touche ni le dépôt ni la machine, et ne dépend pas de leur état | Un push depuis un worktree a abîmé le dépôt principal, le 2026-10-18 (QUA-056) ; des dizaines de milliers de dossiers temporaires oubliés (QUA-133) ; des pushs refusés par des tests de durée (QUA-150) | Tests |
| N12 | Le risque d'un changement se lit dans les fichiers touchés, jamais dans la déclaration de l'agent | Un projet croyait avoir une barrière qui n'était qu'un avertissement (QUA-154) ; à l'inverse, 72 élargissements de périmètre en trois semaines (QUA-311) | Développement, relecture |
| N13 | Toute attente a une fin, et l'IA s'arrête en l'expliquant | 15 boucles d'attente oubliées, le 2026-10-30 (QUA-219, commandes longues) ; des appels à GitHub sans délai (audit, RSK-5) | Toutes |
| N14 | Au moindre doute, rien n'est publié ; ce qui est publié est ce qui a été vérifié | Une release publiée sans son paquet, adresse d'installation en erreur plus d'une heure (QUA-350) | Livraison |
| N15 | La documentation ne cite que ce qui existe | Documents d'accueil en retard de quinze chantiers (QUA-040) ; commentaires citant une fiche supprimée (QUA-049) | Documentation |

La compatibilité entre outils d'IA entre dans N1 : un outil non essayé est « non prouvé ». Une leçon de méthode vaut pour les 15 : une
règle seulement écrite ne tient pas ; drwil l'a constaté pour ses consignes de documentation, de références et d'attente. Chaque contrat
a donc un contrôle, ou n'est pas un contrat.

## Ce qui n'est pas repris comme contrat

| Sort | Nombre | Ce que cela couvrait | Ce qui le remplace |
|---|---|---|---|
| Remplacé par GitHub | 50 | Fiches, état local, clôture, réouverture, détours, attestations | La PR porte le cadrage, la preuve et l'accord ; un défaut trouvé après coup est une nouvelle PR |
| Module, plus tard | 44 | GitLab, recette par une équipe séparée, autres outils d'IA, page `drwil serve`, release du projet en un geste | Rien au départ ; releases par GitHub |
| En réserve : rapidité | 38 | Reprise de verdicts, découpage et regroupement des tests | Le cache de la CI ; à rouvrir seulement si les 30 secondes ou la durée de CI sont dépassées |
| Reporté à l'étape 4 | 24 | Files de chantiers, lots, travail en parallèle, relecture par l'agent | Le full auto, conçu à partir de ces leçons |
| Abandonné | 19 | Mécanique propre au dépôt de drwil, contrats sur un simple texte, commandes de gestion d'un grand registre | Rien : 15 contrats se gèrent à la main |
| Consigne ou conception | 13 | Contexte de l'IA : lectures ciblées, sorties courtes, consignes brèves | Un `AGENTS.md` court ; des contrôles qui n'affichent que leurs échecs |
| Reporté à l'étape 5 | 10 | Mesure de la consommation, vue des règles prouvées | Le tableau de preuves |
| Reporté à l'étape 8 | 10 | Banc de mesure avec et sans le kit | Le verdict ; son protocole se fixe avant le pilote |
| Repris au cadrage | 7 | Accueil d'un projet neuf, choix des outils laissé à l'humain, intention distinguée d'une demande | La page de questions de l'étape 3 |
| Réglage d'outil | 3 | Taille des fichiers, format | La fiche de chaque technologie |

## Ce que drwil n'a pas résolu

- **Le workflow lui-même.** Une PR qui modifie la CI peut retirer le contrôle qui la juge ; drwil ne comptait que sur la relecture. Ici,
  tout changement sous `.github/` est à risque et attend un humain.
- **L'identité de l'agent.** L'IA agit souvent avec le compte GitHub du développeur : GitHub ne distingue pas leurs gestes, et rien
  n'empêche alors l'agent de fusionner à la place de l'humain. À résoudre à l'étape 3, sans quoi N4 est une promesse.
- **Le coût.** La gouvernance prenait environ la moitié du total sur la 0.11.4, selon `docs/depart.md`.

## À trancher

1. **Les 38 contrats de rapidité** : laissés en réserve (proposé), ou en reprendre une partie d'emblée ?
2. **Le périmètre annoncé** : un fichier inattendu est signalé dans la PR (proposé), ou bloque comme dans drwil ? Les fichiers à risque,
   eux, attendent toujours un humain.
3. **L'accord donné dans le chat, seul sur un projet** : accepté pour un changement ordinaire (proposé), avec une fusion faite par
   l'humain sur GitHub pour un changement à risque ?
