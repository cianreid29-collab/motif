# Pattern (Motif Anglais)

Prototype pour les cours d’anglais. Prépare une fiche d’écoute dans l’Atelier et utilise **Record zone**, sous l’éditeur multipiste, pour enregistrer une consigne ou un modèle avec le micro. Clique sur **Afficher les micros** pour autoriser l’accès, puis choisis la source d’entrée, par exemple ton interface MOTU M2. Après la prise, tu peux la réécouter, télécharger le MP3 ou l’ajouter aux pistes. La Record zone accompagne les modes standard, cinéma et plein écran. La synchronisation du découpage est décochée par défaut pour les nouveaux projets.

Dans les nouvelles fiches HTML (MP3 encodé localement), l’élève peut ouvrir **Record zone** pour s’enregistrer, mettre l’enregistrement en pause, se réécouter et télécharger sa prise audio. Le navigateur doit avoir accès au microphone. Pour les fiches hébergées, utilise une adresse HTTPS. L’encodage local utilise [lamejs 1.2.1 / LAME](https://registry.npmjs.org/lamejs/-/lamejs-1.2.1.tgz) sous [GNU LGPL](assets/vendor/lamejs/COPYING). Les prises restent sur l’appareil et une prise à conserver doit être téléchargée avant de fermer la fiche.

Si le micro ne fournit du son que sur l’un des deux canaux, la Record zone exporte la prise en MP3 mono centré. Une prise avec du son sur les deux canaux conserve sa stéréo.

## Lire et annoter sur tablette ou téléphone

Ouvrir la fiche élève HTML dans Safari sur iPhone ou iPad, ou dans Chrome sur Android. Dans la fiche, pincer avec deux doigts pour zoomer et glisser avec deux doigts pour se déplacer. Les boutons de zoom restent accessibles.

Dans **Annoter**, activer **Stylet seul** pour écrire au stylet tout en faisant défiler au doigt. Désactiver cette option pour annoter au doigt. Dans une zone de texte, la touche micro du clavier peut servir à dicter une réponse si la dictée système est disponible sur l’appareil.

Exporter de nouveau les fiches HTML existantes pour y inclure ces commandes, car chaque fiche embarque son lecteur.

## Utiliser l’atelier sur tablette ou téléphone

Utiliser la barre **Sources et extraits**, **Multipiste** et **Document** pour passer d’une section à l’autre. Sur tablette, le bouton crayon à côté du **i** active le mode **Stylet seul**. Sur le document et la forme d’onde, le pincement change le zoom et un glisser à deux doigts déplace la vue. En plein écran, maintiens un doigt immobile sur l’onde un court instant, puis trace la nouvelle plage horizontalement avec l’autre doigt. Relâche le doigt qui trace pour valider la plage.

Pour ajouter MOTIF à l’écran d’accueil, ouvrir l’atelier **hébergé en HTTPS** dans Safari puis choisir **Partager → Sur l’écran d’accueil**. Activer **Ouvrir comme app** si Safari le propose. Le ZIP GitHub contient les fichiers de l’atelier à héberger.

## Documents, audio et connexion Internet

- **Import PDF.** Au premier import, le navigateur charge PDF.js depuis `cdn.jsdelivr.net`. PDF.js lit et convertit le fichier sur ton appareil. Le PDF et les pistes audio restent sur ton appareil. Si le réseau de l’établissement bloque ce chargement, tu peux importer les pages sous forme d’images PNG ou JPEG.
- **Fichiers et sauvegardes.** La bibliothèque locale est liée au navigateur et à l’appareil. Enregistre un fichier `.motif` pour conserver une copie modifiable. Dans la bibliothèque, **Ouvrir la sauvegarde précédente** récupère la version locale antérieure dans une copie, quand elle est disponible. L’export HTML contient le document et le son nécessaires à l’écoute hors ligne.

## Vérifier l’analyse de forme

Depuis la racine du dépôt, lance `node --test` avec Node.js. Les tests génèrent des signaux en mémoire pour vérifier le regroupement A/B/A, un signal homogène et un son très court. Ils servent à détecter des régressions entre versions. L’évaluation musicale se fait à l’écoute sur des morceaux variés.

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

Lancer `node publication/server.mjs`. Le service écoute sur `127.0.0.1:8880` par défaut. Deux hôtes virtuels HTTPS du proxy inverse redirigent vers ce serveur en conservant chacun l’en-tête `Host`. Puis renseigner `window.MOTIF_PUBLICATION = {publisherOrigin: 'https://publier.example.org', publicOrigin: 'https://lire.example.org'}` dans `sharing-config.js` et republier l’atelier pour activer le bouton. La connexion GitHub du pilote reste disponible dans le menu en attendant l’activation. Les fiches deviennent accessibles à toute personne ayant leur lien.

### Hébergement gratuit sur Cloudflare

Le Worker de `publication/worker.mjs` utilise Workers et Workers KV sur leur formule gratuite. Les fiches et leurs miniatures sont réunies dans une entrée KV plafonnée à 25 Mio. La disponibilité du lien peut prendre un court délai après la publication, selon la propagation de KV. Garder le compte sur la formule gratuite et vérifier les plafonds de stockage, d’écritures et de lecture avant ouverture à d’autres enseignants.

Après connexion au compte Cloudflare et choix de son sous-domaine `workers.dev`, créer un espace KV commun aux deux Workers. Copier `publication/wrangler.example.toml` en `publication/wrangler.toml`, remplacer le sous-domaine et l’identifiant KV, puis déployer les deux environnements `publisher` et `reader`. Ajouter `MOTIF_PUBLISH_PASSWORD` comme secret dans `publisher`. Placer enfin les deux origines HTTPS obtenues dans `sharing-config.js` pour activer **Créer un lien public** dans GitHub Pages.
