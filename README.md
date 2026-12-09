# MOTIF

**Version 0.9.9.** Lecture au début après déplacement, repères du dernier découpage, marqueurs personnalisables, grille rythmique et récupération des sauvegardes locales.

MOTIF est un atelier pour les enseignants d’éducation musicale et de chant choral. Il transforme une partition, une fiche ou une image en document interactif. Les élèves cliquent sur des zones pour écouter les extraits associés dans leur navigateur.

[Ouvrir l’atelier en ligne](https://cianreid29-collab.github.io/motif/) · [Dépôt sur la Forge](https://forge.apps.education.fr/reidcian/motif)

[Télécharger MOTIF pour Mac](https://raw.githubusercontent.com/cianreid29-collab/motif/refs/heads/prototype/macos/APPLICATION/MOTIF-pour-Mac.zip) · [Télécharger MOTIF pour Windows](https://raw.githubusercontent.com/cianreid29-collab/motif/refs/heads/prototype/eleve/APPLICATION/MOTIF-pour-Windows.zip)

## Lire et annoter sur tablette ou téléphone

Ouvrir la fiche élève HTML dans Safari sur iPhone ou iPad, ou dans Chrome sur Android. Dans la fiche, pincer avec deux doigts pour zoomer et glisser avec deux doigts pour se déplacer. Les boutons de zoom restent accessibles.

Dans **Annoter**, activer **Stylet seul** pour écrire au stylet tout en faisant défiler au doigt. Désactiver cette option pour annoter au doigt. Dans une zone de texte, la touche micro du clavier peut servir à dicter une réponse si la dictée système est disponible sur l’appareil.

Exporter de nouveau les fiches HTML existantes pour y inclure ces commandes, car chaque fiche embarque son lecteur.

## Utiliser l’atelier sur tablette ou téléphone

Utiliser la barre **Sources et extraits**, **Multipiste** et **Document** pour passer d’une section à l’autre. Sur tablette, le bouton crayon à côté du **i** active le mode **Stylet seul**. Sur le document et la forme d’onde, le pincement change le zoom et un glisser à deux doigts déplace la vue. En plein écran, maintiens un doigt immobile sur l’onde un court instant, puis trace la nouvelle plage horizontalement avec l’autre doigt. Relâche le doigt qui trace pour valider la plage.

Pour ajouter MOTIF à l’écran d’accueil, ouvrir l’atelier **hébergé en HTTPS** dans Safari puis choisir **Partager → Sur l’écran d’accueil**. Activer **Ouvrir comme app** si Safari le propose. Le ZIP GitHub contient les fichiers de l’atelier à héberger.

## Créer une première fiche

1. Importer un PDF ou une image, puis ajouter les pistes audio.
2. Placer une zone sur la page, lui associer un extrait et vérifier l’écoute.
3. Enregistrer un projet `.motif` pour poursuivre le travail plus tard.
4. Exporter le HTML pour les élèves ou utiliser une option de publication si elle est configurée. Le HTML exporté s’ouvre dans un navigateur et permet d’écouter hors ligne.

Pour essayer l’atelier localement, télécharger l’ensemble du dépôt, garder ses fichiers ensemble, puis ouvrir `index.html`. Pour le servir sur localhost, lancer `python3 -m http.server 3000 --bind 127.0.0.1` à la racine du dépôt et ouvrir `http://localhost:3000`. La section suivante indique les fonctionnalités qui nécessitent Internet.

## Usage de l’intelligence artificielle

MOTIF est conçu et dirigé par Cian Reid. Une IA générative (Codex) a assisté le développement, notamment pour le code, la documentation et les vérifications techniques. L’enseignant choisit les supports, les extraits et les activités pédagogiques.

En atelier, l’analyse de forme musicale repose sur un traitement local du signal. L’enseignant peut revoir et corriger les sections proposées. L’atelier et le document élève n’envoient aucun document ou enregistrement à un service d’IA générative. Les services web utilisés pour le PDF ou la publication sont décrits ci-dessous. Cette distinction entre l’aide au développement et l’usage de l’application est documentée en référence au [cadre ministériel d’usage de l’IA en éducation](https://www.education.gouv.fr/cadre-d-usage-de-l-ia-en-education-450647).

## Documents, audio et connexion Internet

- **Import PDF.** Sur un site ou sur localhost, le navigateur charge PDF.js depuis le dossier `vendor/pdfjs/`. Lors d’une ouverture directe en `file://`, le chargement depuis jsDelivr reste disponible pour la compatibilité avec les restrictions locales sur les modules JavaScript. PDF.js lit et convertit le fichier sur ton appareil. Le PDF et les pistes audio restent sur ton appareil. Pour une utilisation locale sans ce chargement distant, ouvrir l’atelier via localhost ou importer les pages sous forme d’images PNG ou JPEG.
- **Fichiers et sauvegardes.** La bibliothèque locale est liée au navigateur et à l’appareil. Enregistre un fichier `.motif` pour conserver une copie modifiable. Dans la bibliothèque, **Ouvrir la sauvegarde précédente** récupère la version locale antérieure dans une copie, quand elle est disponible. L’export HTML contient le document et le son nécessaires à l’écoute hors ligne.

## Vérifier l’analyse de forme

Depuis la racine du dépôt, lance `node --test` avec Node.js. Les tests génèrent des signaux en mémoire pour vérifier le regroupement A/B/A, un signal homogène et un son très court. Ils servent à détecter des régressions entre versions. L’évaluation musicale se fait à l’écoute sur des morceaux variés.

## Découper plusieurs plages en plein écran

Appuie sur **F** pour agrandir l’éditeur. Trace une première plage sur l’onde, puis ajoute les suivantes avec **Maj + glisser**. Dès qu’il y a plusieurs plages, un clic sélectionne une seule plage. Fais Ctrl + clic (⌘ + clic sur Mac) pour ajouter ou retirer une plage du groupe. Glisse une plage sélectionnée pour déplacer le groupe.

**Suppr** et **Retour arrière** effacent les plages sélectionnées. Utilise **Ctrl+Z / Ctrl+Y** sur Windows ou **⌘Z / ⌘⇧Z** sur Mac pour annuler et rétablir. Un clic droit sur une plage ouvre les mêmes actions.

## Distribuer et récupérer les travaux

Dans **Distribuer la fiche élève**, télécharge la fiche HTML pour une lecture dans le navigateur ou la fiche `.motif` pour MOTIF sur Windows. Utilise **Aperçu élève** pour vérifier la fiche avant de la distribuer. Les annotations faites dans l’aperçu restent temporaires, sauf si tu choisis de les inclure dans les prochains exports.

Depuis la fiche, l’élève peut télécharger son travail sous forme de fichier `.motif`. Ouvre ce fichier dans l’atelier pour retrouver ses annotations et ses zones de texte avec le document et les écoutes.

## Miniature de partage

Pour partager une fiche par lien, utilise **Distribuer la fiche élève → Publication Web → Préparer un ZIP pour le Web**. Publie le fichier HTML et son JPEG ensemble à l’adresse HTTPS prévue. La miniature affiche le logo MOTIF et le titre de la fiche. Une plateforme peut utiliser son icône générique pour un fichier HTML déposé directement.

## Service de partage par lien public

Le bouton **Créer un lien public** utilise le service Node.js de `publication/server.mjs`. Les professeurs ouvrent une fenêtre de connexion avec l’identifiant `enseignant`. Le navigateur peut retenir cette connexion pendant sa session. Les élèves consultent les fiches directement par HTTPS. L’atelier transmet la fiche et sa miniature ensemble. Le professeur garde son fichier .motif à part.

Pour activer le service sur un hébergement Node.js 22 ou supérieur, configurer ces variables dans l’hébergeur.

| Variable | Valeur |
| --- | --- |
| `MOTIF_ATELIER_ORIGIN` | Origine HTTPS de l’atelier, par exemple `https://cianreid29-collab.github.io` |
| `MOTIF_PUBLISHER_ORIGIN` | Origine HTTPS réservée à la publication, par exemple `https://publier.example.org` |
| `MOTIF_PUBLIC_ORIGIN` | Origine HTTPS distincte pour les fiches publiques, par exemple `https://lire.example.org` |
| `MOTIF_PUBLISH_PASSWORD` | Mot de passe enseignant aléatoire, d’au moins 20 caractères, renseigné côté serveur |
| `MOTIF_STORAGE` | Dossier persistant et sauvegardé pour les fiches |

Lancer `node publication/server.mjs`. Le service écoute sur `127.0.0.1:8880` par défaut. Deux hôtes virtuels HTTPS du proxy inverse redirigent vers ce serveur en conservant chacun l’en-tête `Host`. Puis renseigner `window.MOTIF_PUBLICATION = {publisherOrigin: 'https://publier.example.org', publicOrigin: 'https://lire.example.org'}` dans `sharing-config.js` et republier l’atelier pour activer le bouton. Les fiches deviennent accessibles à toute personne ayant leur lien.

## Licences

Le code original du projet est sous [licence MIT](LICENSE). Les dépendances gardent leurs propres licences. Les droits sur les contenus pédagogiques et les médias sont précisés dans [LICENCES-CONTENUS.md](LICENCES-CONTENUS.md).

## Synchronisation GitHub → Forge

Les branches `main` et `dev` de GitHub sont les sources de la synchronisation. L’Action **Synchroniser vers la Forge** recopie les deux branches à chaque push sur `main` ou lors d’un lancement manuel depuis `main`. Elle utilise le secret de dépôt `FORGE_TOKEN`, qui contient un jeton Forge valide avec la portée `write_repository`.

Pour un premier envoi ou après le renouvellement du jeton, ouvrir **Actions → Synchroniser vers la Forge → Run workflow**, sélectionner `main` et lancer l’exécution. Les deux branches sont mises à jour ensemble si leurs historiques sont compatibles. Comparer les commits et intégrer les modifications de la Forge avant de relancer.


## Publication sur la Forge

La configuration [GitLab Pages](.gitlab-ci.yml) publie l’interface statique à partir de `main`. Dans le projet Forge, ouvrir **Déployer → Pages → Domaines et paramètres**, puis décocher **Utiliser un domaine unique** pour obtenir l’adresse de la forme `https://reidcian.forge.apps.education.fr/motif/`. Les modifications de code et de contenu passent par GitHub et sont recopiées sur la Forge par l’Action de synchronisation.


## Contribuer et crédits

Signaler les problèmes ou proposer des améliorations via les tickets de la Forge. Pour proposer du code, partir de la branche de développement, décrire les changements, puis lancer `node --test` avant d’ouvrir une proposition de fusion.

Conception et direction du projet par **Cian Reid**. PDF.js (Mozilla et contributeurs, Apache 2.0) et QR Code Generator (Kazuhiko Arase, MIT) sont fournis dans [vendor/](vendor/). Les fonctions de publication en ligne restent optionnelles et dépendent de l’hébergement configuré.
