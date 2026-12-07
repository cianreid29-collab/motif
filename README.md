# MOTIF

**Version 0.9.8.** Timeline avec zoom, fondus réglables sur l’onde, modes cinéma et plein écran, et création de plusieurs extraits en une passe.

MOTIF est un atelier pour les enseignants d’éducation musicale et de chant choral. Il transforme une partition, une fiche ou une image en document interactif. Les élèves cliquent sur des zones pour écouter les extraits associés dans leur navigateur.

[Ouvrir l’atelier en ligne](https://cianreid29-collab.github.io/motif/) · [Dépôt sur la Forge](https://forge.apps.education.fr/reidcian/motif)

## Créer une première fiche

1. Importer un PDF ou une image, puis ajouter les pistes audio.
2. Placer une zone sur la page, lui associer un extrait et vérifier l’écoute.
3. Enregistrer un projet `.motif` pour poursuivre le travail plus tard.
4. Exporter le HTML pour les élèves ou utiliser une option de publication si elle est configurée. Le HTML exporté s’ouvre dans un navigateur et permet d’écouter hors ligne.

Pour essayer l’atelier localement, télécharger l’ensemble du dépôt, garder ses fichiers ensemble, puis ouvrir `index.html`. Pour le servir sur localhost, lancer `python3 -m http.server 3000 --bind 127.0.0.1` à la racine du dépôt et ouvrir `http://localhost:3000`. La section suivante indique les fonctionnalités qui nécessitent Internet.

## Usage de l’intelligence artificielle

MOTIF est conçu et dirigé par Cian Reid. Une IA générative (Codex) a assisté le développement, notamment pour le code, la documentation et les vérifications techniques. L’enseignant choisit les supports, les extraits et les activités pédagogiques.

En atelier, l’analyse de forme musicale repose sur un traitement local du signal. L’enseignant peut revoir et corriger les sections proposées. L’atelier et le document élève n’envoient aucun document ou enregistrement à un service d’IA générative. Les services web utilisés pour le PDF, le QR code ou la publication sont décrits ci-dessous. Cette distinction entre l’aide au développement et l’usage de l’application est documentée en référence au [cadre ministériel d’usage de l’IA en éducation](https://www.education.gouv.fr/cadre-d-usage-de-l-ia-en-education-450647).

## Documents, audio et connexion Internet

- **Import PDF.** Sur un site ou sur localhost, le navigateur charge PDF.js depuis le dossier `vendor/pdfjs/`. Lors d’une ouverture directe en `file://`, le chargement depuis jsDelivr reste disponible pour la compatibilité avec les restrictions locales sur les modules JavaScript. PDF.js lit et convertit le fichier sur ton appareil. Le PDF et les pistes audio restent sur ton appareil. Pour une utilisation locale sans ce chargement distant, ouvrir l’atelier via localhost ou importer les pages sous forme d’images PNG ou JPEG.
- **QR code facultatif.** Le code est généré dans le navigateur à partir de l’adresse saisie. L’adresse et le document restent sur l’appareil pendant cette opération.
- **Fichiers et sauvegardes.** La bibliothèque locale est liée au navigateur et à l’appareil. Télécharge un fichier `.motif` pour conserver une copie modifiable. L’export HTML contient le document et le son nécessaires à l’écoute hors ligne.

## Vérifier l’analyse de forme

Depuis la racine du dépôt, lance `node --test` avec Node.js. Les tests génèrent des signaux en mémoire pour vérifier le regroupement A/B/A, un signal homogène et un son très court. Ils servent à détecter des régressions entre versions. L’évaluation musicale se fait à l’écoute sur des morceaux variés.

## Pilote de publication sur motif-demo

Depuis **Partager → Connecter GitHub pour publier**, configure un jeton à accès limité dans GitHub. Choisis le dépôt `cianreid29-collab/motif-demo` seul et le droit **Contents → Read and write**. Colle le jeton dans l’atelier. L’option **Mémoriser sur cet appareil personnel** le conserve dans le navigateur jusqu’à déconnexion ou expiration. Sur un appareil partagé, utilise la connexion pour l’onglet. Révoque le jeton dans GitHub si nécessaire.

**Partager → Publier et copier le lien** envoie à GitHub une fiche HTML contenant les pages et les seuls extraits liés aux zones, ainsi que sa miniature créée à partir de la première page. Les deux fichiers sont ajoutés ensemble dans `fiches/` sur `main` dans `motif-demo`. GitHub Pages doit servir la racine de cette branche pour que le lien devienne accessible. Le passage en ligne peut prendre quelques minutes. La fiche et sa miniature sont publiques.

La copie .motif, les pistes complètes et les annotations de l’élève sont conservées à part. Le jeton n’entre ni dans le projet ni dans le document élève. L’export HTML local et le ZIP restent utilisables avec la connexion GitHub désactivée.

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

Lancer `node publication/server.mjs`. Le service écoute sur `127.0.0.1:8880` par défaut. Deux hôtes virtuels HTTPS du proxy inverse redirigent vers ce serveur en conservant chacun l’en-tête `Host`. Puis renseigner `window.MOTIF_PUBLICATION = {publisherOrigin: 'https://publier.example.org', publicOrigin: 'https://lire.example.org'}` dans `sharing-config.js` et republier l’atelier pour activer le bouton. La connexion GitHub du pilote reste disponible dans le menu en attendant l’activation. Les fiches deviennent accessibles à toute personne ayant leur lien.

## Licences

Le code original du projet est sous [licence MIT](LICENSE). Les dépendances gardent leurs propres licences. Les droits sur les contenus pédagogiques et les médias sont précisés dans [LICENCES-CONTENUS.md](LICENCES-CONTENUS.md).

## Synchronisation GitHub → Forge

La branche `main` de GitHub est la source de la synchronisation. L’Action **Synchroniser vers la Forge** envoie cette branche vers la Forge à chaque push sur `main`. Elle utilise le secret de dépôt `FORGE_TOKEN`, qui contient un jeton Forge valide avec la portée `write_repository`.

Pour un premier envoi ou après le renouvellement du jeton, ouvrir **Actions → Synchroniser vers la Forge → Run workflow**, sélectionner `main` et lancer l’exécution. Le push s’arrête si les branches ont divergé. Comparer les commits et intégrer les modifications de la Forge avant de relancer.


## Publication sur la Forge

La configuration [GitLab Pages](.gitlab-ci.yml) publie l’interface statique à partir de `main`. Dans le projet Forge, ouvrir **Déployer → Pages → Domaines et paramètres**, puis décocher **Utiliser un domaine unique** pour obtenir l’adresse de la forme `https://reidcian.forge.apps.education.fr/motif/`. Les modifications de code et de contenu passent par GitHub et sont recopiées sur la Forge par l’Action de synchronisation.


## Contribuer et crédits

Signaler les problèmes ou proposer des améliorations via les tickets de la Forge. Pour proposer du code, partir de la branche de développement, décrire les changements, puis lancer `node --test` avant d’ouvrir une proposition de fusion.

Conception et direction du projet par **Cian Reid**. PDF.js (Mozilla et contributeurs, Apache 2.0) et QR Code Generator (Kazuhiko Arase, MIT) sont fournis dans [vendor/](vendor/). Les fonctions de publication en ligne restent optionnelles et dépendent de l’hébergement configuré.
