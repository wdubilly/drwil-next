# Annexe : le sort des 346 contrats de drwil

Relevé sur drwil le 2026-12-28 (version 0.11.4). Explications et cas à trancher : `docs/lecons-de-drwil.md`.

- **Sort** : `N1` à `N15` désigne le contrat condensé qui en garde la leçon ; les autres sorts sont expliqués dans la page principale.
- **Date** : première date citée dans le champ « Raison » du contrat, celle d'un constat, d'une mesure ou d'une décision. Vide : aucune
  date dans ce champ, ce qui ne veut pas dire qu'aucun incident n'existe.

| Contrat | Ce qu'il dit | Sort | Date |
|---|---|---|---|
| SEC-001 | Portée des droits | N8 |  |
| QUA-013 | Contrôle non exécuté n'est pas passé | N1 |  |
| SEC-006 | Pas de dépendance vulnérable connue | N8 |  |
| SEC-007 | Pas de secret dans le dépôt | N8 |  |
| QUA-011 | Doc jamais fausse | N15 |  |
| QUA-015 | Chantiers exploitables à froid | Remplacé par GitHub |  |
| QUA-016 | Rappel de cadrage | N12 |  |
| QUA-017 | Pas de travail direct sur la branche principale | N3 |  |
| QUA-018 | Périmètre explicite : dépôt drwil vs livrable gabarit | Abandonné |  |
| QUA-019 | Pas de contournement d'un contrôle | N2 |  |
| QUA-021 | Fiche prête avec critères d'acceptation | N5 |  |
| QUA-022 | Preuve d'un critère laissée au registre | N5 |  |
| QUA-023 | Régression ou évolution d'un contrat | N2 |  |
| QUA-024 | Premier contrat métier d'un dépôt neuf | N5 |  |
| QUA-025 | Version du moteur installé enregistrée | N9 |  |
| QUA-026 | doctor signale la version installée | N9 |  |
| QUA-027 | Mise à jour sûre d'une version à la suivante | N9 |  |
| QUA-028 | Un ID de contrat n'est défini qu'à un seul endroit | N5 |  |
| QUA-029 | Les tests cités par un contrat existent et portent son ID | N5 |  |
| QUA-030 | Un contrôle partagé qui échoue est signalé non attribuable | N5 |  |
| QUA-031 | verify montre où en sont les règles métier | Reporté : étape 5 |  |
| QUA-032 | Une attestation ne coûte que le jugement demandé | Remplacé par GitHub |  |
| QUA-033 | Un contrôle par règle dans ce dépôt | N5 |  |
| QUA-034 | Un critère non prouvé fait tomber le verdict de verify | N5 |  |
| QUA-035 | Un cadrage complet du premier coup, un élargissement sans friction | Remplacé par GitHub |  |
| QUA-036 | La clôture boucle les intentions | Remplacé par GitHub | 2026-10-16 |
| QUA-037 | Une file de chantiers décidée d'un geste | Reporté : étape 4 |  |
| QUA-038 | Un projet neuf commence par son cadrage global, sans couche inventée | Repris au cadrage |  |
| QUA-039 | Un identifiant cité à l'humain vient avec ce qu'il désigne | Consigne ou conception |  |
| QUA-040 | drwil entretient la carte, le README et le changelog | N15 | 2026-10-13 |
| QUA-041 | La documentation lue par un nouvel utilisateur dit vrai | N15 |  |
| QUA-042 | Consommation de tokens mesurée par chantier | Reporté : étape 5 |  |
| QUA-043 | Un projet sans CI sait comment en déclarer une | Repris au cadrage | 2026-10-17 |
| QUA-044 | Les hooks lisent la racine du projet, pas le dossier courant | N11 | 2026-10-16 |
| QUA-045 | Windows et macOS testés à la release, Ubuntu seul à chaque PR | En réserve : rapidité | 2026-11-07 |
| QUA-046 | Fichiers de CI en YAML valide avant le push | N1 |  |
| QUA-047 | Une date seule ne réécrit pas un document installé | N9 |  |
| QUA-048 | Une clôture en un geste, ses pièges signalés avant le commit | Remplacé par GitHub |  |
| QUA-049 | Le code cite le contrat qu'il sert, jamais une fiche de chantier | N15 | 2026-10-18 |
| QUA-050 | Un détour pour une correction intercalée, sans élargir le chantier | Remplacé par GitHub |  |
| QUA-051 | Une version candidate en pré-release, avec sa fiche de recette générée | Module, plus tard |  |
| QUA-052 | La fiche de recette dit quoi valider, puis ce que la non-régression a prouvé | Module, plus tard |  |
| QUA-053 | Le verdict de recette est un geste humain, enregistré sur la candidate | N4 | 2026-10-18 |
| QUA-054 | Seule une candidate approuvée est promue, avec le même tarball | N14 |  |
| QUA-055 | Les README pointent vers la dernière version validée, sans commit à chaque version | Module, plus tard |  |
| QUA-056 | Un push depuis un worktree ne touche jamais le dépôt principal | N11 | 2026-10-18 |
| QUA-057 | Le lanceur des contrôles retire les GIT_* de leur environnement | N11 |  |
| QUA-058 | Une branche dont la PR (GitHub) ou la MR (GitLab) est fusionnée est reconnue fusionnée, squash compris | Remplacé par GitHub | 2026-11-12 |
| QUA-059 | Sans l'outil de la forge joignable (gh ou glab), seule la fusion classique est reconnue, et le message le nomme | Remplacé par GitHub | 2026-10-19 |
| QUA-060 | Un outil n'est tenu que prouvé par le banc, jamais présumé | N1 | 2026-10-18 |
| QUA-061 | En SCOPING, une intention se cadre, une demande de réalisation se code | Repris au cadrage | 2026-10-18 |
| QUA-062 | Chaque en-tête de skill se lit en YAML strict | Module, plus tard |  |
| QUA-063 | La matrice de compatibilité dit ce qui est tenu, outil par outil, avec sa date d'essai | N1 |  |
| QUA-064 | Choisir Copilot installe aussi l'arbre `.claude` et les hooks natifs de Copilot | Module, plus tard | 2026-10-18 |
| QUA-065 | Les hooks de Copilot parlent son format, sans jamais bloquer | Module, plus tard |  |
| QUA-004 | Seuil de couverture de test | N6 |  |
| QUA-001 | Fichier de code plafonné | Réglage d'outil |  |
| QUA-066 | Choisir Gemini installe aussi les hooks partagés et ses réglages natifs | Module, plus tard | 2026-10-18 |
| QUA-067 | Les hooks de Gemini parlent son format : refus d'écriture et rappel d'état | Module, plus tard |  |
| QUA-068 | Le lancement d'un chantier sous Gemini est dit clairement dans la matrice | Module, plus tard |  |
| QUA-069 | Copilot CLI enchaîne deux chantiers d'un seul sondage, essai réel attesté | Module, plus tard |  |
| QUA-070 | `verify` dit s'il faut ajouter ou retirer `[humain]` sur un critère « not-durable » | Remplacé par GitHub | 2026-10-19 |
| QUA-071 | Une note s'ajoute à tout moment, d'une commande de terminal, sans changer d'activité | Remplacé par GitHub | 2026-10-19 |
| QUA-072 | Les hooks et skills de Claude Code ne changent pas, prouvé sans session réelle | Abandonné |  |
| QUA-073 | Hors de CLOSING, la clôture dit le chemin restant, et l'avertissement d'intention regarde toute la branche | Remplacé par GitHub | 2026-10-19 |
| QUA-074 | La clôture refuse toute incohérence de l'index, des fiches et du code, en un seul message | Remplacé par GitHub | 2026-10-21 |
| QUA-075 | Les règles de cohérence sont écrites une fois, lues par le commit et par la clôture | Remplacé par GitHub |  |
| QUA-076 | La clôture propose les corrections sans jugement, et ne les écrit qu'avec `--fix` | Remplacé par GitHub | 2026-10-21 |
| QUA-077 | Une intention nouvelle qui cite un chemin déjà cité par une autre est signalée | Remplacé par GitHub | 2026-10-19 |
| QUA-078 | La note de recette d'une version promue arrive dans le dépôt par une PR dédiée | Module, plus tard |  |
| QUA-079 | En solo, une version publiée sans candidate porte sa note « sans verdict » dans le corps de sa release | Module, plus tard |  |
| QUA-080 | Le tag et la release publiés ne dépendent jamais de la PR de la note | Module, plus tard |  |
| QUA-081 | Une attestation tombe quand un fichier qu'elle couvre change | Remplacé par GitHub |  |
| QUA-082 | Un contrat attestable sans couverture est signalé, ses attestations anciennes restent lisibles | Remplacé par GitHub |  |
| QUA-083 | `drwil attest` renouvelle volontairement une attestation encore valide | Remplacé par GitHub |  |
| QUA-084 | La clôture écrit la preuve versionnée du chantier, ou elle est refusée | Remplacé par GitHub |  |
| QUA-085 | Un critère dont la preuve a disparu fait échouer `verify`, en le nommant | N5 |  |
| QUA-086 | La fiche jugée est trouvée sans état local | N1 |  |
| QUA-087 | Les garanties câblent la couverture à 100 % de chaque couche dont la pile est dans la table | N6 |  |
| QUA-088 | Une garantie non tenue écrit une fiche bloquante, met `verify` en FAIL et passe seule au lancement | N1 |  |
| QUA-089 | Un test e2e des chemins critiques est exigé de tout projet | N7 |  |
| QUA-090 | Aucune dérogation aux garanties, seulement une exclusion déclarée et justifiée | N2 |  |
| QUA-091 | Un outil de couverture non lançable ne donne jamais un « passé » | N1 |  |
| QUA-092 | Sur un dossier vide, la garantie de couverture se prouve en vrai | N6 |  |
| QUA-093 | Un projet existant en dette garde un cliquet au niveau mesuré et 100 % sur le diff | N6 |  |
| QUA-094 | Un projet gouverné a un dépôt, une forge GitHub ou GitLab, une CI et une branche principale protégée | N3 |  |
| QUA-095 | La protection de branche impose CI verte, sans contournement administrateur, et une CI qui rejoue le hook | N3 |  |
| QUA-096 | Le README livré présente d'abord le produit de l'utilisateur | Repris au cadrage |  |
| QUA-097 | Une présentation restée en squelette écrit une fiche bloquante | Repris au cadrage |  |
| QUA-098 | La release exige l'examen du README, des fonctionnalités et de la carte avant le tag | Module, plus tard |  |
| QUA-099 | Toute PR (code ou documentation) part en fusion automatique, sans question | Reporté : étape 4 |  |
| QUA-100 | Le suivi de la CI d'une PR dit verte, fusionnée ou rouge, jamais « verte » sans l'avoir vu | N10 |  |
| QUA-101 | Le mini-banc se rejoue d'une commande et écrit un résultat JSON par passage | Reporté : étape 8 |  |
| QUA-102 | Le juge du mini-banc est indépendant de drwil | Reporté : étape 8 |  |
| QUA-103 | Un passage du mini-banc qui n'a pas pu tourner est « non mesuré » | Reporté : étape 8 |  |
| QUA-104 | Le mini-banc mesure à part le coût de la gouvernance | Reporté : étape 8 | 2026-10-09 |
| QUA-105 | Le workflow du mini-banc ne tourne qu'à la demande, sans secret dans les résultats | Reporté : étape 8 |  |
| QUA-106 | Le rapport du mini-banc rapporte tous les passages, min et max, sur un protocole daté avant la mesure | Reporté : étape 8 |  |
| QUA-107 | Le mini-banc conserve le déroulé de chaque passage, secrets masqués | Reporté : étape 8 |  |
| QUA-108 | La copie du mini-banc est préparée comme chez un utilisateur réel | Reporté : étape 8 |  |
| QUA-109 | Le job de passage du mini-banc installe gitleaks comme la CI principale | Reporté : étape 8 |  |
| QUA-110 | `init` rattache le code indexé avant le kit : le premier commit d'une fiche passe | N9 |  |
| QUA-111 | La barrière de périmètre juge un commit de fusion sur sa seule résolution | N12 | 2026-10-23 |
| QUA-112 | Chaque ligne de CODEOWNERS cite un chemin suivi par Git | N3 |  |
| QUA-113 | Sur une PR, la CI rejoue les contrôles avec les hooks de la branche principale | N2 |  |
| QUA-114 | La garde shell de Claude Code refuse le saut des hooks et l'écriture de core.hooksPath | N2 |  |
| QUA-115 | `bypass_actors` est vérifié avec le jeton de l'humain, « non vérifié » sinon | N3 |  |
| QUA-116 | Un chantier clos dont la PR révèle un défaut se rouvre sur sa branche, d'une commande | Remplacé par GitHub | 2026-10-21 |
| QUA-117 | Un correctif de réouverture qui change les règles du jeu attend le oui de l'humain | N2 |  |
| QUA-118 | La nouvelle clôture d'un chantier rouvert passe comme la première, sans rien doubler | Remplacé par GitHub |  |
| QUA-119 | Les contrôles du projet vont plus vite sans rien perdre de leur exigence | En réserve : rapidité |  |
| QUA-120 | La compilation du projet n'est faite qu'une fois par passage | En réserve : rapidité |  |
| QUA-121 | Le workflow ne rejoue pas deux fois un même commit de branche | N3 | 2026-11-27 |
| QUA-122 | Le job `checks` est nettement plus court, hooks modifiés comme hooks inchangés | En réserve : rapidité |  |
| QUA-123 | Chaque contrôle n'est joué qu'une fois par PR en CI, sans perte de garantie | En réserve : rapidité |  |
| QUA-124 | Un contrat ou une entrée du journal se lit seul, sans lire tout le fichier | Consigne ou conception | 2026-10-24 |
| QUA-125 | La liste de tous les contrats se lit en une lecture courte | Consigne ou conception |  |
| QUA-126 | `run-checks` n'affiche que ses échecs et un résumé, le détail complet dans un fichier | Consigne ou conception |  |
| QUA-127 | Le résumé de `run-checks` compte chaque avertissement et dit où lire le détail | Consigne ou conception |  |
| QUA-128 | Les doublons d'intention possibles se signalent une fois par chemin cité | Remplacé par GitHub |  |
| QUA-129 | Les contrôles longs tournent dans un sous-agent qui ne rend que le verdict et les échecs | Consigne ou conception |  |
| QUA-130 | Le sous-agent des contrôles recopie le verdict mot pour mot, sans attester ni écrire | Consigne ou conception |  |
| QUA-131 | Après une clôture, le chantier suivant se lance dans une nouvelle session | Consigne ou conception |  |
| QUA-132 | Avec Claude Code, le registre et le journal ne se lisent jamais en entier | Consigne ou conception |  |
| QUA-133 | Chaque passe des contrôles a sa racine temporaire, supprimée à la fin | N11 |  |
| QUA-134 | Un contrôle qui laisse des fichiers temporaires est nommé et compté comme avertissement | N11 |  |
| QUA-135 | Le banc refuse une base située dans le dépôt sans y créer de dossier | Reporté : étape 8 | 2026-10-25 |
| QUA-136 | Chaque contrôle exécuté consigne sa durée en millisecondes | En réserve : rapidité |  |
| QUA-137 | Un hook modifié non déclaré est signalé avant la clôture, qui le refuse | N2 |  |
| QUA-138 | Avec la fusion automatique, le retour en SCOPING attend la fusion de la PR | N10 |  |
| QUA-139 | `drwil verify` joue ses contrôles en parallèle quand le projet le permet | En réserve : rapidité |  |
| QUA-140 | `drwil verify` reprend le verdict de `run-checks` sur un arbre identique, sinon il rejoue | En réserve : rapidité | 2026-10-25 |
| QUA-141 | `run-checks` et `drwil verify` reprennent un verdict contrôle par contrôle, pour les itérations seulement | En réserve : rapidité |  |
| QUA-142 | Le sondage de lancement peut mener le chantier dans un nouveau worktree, sur la seule réponse de l'humain | Reporté : étape 4 |  |
| QUA-143 | Un agent ne prend jamais un worktree pour un dépôt distinct : le rappel d'état nomme le dépôt principal et les worktrees | Reporté : étape 4 |  |
| QUA-144 | La commande d'installation déclarée est lancée dans le nouveau worktree, son échec est dit sans rien défaire | Reporté : étape 4 |  |
| QUA-145 | Une fiche déjà active dans un autre worktree du même dépôt ne se relance pas | Reporté : étape 4 |  |
| QUA-146 | `close --check` signale une branche de chantier en retard sur la branche principale, sans refuser la clôture | Reporté : étape 4 |  |
| QUA-147 | Une file de chantiers peut se lancer en parallèle, un worktree par fiche, sur la seule réponse de l'humain | Reporté : étape 4 |  |
| QUA-148 | En file parallèle, chaque chantier se mène dans un sous-agent dont le dossier de travail est son worktree | Reporté : étape 4 |  |
| QUA-149 | En file parallèle, un chantier qui demande un humain n'interrompt pas les autres, et le bilan de file dit l'état de chacun | Reporté : étape 4 |  |
| QUA-150 | Les tests du dépôt qui mesurent une durée sont recensés, et chacun est rendu stable ou sa conservation justifiée | N11 |  |
| QUA-151 | Un push ne dépend pas de la charge de la machine : cinq passes consécutives sous charge ne refusent rien | N11 |  |
| QUA-152 | Le pre-push reprend un verdict « ok » dont les fichiers du contrôle n'ont pas changé, la CI rejoue tout | En réserve : rapidité | 2026-10-25 |
| QUA-153 | Le `AGENTS.md` livré est un aiguillage de 100 lignes au plus, dont chaque règle a son détail dans `docs/ia-first.md` | Consigne ou conception |  |
| QUA-154 | Une installation neuve écrit la barrière de périmètre en bloquant, un projet déjà installé garde son réglage, même absent | N12 | 2026-10-22 |
| QUA-155 | `drwil doctor` dit le niveau de protection du projet, chacun prouvé par une vérification, jamais par une déclaration | N3 | 2026-10-22 |
| QUA-156 | Sous garanties obligatoires, une barrière de périmètre non bloquante fait échouer `drwil verify`, avec la commande qui la durcit | N12 | 2026-10-23 |
| QUA-157 | La taille de chaque fichier que le kit installe est surveillée, sans geste du projet : elle bloque sur le gabarit de ce dépôt, elle avertit chez un projet adopté | Consigne ou conception |  |
| QUA-158 | Le rappel de cadrage avertit, dès la rédaction d'une fiche, qu'un fichier de code de son scope est proche du plafond de taille | N12 |  |
| QUA-159 | `drwil verify --failed` rejoue les seuls contrats qui n'étaient pas PASS ou ATTESTED à la dernière preuve, pour un verdict partiel qui ne vaut jamais clôture | En réserve : rapidité |  |
| QUA-160 | Le sondage de lancement propose les fiches dans l'ordre de réalisation de l'index, une fiche pas prête gardant sa place | Reporté : étape 4 |  |
| QUA-161 | La fusion automatique d'une PR s'enchaîne dans l'ordre par un outil : état calculé, mise à jour si BEHIND, programmation, vérification | N10 | 2026-10-28 |
| QUA-162 | L'outil de fusion automatique ne programme jamais sur un état inconnu ou pas à jour, ni la PR d'une autre branche, et ne dit jamais la fusion programmée sans l'avoir vue | N10 |  |
| QUA-163 | L'outil de fusion automatique s'exécute sans autorisation : la PR de la branche courante est programmée par défaut | N4 |  |
| QUA-164 | La consigne de l'état, donnée sans condition, et le skill de lancement appellent l'outil de fusion automatique, le suivi et le retour en SCOPING restent | Reporté : étape 4 |  |
| QUA-165 | Sous Copilot CLI, le sondage de lancement propose et lit un choix multiple de fiches, comme sous Claude Code | Module, plus tard |  |
| QUA-166 | Les lots d'une fiche se lisent dans sa section « Increments » et `state.mjs lot` dit le lot courant, ceux qui sont faits et ceux qui restent | Reporté : étape 4 |  |
| QUA-167 | `state.mjs lot next` ne passe au lot suivant que si le lot courant est commité, et jamais au-delà du dernier | Reporté : étape 4 |  |
| QUA-168 | Le rappel d'état d'un chantier à lots nomme le lot courant et dit de ne traiter que lui | Reporté : étape 4 |  |
| QUA-169 | Un lot [humain] est sauté par l'enchaînement, nommé comme restant à faire et rappelé à la clôture | Reporté : étape 4 |  |
| QUA-170 | La clôture d'une fiche à lots reste unique : refusée tant qu'un lot [IA] n'est pas fait, inchangée pour une fiche à un seul lot | Reporté : étape 4 |  |
| QUA-171 | Le mode d'emploi du lancement dit qu'un sous-agent neuf traite chaque lot, la passation se faisant par les commits et la section « Reprise » | Reporté : étape 4 |  |
| QUA-172 | Le registre des contrats s'écrit en SCOPING comme une fiche, et reste soumis au cadrage en BUILD | Remplacé par GitHub |  |
| QUA-173 | Le code déjà livré sur la branche principale reste couvert par défaut après la clôture d'une fiche | Remplacé par GitHub |  |
| QUA-174 | Les critères d'acceptation acceptés au lancement sont figés : un critère modifié ensuite refuse la clôture | N4 |  |
| QUA-175 | Aucun agent ne peut écrire l'acceptation des critères | N4 |  |
| QUA-176 | Lire l'état en CLOSING dont la PR du chantier est fusionnée ramène en SCOPING | Remplacé par GitHub |  |
| QUA-177 | `next` ne lance la tête de file qu'une fois la PR du chantier précédent fusionnée | N10 |  |
| QUA-178 | Une file décidée au lancement enchaîne le chantier suivant à la fusion constatée | Reporté : étape 4 |  |
| QUA-179 | Lancer en « This folder » crée `workstream/<fiche>` depuis la branche principale à jour | Remplacé par GitHub |  |
| QUA-180 | Sous Copilot CLI, le sondage de lancement pose le champ des fiches en choix unique | Module, plus tard |  |
| QUA-181 | Une réouverture échouée après l'annulation de la fusion automatique dit que l'humain la reprogramme | Remplacé par GitHub |  |
| QUA-182 | Le cycle complet d'un chantier rouvert se joue aussi sous Windows | Abandonné |  |
| QUA-183 | L'empreinte d'une attestation porte sur l'effet des contrôles, pas sur leur forme d'exécution | Remplacé par GitHub | 2026-10-24 |
| QUA-184 | Une attestation tombe quand l'effet d'un contrôle cité change | Remplacé par GitHub |  |
| QUA-185 | Chaque contrat attesté déclare ce qu'il couvre, ou `aucun` avec sa raison | Remplacé par GitHub |  |
| QUA-186 | Les attestations tombées par le passage à la version 4 sont réattestées en une séance | Remplacé par GitHub |  |
| QUA-187 | En fin de cadrage, le skill met la PR de cadrage en fusion automatique par l'outil, sans sondage | Remplacé par GitHub |  |
| QUA-188 | Les autorisations de fusion héritées (`auto_merge`, `queue_merge`, `scoping_merge`) ne sont plus écrites et restent lisibles, sans effet | Remplacé par GitHub |  |
| QUA-189 | « Manual merge » et « Continue scoping » ne programment rien ; « Continue scoping » garde la branche et la PR | Remplacé par GitHub |  |
| QUA-190 | `docs/ia-first.md` est un sommaire court : chaque section est un fichier de `docs/ia-first/` qui se lit seul, et chaque renvoi y mène | Consigne ou conception |  |
| QUA-191 | Les lignes ajoutées ou modifiées d'une branche, et les branches qu'elles ouvrent, sont couvertes à 100 % d'après le rapport lcov du projet | N6 |  |
| QUA-192 | Une exclusion du contrôle de couverture du diff n'est admise que déclarée avec sa justification | N2 |  |
| QUA-193 | Sans rapport lcov, le contrôle de couverture du diff est non exécuté, jamais passé | N1 |  |
| QUA-194 | Ce dépôt applique le contrôle à ses propres branches, en plus du cliquet de seuils | Abandonné |  |
| QUA-195 | Le catalogue définit l'e2e une seule fois, par forme de projet | N7 |  |
| QUA-196 | La recette d'adoption renvoie à la définition de l'e2e sans la recopier | Abandonné |  |
| QUA-197 | La doc des preuves distingue l'identité, l'approbation et la preuve d'exécution de l'attestation | Remplacé par GitHub |  |
| QUA-198 | Le tableau de bord montre la tendance de la durée de la CI et du cache lu par requête, avec un seuil d'alerte non bloquant | Reporté : étape 5 |  |
| QUA-199 | Le réglage `release.mode` vaut `solo` ou `team`, `solo` par défaut, et une mise à jour le conserve | Module, plus tard |  |
| QUA-200 | En `solo`, la release sans `--candidate` publie directement, sans candidate ni verdict | Module, plus tard |  |
| QUA-201 | En `team`, la création directe d'une release est refusée et renvoie à `--candidate` | Module, plus tard |  |
| QUA-202 | `--protect` autorise aussi l'auto-merge du dépôt GitHub, et `doctor` dit s'il l'est | N3 |  |
| QUA-203 | `init` demande les outils IA à l'humain et ne les choisit jamais à sa place | Repris au cadrage |  |
| QUA-204 | Le gabarit Claude Code autorise sans demande les lectures courantes et garde la demande sur push, merge et rebase | Repris au cadrage |  |
| QUA-205 | Le sondage de lancement porte toujours la question drwil-worktree | Reporté : étape 4 |  |
| QUA-206 | `init` commite le kit qu'il installe, sur sa branche d'installation, jamais sur la branche principale | N9 |  |
| QUA-207 | La recette d'adoption et `INSTALL.md` disent le commit initial de `init` et pourquoi une autorisation n'est pas demandée | Abandonné |  |
| QUA-208 | Un contrôle réservé par `runAt` n'est pas joué au commit ni au push, et le dit | En réserve : rapidité |  |
| QUA-209 | `drwil verify` et la CI jouent un contrôle réservé, son échec bloque ; un `runAt` mal formé est refusé | N1 |  |
| QUA-210 | Un contrôle sans `runAt` se comporte exactement comme avant | En réserve : rapidité |  |
| QUA-211 | La page des contrôles décrit `runAt` ; l'empreinte propre et l'attestation restent justes pour un contrôle réservé | Abandonné |  |
| QUA-212 | Les tests du dépôt ne dépendent pas des variables `DRWIL_PUSH_*` du pre-push | N11 |  |
| QUA-213 | Un commit qui change le bloc scope de la fiche active avertit, avec les chemins | Remplacé par GitHub | 2026-10-30 |
| QUA-214 | Le compte rendu de fin de tâche cite les chemins ajoutés au bloc scope, et la raison | Remplacé par GitHub | 2026-10-30 |
| QUA-215 | Un hook d'assistant lancé sans `node` dans le PATH dit que `node` est introuvable et quoi faire | N11 | 2026-11-02 |
| QUA-216 | Sans `node`, les gardes de Claude Code refusent toujours et les hooks de Copilot sortent sans erreur ; avec `node`, le repli ne change rien | N1 |  |
| QUA-217 | Les tests du moteur passent quand `node` n'est que dans un dossier propre au shell | N11 | 2026-11-02 |
| QUA-218 | `INSTALL.md` décrit le prérequis `node` dans le PATH de l'assistant et le piège fnm | Abandonné |  |
| QUA-219 | Un script du kit lance une commande longue en tâche de fond et en écrit le verdict dans un fichier | N13 | 2026-10-30 |
| QUA-220 | L'attente est bornée : elle rend le verdict ou dit « toujours en cours », sans jamais boucler indéfiniment | N13 |  |
| QUA-221 | La consigne du sous-agent de contrôles impose le script et `run_in_background`, et interdit la boucle `pgrep` | Abandonné |  |
| QUA-222 | Tout mécanisme ou consigne du kit atteint chaque outil choisi, ou son écart est déclaré dans la matrice | Module, plus tard |  |
| QUA-223 | La consigne d'attente bornée des commandes longues est lue au démarrage sous tout outil | Abandonné |  |
| QUA-224 | Sans code, couverture et e2e sont pas encore applicables, jamais réputés prouvés | N6 |  |
| QUA-225 | Le premier fichier source réactive immédiatement les garanties de sa couche | N6 |  |
| QUA-226 | Le code créé après la première installation ne devient pas une dette héritée | N6 |  |
| QUA-227 | Déclarer une garantie ne la prouve pas, guarantees et verify partagent le même juge | N1 |  |
| QUA-228 | La clôture complète automatiquement le renvoi de preuve et l'index | Remplacé par GitHub |  |
| QUA-229 | La référence à la preuve future du seul chantier actif n'est pas une référence morte | Remplacé par GitHub |  |
| QUA-230 | Les renvois hors périmètre sont signalés avant la clôture | Remplacé par GitHub |  |
| QUA-231 | Un rapport public de défaut du kit est imprimable sans rejouer les contrôles | Module, plus tard |  |
| QUA-232 | Le rapport de défaut n'exporte aucune donnée du projet | Module, plus tard |  |
| QUA-233 | Le rapport est strictement local et en lecture seule | Module, plus tard |  |
| QUA-234 | Un humain juge la lisibilité et la reproductibilité du rapport de défaut | Module, plus tard |  |
| QUA-235 | Le hook d'attestation ne confirme que la réponse humaine à un sondage préparé | N4 |  |
| QUA-236 | Le sondage d'attestation ne demande que le jugement utile | Remplacé par GitHub |  |
| QUA-240 | `drwil contracts adopt` déplace un contrat du catalogue vers le registre | Abandonné |  |
| QUA-241 | `drwil contracts adopt` refuse sans rien écrire | Abandonné |  |
| QUA-242 | `drwil contracts add` écrit le squelette d'un contrat propre au projet | Abandonné |  |
| QUA-243 | `drwil contracts add` refuse sans rien écrire | Abandonné |  |
| QUA-237 | `drwil init` sur un projet équipé commite la mise à jour sur sa branche dédiée, ou refuse avant d'écrire | N9 | 2026-11-04 |
| QUA-238 | La barrière de périmètre reconnaît la mise à jour du kit par son manifeste, jamais une édition à la main | N9 |  |
| QUA-244 | La mise à jour du kit garde au manifeste l'empreinte des fichiers qu'elle complète | N9 | 2026-11-05 |
| QUA-239 | `init` dit, à la fin d'une mise à jour, ce qu'il a fait, ce qui reste à décider et la commande suivante | N9 |  |
| QUA-245 | Sur un clone neuf placé sur la branche d'un chantier, `state.mjs resume` remet l'état en BUILD ou en CLOSING d'après l'historique Git | Reporté : étape 4 | 2026-11-05 |
| QUA-246 | Chaque commit d'une fiche à lots porte `Drwil-Lot: N`, et `resume` reprend le dernier lot lu dans l'historique | Reporté : étape 4 |  |
| QUA-247 | `resume` refuse sans rien écrire quand l'historique ne prouve rien, et ne reconstruit jamais une décision humaine | N4 |  |
| QUA-248 | Chaque sous-commande de `node .githooks/state.mjs` rend la main dans un vrai processus | N11 |  |
| QUA-249 | Aucun hook du kit importé par un autre module ne fait d'await de premier niveau | N11 |  |
| QUA-250 | Sur une PR, la CI reprend le verdict de la dernière CI de la branche principale pour chaque contrôle inchangé | En réserve : rapidité |  |
| QUA-251 | Une file ne lance le chantier suivant que sur la preuve d'une CI verte de la branche principale sur sa dernière fusion | N10 | 2026-11-06 |
| QUA-252 | La protection de la branche principale n'exige plus qu'une PR soit à jour avec elle | En réserve : rapidité |  |
| QUA-253 | Le sondage des limites hors cadre est la seule décision de l'humain, lue par le hook et enregistrée dans l'état pour chaque limite | Remplacé par GitHub | 2026-11-05 |
| QUA-260 | Un contrôle confié à la CI fait rendre à `drwil verify` `GOVERNANCE: PASS (CI pending)`, jamais un `PASS` sans réserve | N1 |  |
| QUA-261 | L'option `--with-ci-checks` joue en local les contrôles confiés à la CI, et la sortie le dit | En réserve : rapidité |  |
| QUA-262 | La clôture n'est acquise qu'une fois la CI de la PR ou MR verte sur les contrôles confiés à la CI | N10 |  |
| QUA-263 | La CI livrée ne joue pas deux fois le push d'une branche dont la PR ou MR est ouverte, et joue les contrôles confiés à la CI | N3 | 2026-11-27 |
| QUA-264 | La clôture refuse une fiche d'intention née sur la branche sans la réponse « Noter en intention » de l'humain | Remplacé par GitHub | 2026-11-05 |
| QUA-265 | La fusion automatique se redonne en cours de chantier par un sondage `drwil-merge` dont la réponse humaine est lue par le hook | N4 | 2026-11-07 |
| QUA-266 | Sous Copilot CLI, Gemini CLI, Codex et le client ACP de Cursor, le sondage `drwil-limite` est lu par le hook, avec les mêmes refus | Module, plus tard | 2026-11-07 |
| QUA-267 | Une attestation humaine attendue se propose d'abord par le sondage dans le chat, le terminal en repli | Remplacé par GitHub | 2026-11-06 |
| QUA-268 | Avec des OS exigés, la release et la promotion attendent leur CI verte sur le commit visé | N14 | 2026-11-07 |
| QUA-269 | Les trois CI retentent le téléchargement de gitleaks et cachent son archive vérifiée | N8 | 2026-11-08 |
| QUA-270 | Un projet installé depuis le paquet reçoit les mécanismes de la CI rapide | En réserve : rapidité |  |
| QUA-271 | Aucune réponse de l'API de `drwil serve` ne porte de donnée nominative ni de secret | Module, plus tard |  |
| QUA-272 | `drwil serve --detach` est idempotent, un serveur par projet ou worktree | Module, plus tard |  |
| QUA-273 | Les vues CI, PR et MR de `drwil serve` fonctionnent à parité sur GitHub et GitLab, la forge étant détectée | Module, plus tard |  |
| QUA-274 | Le journal d'événements de `drwil serve` est propre à chaque projet et vit hors du dépôt | Module, plus tard |  |
| QUA-275 | Une vue de `drwil serve` sans source est vide, sans erreur, et dit ce qui manque | Module, plus tard |  |
| QUA-276 | La page de `drwil serve` s'utilise à 360 px de large, sans défilement horizontal, en français et en anglais | Module, plus tard |  |
| QUA-277 | À l'ouverture d'une session choisie, `drwil serve` démarre et le lien atteint l'humain sans entrer dans le contexte du modèle | Module, plus tard |  |
| QUA-278 | Sans Tailscale, `drwil serve` marche en local et dit comment ouvrir l'accès au téléphone ; avec lui, le lien donné est celui du réseau privé | Module, plus tard |  |
| QUA-279 | Le démarrage automatique de `drwil serve` est proposé à l'installation, n'est jamais actif sans réponse de l'humain et n'écoute que sur `127.0.0.1` | Module, plus tard |  |
| QUA-280 | `drwil serve` sert le dépôt courant en lecture seule, sur `127.0.0.1` par défaut, sans écrire aucun fichier suivi ni ajouter de dépendance d'exécution | Module, plus tard |  |
| QUA-281 | Hors de `127.0.0.1`, `drwil serve` refuse de démarrer sans jeton et refuse toute requête sans jeton valide ; le jeton n'apparaît dans aucune sortie | Module, plus tard |  |
| QUA-282 | `drwil init` refuse, avant d'écrire, une version plus ancienne que celle de `.drwil/install.json` ou différente de la version visée, et la montée ne laisse aucun `.bak` | N9 | 2026-11-08 |
| QUA-283 | Le fichier de CI livré a des zones du projet que `drwil init` ne réécrit jamais et où il replace ce qui n'est pas du kit ; une clé en conflit laisse le fichier tel quel | N9 | 2026-11-08 |
| QUA-284 | `AGENTS.md`, les recettes, l'index des intentions et le catalogue des contrats modifiés par le projet ne sont jamais réécrits par `drwil init` | N9 | 2026-11-08 |
| QUA-285 | `drwil init` garde les clés du projet de `.drwil/ia-first.json`, remet à jour celles du kit, donne une valeur sûre à une clé nouvelle et ne touche pas `.drwil/state.json` | N9 |  |
| QUA-286 | `drwil resolve-drift` n'existe plus : `drwil init` montre le diff de chaque fichier du kit modifié à la main et ne le remplace que sur un oui, sans `.bak` | N9 | 2026-11-08 |
| QUA-287 | `drwil doctor` signale après coup ce qu'une montée a supprimé ou laissé | N9 | 2026-10-26 |
| QUA-288 | Un contrôle déclaré `shards: N` est joué par N jobs parallèles de la CI, et l'agrégation n'écrit « ok » que si les N tranches du même commit le sont | En réserve : rapidité |  |
| QUA-289 | Un contrôle découpé juge les mêmes fichiers et la même commande que non découpé ; en local, une seule passe sans tranche | N2 |  |
| QUA-290 | Une PR ne reprend le verdict d'un contrôle lent du push précédent que sur une empreinte identique, liée au commit et à la configuration, et rejoue au moindre doute | En réserve : rapidité |  |
| QUA-291 | Le verdict d'une PR ne s'écrit que depuis le job de cette PR, ne se lit que par la même PR du même dépôt, et son intégrité est vérifiée avant reprise | N2 |  |
| QUA-292 | Un contrôle dont les tests lisent des documents n'est rejoué que par un fichier qu'ils lisent, jamais servi repris après le changement d'un fichier lu | En réserve : rapidité |  |
| QUA-293 | Le contrôle des miroirs ne rejoue que son propre test et n'est rejoué que par un fichier qu'il compare ou lance, un écart de miroir étant toujours détecté | Abandonné |  |
| QUA-294 | Chaque script cité par la commande d'un contrôle repris sur ses `paths` est sous ces `paths`, sans traçage des lectures | En réserve : rapidité |  |
| QUA-295 | Les tests des contrôles eux-mêmes (`checks-self-test`) sont repris tant que les fichiers qu'ils lisent n'ont pas changé, et rejoués dès qu'un seul change | En réserve : rapidité |  |
| QUA-296 | Un push sauté de la branche principale sauvegarde quand même le cache de verdicts, à partir de ceux de la PR qui a prouvé son arbre | En réserve : rapidité | 2026-11-08 |
| QUA-297 | Sur une PR, la CI dit au journal le commit du cache de verdicts restauré et son retard sur la base, ou son absence, sans bloquer | En réserve : rapidité |  |
| QUA-298 | Un contrat retiré reste au registre, sans preuve, et n'est jamais compté PASS | Abandonné | 2026-11-13 |
| QUA-299 | L'inventaire des attestations désigne les `**Couvre**` trop larges, sans rien écrire | Remplacé par GitHub |  |
| QUA-300 | La reprise d'un détour résout seule un conflit du journal fait de deux ajouts en fin de fichier, et refuse tout autre conflit | Remplacé par GitHub | 2026-11-13 |
| QUA-301 | Une couche Node en dette joue ses tests une seule fois pour le seuil et la couverture du diff | En réserve : rapidité | 2026-11-11 |
| QUA-302 | Les deux contrôles de couverture de série d'une couche Node, en dette ou à 100 %, sont fusionnés en un seul run, un contrôle personnalisé jamais réécrit | En réserve : rapidité | 2026-11-11 |
| QUA-303 | `drwil doctor` signale une couche Node qui joue encore ses tests deux fois pour la couverture, et `--fix` la fusionne quand c'est sûr | En réserve : rapidité | 2026-11-11 |
| QUA-304 | `drwil serve` montre la consommation de chaque chantier répartie par outil | Reporté : étape 5 |  |
| QUA-305 | L'état de gouvernance garde l'horodatage de chaque transition du chantier en cours | Reporté : étape 5 | 2026-11-13 |
| QUA-306 | Les requêtes d'un chantier se répartissent par l'activité de l'état à leur instant | Reporté : étape 5 | 2026-11-13 |
| QUA-307 | La ligne consignée d'un chantier porte sa répartition par activité, sans changer ses champs existants | Reporté : étape 5 | 2026-11-13 |
| QUA-308 | `drwil serve` montre la consommation de chaque chantier répartie par activité | Reporté : étape 5 | 2026-11-15 |
| QUA-309 | Sous Copilot CLI, la consommation se répartit de même ; un appel sans horodatage est non attribué | Reporté : étape 5 | 2026-11-13 |
| QUA-310 | Le relevé compte les chantiers répartis vers le bilan des 10, puis donne la part moyenne de chaque activité | Reporté : étape 5 | 2026-11-13 |
| QUA-311 | Un fichier dérivé du périmètre de la fiche est admis d'office, dans quatre cas fermés | N12 | 2026-11-12 |
| QUA-312 | Un fichier de règles n'est jamais admis d'office | N2 | 2026-11-13 |
| QUA-313 | Chaque admission d'office est dite au commit qui l'utilise, et comptée à la clôture | N12 | 2026-11-13 |
| QUA-314 | Les retouches de cadrage d'une conversation vont sur une seule branche et une seule PR, fusionnée au besoin | Remplacé par GitHub | 2026-11-14 |
| QUA-315 | La découpe des tests du kit ne perd ni ne change aucun test | Abandonné |  |
| QUA-316 | Un contrôle de contrat livré lance son lanceur de tests une fois par passe, pas une fois par contrat | En réserve : rapidité |  |
| QUA-317 | Un contrôle de contrat livré qui n'a rien prouvé échoue, et se rejoue hors passe | N1 |  |
| QUA-318 | `drwil doctor` signale les contrôles de contrats non groupés et les contrôles confiés à la CI sans `paths`, et `--fix` corrige la forme sûre | En réserve : rapidité |  |
| QUA-319 | Les CI GitHub et GitLab livrées sont iso : chaque optimisation de l'une a son équivalent dans l'autre, ou un écart déclaré avec sa raison | Module, plus tard |  |
| QUA-320 | Pour un outil e2e de la table du kit, `drwil guarantees` déclare lui-même le contrôle `e2e`, découpé en tranches `"auto"`, setup compris | En réserve : rapidité |  |
| QUA-321 | Avec `shards: "auto"`, le plan de chaque CI compte les tests et fixe le nombre de tranches ; un comptage impossible fait échouer le plan | En réserve : rapidité | 2026-11-20 |
| QUA-322 | `drwil guarantees` ne réécrit jamais un contrôle `e2e` déjà déclaré, et un outil e2e hors de la table n'est jamais découpé de force | En réserve : rapidité | 2026-11-20 |
| QUA-323 | `drwil doctor` signale un contrôle e2e d'un outil de la table non découpé `"auto"`, `--fix` le découpe, et la mise à jour du kit y invite sans rien écrire | En réserve : rapidité | 2026-11-20 |
| QUA-324 | Un projet neuf et un projet adopté reçoivent la même déclaration du contrôle e2e, tirée d'une seule table | En réserve : rapidité |  |
| QUA-325 | Un commit ou un push du kit par `drwil init`, expliqué par son manifeste, ne rejoue pas les contrôles du projet à `paths` | En réserve : rapidité | 2026-11-21 |
| QUA-326 | `drwil init` s'installe et se met à jour sur un vrai dépôt existant sans commit refusé ni CI du projet perdue | N9 | 2026-11-21 |
| QUA-327 | Pendant un lot, la conduite livrée ne lance que le commit puis, après un échec, le contrôle en échec ou `verify --failed` ; la passe complète reste avant VERIFY et à la clôture | Consigne ou conception | 2026-11-22 |
| QUA-328 | Avec un formateur déclaré, un fichier indexé non formaté refuse le commit, sans rien modifier, avec la commande qui le formate et les fichiers en cause | Réglage d'outil | 2026-11-22 |
| QUA-329 | Sans clé `format`, le commit est inchangé ; l'adoption la propose, une mise à jour ne l'active jamais | Réglage d'outil | 2026-11-22 |
| QUA-330 | Le modèle de fiche et le skill de lancement livrés recommandent une recette réelle dès le premier lot ; dans le dépôt, un rappel non bloquant le dit | N9 | 2026-11-22 |
| QUA-331 | Dans le dépôt, un outil installe le tarball de la branche en mise à jour sur des copies d'adoptants réels, sans jamais toucher leurs dépôts d'origine | N9 | 2026-11-22 |
| QUA-332 | Une mise à jour réelle par le tarball du chantier passe sans blocage et annonce la première passe complète, puis un commit du projet reprend les verdicts non concernés | En réserve : rapidité |  |
| QUA-334 | L'adoption propose `parallel` sur un projet à plusieurs contrôles, `drwil doctor` le signale absent, une mise à jour ne l'active jamais | En réserve : rapidité | 2026-11-23 |
| QUA-333 | La page livrée des contrôles décrit les clés `format`, `readsChecks` et `parallel` | Abandonné | 2026-11-23 |
| QUA-337 | La garde shell de Claude Code refuse une boucle `while` ou `until` qui attend sur `pgrep` et renvoie à `wait-command` | N13 | 2026-10-30 |
| QUA-338 | L'outil du dépôt `resserrer-paths` ne retire jamais d'un contrôle de tests un fichier que ses tests lisent | En réserve : rapidité |  |
| QUA-339 | Sur un vrai dépôt GitHub protégé, une PR au contrôle en échec reste non fusionnable avant, pendant et après sa CI | N3 | 2026-11-27 |
| QUA-340 | Le module de release est installé par défaut, sans rien publier ni écraser une version du projet | Module, plus tard | 2026-11-28 |
| QUA-341 | Au moindre doute, le geste de release ne publie rien et dit la cause | N14 |  |
| QUA-342 | Une publication incomplète n'est jamais annoncée comme réussie | N14 |  |
| QUA-343 | La barrière de périmètre admet le commit de version d'une release, jugé sur son contenu | Module, plus tard |  |
| QUA-344 | Le geste de release ne publie rien sans l'accord de l'humain, que l'agent ne peut ni donner ni remplacer | N4 |  |
| QUA-345 | L'accord de release est enregistré par l'outil, lu par une session qui reprend, et effacé après la publication ou l'échec | Module, plus tard |  |
| QUA-346 | Une seule réponse au lancement de `/drwil-release` mène à la release | Module, plus tard |  |
| QUA-347 | Le geste de release aboutit sur GitHub et sur GitLab, tag et release compris | Module, plus tard | 2026-11-28 |
| QUA-348 | Une release en un geste a réussi en réel sur GitHub et sur GitLab | Module, plus tard |  |
| QUA-349 | Le trailer `Drwil-Brief` d'un commit est relu par git quelle que soit sa version, message sans saut de ligne final compris | Abandonné |  |
| QUA-350 | Une release publiée sans paquet reçoit celui que la CI construit sur le commit de son tag | N14 |  |
| QUA-351 | Une release qui porte déjà son paquet n'est jamais modifiée | N14 |  |
| QUA-352 | Un tag dont la version n'est pas celle du paquet ne reçoit rien | N14 |  |
| QUA-353 | Rien n'est joint tant que la CI du tag n'est pas verte sur les trois systèmes | N14 | 2026-12-25 |
| QUA-354 | Le paquet d'une release déjà publiée se rattrape à la main, pour un tag donné | Module, plus tard |  |
| QUA-355 | Seul le job qui joint le paquet peut écrire sur les releases | N14 | 2026-12-25 |
| QUA-357 | En session cloud, une fusion programmée par `merge-auto` a abouti, vue par `pr-watch` | Reporté : étape 4 |  |
| QUA-358 | Chaque question du sondage des limites porte sa catégorie et le fait qui la fonde, sinon elle est refusée avant affichage | Remplacé par GitHub | 2026-11-12 |
| QUA-359 | La catégorie d'une limite est gardée dans l'état avec la réponse de l'humain et listée par le contexte | Remplacé par GitHub | 2026-11-13 |
| QUA-360 | La clôture compte au journal les chemins ajoutés au périmètre depuis le lancement, et dit chaque limite avec sa catégorie et la réponse | Remplacé par GitHub | 2026-10-22 |
| QUA-361 | La relecture avant la clôture oblige l'agent à corriger puis à relire, sans jamais bloquer | Reporté : étape 4 | 2026-12-27 |
| QUA-362 | `drwil uninstall` garde et nomme le fichier de CI qui porte des jobs ou des étapes du projet | N9 | 2026-12-27 |
| QUA-363 | Avant d'écrire un test de bout en bout, l'agent cherche celui qu'il pourrait compléter | N7 | 2026-12-28 |
