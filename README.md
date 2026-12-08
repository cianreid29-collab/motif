# motif
MOTIF — Des documents qui donnent à entendre. Atelier de création pédagogique musicale.

## Lire et annoter sur tablette

Ouvrir la fiche élève HTML dans Safari sur iPad ou dans Chrome sur Android. Dans la fiche, pincer avec deux doigts pour zoomer et glisser avec deux doigts pour se déplacer. Les boutons de zoom restent accessibles.

Dans **Annoter**, activer **Stylet seul** pour écrire au stylet tout en faisant défiler au doigt. Désactiver cette option pour annoter au doigt. Dans une zone de texte, la touche micro du clavier peut servir à dicter une réponse si la dictée système est disponible sur l’appareil.

Exporter de nouveau les fiches HTML existantes pour y inclure ces commandes, car chaque fiche embarque son lecteur.

## Essayer l’atelier iPad

Utiliser la barre **Sources et extraits**, **Multipiste** et **Document** pour passer d’une section à l’autre. Le bouton crayon à côté du **i** active le mode **Stylet seul**. Sur le document et la forme d’onde, le pincement change le zoom et un glisser à deux doigts déplace la vue. En plein écran, maintiens un doigt immobile sur l’onde un court instant, puis trace la nouvelle plage horizontalement avec l’autre doigt. Relâche le doigt qui trace pour valider la plage.

Pour ajouter MOTIF iPad à l’écran d’accueil, ouvrir l’atelier **hébergé en HTTPS** dans Safari puis choisir **Partager → Sur l’écran d’accueil**. Activer **Ouvrir comme app** si Safari le propose. Le ZIP GitHub contient les fichiers de l’atelier à héberger.

## Documents, audio et connexion Internet

- **Import PDF.** Au premier import, le navigateur charge PDF.js depuis `cdn.jsdelivr.net`. PDF.js lit et convertit le fichier sur ton appareil. Le PDF et les pistes audio restent sur ton appareil. Si le réseau de l’établissement bloque ce chargement, tu peux importer les pages sous forme d’images PNG ou JPEG.
- **QR code facultatif.** Après confirmation, `api.qrserver.com` reçoit l’adresse que tu as saisie et renvoie une image de QR code. Utilise une adresse publique sans données personnelles ni lien privé. MOTIF laisse l’hébergement du document à ta charge. Tu peux aussi transmettre directement son adresse aux élèves.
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

### Hébergement gratuit sur Cloudflare

Le Worker de `publication/worker.mjs` utilise Workers et Workers KV sur leur formule gratuite. Les fiches et leurs miniatures sont réunies dans une entrée KV plafonnée à 25 Mio. La disponibilité du lien peut prendre un court délai après la publication, selon la propagation de KV. Garder le compte sur la formule gratuite et vérifier les plafonds de stockage, d’écritures et de lecture avant ouverture à d’autres enseignants.

Après connexion au compte Cloudflare et choix de son sous-domaine `workers.dev`, créer un espace KV commun aux deux Workers. Copier `publication/wrangler.example.toml` en `publication/wrangler.toml`, remplacer le sous-domaine et l’identifiant KV, puis déployer les deux environnements `publisher` et `reader`. Ajouter `MOTIF_PUBLISH_PASSWORD` comme secret dans `publisher`. Placer enfin les deux origines HTTPS obtenues dans `sharing-config.js` pour activer **Créer un lien public** dans GitHub Pages.
