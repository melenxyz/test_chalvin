# Autodiagnostic de Chalvin

Questionnaire statique adapté du support Université Paris 8 / L3 Psychologie, d’après Chalvin, D. (1995), *L’affirmation de soi*, ESF. Auto-observation, pas un diagnostic. Les scores reproduisent la grille du document source.

## Confidentialité

Les réponses et réflexions restent dans le stockage local du navigateur ; elles ne sont pas envoyées au serveur et ne sont pas synchronisées. Le PDF et la sauvegarde JSON sont créés dans le navigateur. Les hébergeurs reçoivent les requêtes habituelles (notamment adresse IP et fichiers demandés), mais pas les réponses du questionnaire. Les fichiers PDF et JSON exportés contiennent des informations personnelles : les conserver avec soin.

Une politique CSP interdit les connexions réseau depuis le code de l’application (`connect-src 'none'`) et les envois de formulaires. Aucun outil d’analyse ni ressource tierce distante n’est chargé. Les ressources d’export PDF sont hébergées avec la page. Pour un transfert entre deux adresses différentes ou navigateurs, utiliser la sauvegarde JSON, puis l’importer dans l’autre page.

## Fonctionnement

Site statique : servir le dossier en HTTP(S), par exemple `python3 -m http.server 8000`. Aucun backend ni installation n’est nécessaire côté utilisateur. Safari/iOS ou un navigateur récent est recommandé ; les navigateurs intégrés peuvent bloquer les téléchargements ou l’ouverture des PDF.

Bibliothèques : jsPDF 4.2.1 (MIT) et police Lato (SIL OFL) ; licences dans `vendor/`.
