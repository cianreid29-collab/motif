# Pattern (Motif Anglais)

Prototype pour les cours d’anglais. Dans l’Atelier, **Sources** et **Extraits** restent à gauche. Le panneau **Création de la fiche** à droite réunit **Éditeur multipiste**, **Record zone** et **Intégration d’activités**. Utilise **Record zone** pour enregistrer une consigne ou un modèle avec le micro. Clique sur **Afficher les micros** pour autoriser l’accès, puis choisis la source d’entrée, par exemple ton interface MOTU M2. Après la prise, tu peux la réécouter, télécharger le MP3 ou l’ajouter aux pistes. La synchronisation du découpage est décochée par défaut pour les nouveaux projets.

Dans les nouvelles fiches HTML (MP3 encodé localement), l’élève peut ouvrir **Exercice** si une activité est prévue pour s’enregistrer, mettre l’enregistrement en pause, se réécouter et télécharger sa prise audio. Le navigateur doit avoir accès au microphone. Pour les fiches hébergées, utilise une adresse HTTPS. L’encodage local utilise [lamejs 1.2.1 / LAME](https://registry.npmjs.org/lamejs/-/lamejs-1.2.1.tgz) sous [GNU LGPL](assets/vendor/lamejs/COPYING). Les prises restent sur l’appareil et une prise à conserver doit être téléchargée avant de fermer la fiche.

Si le micro ne fournit du son que sur l’un des deux canaux, la Record zone exporte la prise en MP3 mono centré. Une prise avec du son sur les deux canaux conserve sa stéréo.

## Activités et enregistrement

Les prises restent en mémoire jusqu’au changement de projet ou à la fermeture de la fiche. Sélectionne la meilleure prise pour la réécouter, la télécharger ou la joindre à une remise. L’avertissement de fermeture dépend du navigateur. Sur mobile, sauvegarde avant de changer d’application.

### Préparer une activité

Ouvre **Intégration d’activités** et choisis un objectif. Chaque carte ajoute une activité. **Terminer** revient à la liste. Clique sur le titre pour modifier l’activité, utilise les flèches pour la déplacer ou la croix pour la retirer. La fiche peut en contenir plusieurs, dans l’ordre choisi.

| Objectif | Activités |
| --- | --- |
| Comprendre | Listen & Choose (QCM), True or False (affirmation), Minimal Pairs (deux mots proches), Odd One Out (intrus), Listen & Order (remise en ordre), Listen & Match (association d’extraits et de mots) |
| Écrire | Listen & Write (dictée avec vérification locale) |
| Parler | Listen & Compare, Listen & Respond, Read Aloud (lecture), Describe It (description d’une page), Complete the Dialogue (réplique à enregistrer) |

Pour un QCM, saisis un choix par ligne et sélectionne la bonne réponse. Pour la remise en ordre, saisis les éléments dans l’ordre attendu. Pour les associations, choisis au moins deux extraits distincts. La vérification est destinée à l’entraînement. Les solutions sont incluses dans le fichier HTML et accessibles à qui en inspecte le contenu.

### Préparer une prise de parole

| Objectif | Exemple | Ce que fait l’élève |
| --- | --- | --- |
| **Comparer** · Listen & Compare | « Repeat the sentence. Focus on the stressed words. » | Écouter, répéter, puis écouter le modèle et sa voix à la suite. |
| **Répondre** · Listen & Respond | « What would you do in London? Give two reasons. » | Écouter la question, enregistrer sa propre réponse et la joindre au travail. |

1. Associe un extrait à une zone du document. Donne un nom distinct à chaque extrait. Pour Read Aloud et Describe It, le document seul suffit.
2. Choisis l’extrait dans l’activité et ajoute une consigne si nécessaire. Sous **Minuterie et aides facultatives**, règle le temps de préparation et la durée de prise en secondes. Zéro désactive la limite.
3. Clique sur **Essayer côté élève**. Cet aperçu permet de tester le parcours sans remise. Exporte ensuite une nouvelle fiche HTML pour distribuer l’activité.

Dans **Comparer**, les courbes du modèle et de la prise se superposent sur une même échelle de temps. Les hauteurs sont normalisées séparément pour observer le rythme. Les boutons **Modèle** et **Ma voix** permettent de passer de l’un à l’autre sans les jouer ensemble.

Une fiche préparée s’ouvre sur **Exercice**. Sans activité, cet onglet est masqué et la fiche s’ouvre sur **Document**. L’élève avance avec **Suivant** et **Retour**. Les réponses et les prises restent disponibles tant que la fiche est ouverte. Sans extrait associé, la fiche masque aussi **Écoutes**. Pendant la capture et la conversion, les autres onglets et la remise sont indisponibles.

### Options d’entraînement

- **Parler en même temps** (Shadowing) démarre le micro et le modèle ensemble. Utilise un casque pour éviter la reprise du modèle au micro.
- **Répondre après l’écoute** (Role Play) démarre une prise après le modèle. Prépare un extrait par tour de parole. Chaque réponse constitue une prise indépendante.
- Dans la transcription, écris par exemple « I [live] here. ». Les crochets créent des trous. La correction ignore la casse. Le texte peut aussi être dévoilé ligne par ligne. Les réponses se trouvent dans la fiche et servent à l’entraînement.
- Le lexique accepte une expression par ligne. Ajoute une barre verticale puis le nom exact d’un extrait pour associer un son, par exemple « chorus | Refrain ».
- Ajoute un critère d’autoévaluation par ligne. Les critères cochés peuvent accompagner la prise.

### Remettre et écouter

Après une réponse, **Joindre ma réponse** ouvre la remise avec la prise choisie cochée. Le bouton général **Rendre mon travail** laisse cette case décochée. Vérifie le contenu affiché avant de télécharger le fichier. Le nom, le prénom et la classe sont requis pour joindre la voix. Le bouton **Autres options** permet aussi de récupérer le MP3 seul.

La remise .motif inclut les réponses écrites des activités ouvertes. Lorsque la case audio est cochée, elle inclut aussi une prise sélectionnée par activité enregistrée. Aucun envoi automatique. Le fichier contient des données personnelles et doit être transmis par le canal prévu par l’établissement. Réexporte les anciennes fiches pour obtenir ces fonctions.

Dans l’Atelier, ouvre **Remises de la classe** dans **Intégration d’activités** et sélectionne plusieurs fichiers .motif. Choisis les réponses écrites ou une prise audio dans la liste. Pour la retravailler, ouvre sa remise comme projet. Évite de redistribuer un travail nominatif.

### Son dans l’Atelier

En Essentiel comme en Avancé, **Réglages du micro** permet de doser le gain numérique de −24 à +18 dB. Règle d’abord le niveau matériel. Les alertes de niveau sont indicatives. Un signal déjà écrêté ne peut pas être récupéré.

En mode Avancé, **Retour casque** permet de s’entendre avant et pendant une prise. Branche d’abord un casque, baisse son volume et évite de cumuler le retour matériel d’une interface et celui du navigateur. Le volume du retour est indépendant de la prise. Le retour est coupé à la fin de la prise. Sa latence dépend du navigateur et du matériel.

Après **Ajouter aux pistes**, ouvre **FX · Voix**. **Écouter en boucle** lit la sélection ou la piste entière. Ajuste graves, présence, aigus, compression, saturation et sortie en direct. **Original** permet d’écouter le son sans traitement. **MP3 de la piste** utilise les réglages courants. **Appliquer à la piste** mémorise les réglages dans le projet pour les extraits et la fiche. La prise initiale reste disponible dans la Record zone.

Dans la **Console de mixage**, les pistes actives partent ensemble du début. Règle volume, panoramique et niveau général pendant l’écoute. **Muet** coupe une piste et **Solo** isole les pistes choisies. L’export du mix produit un MP3 stéréo distinct à 192 kbit/s. Ces réglages de mixage sont mémorisés dans le projet et concernent uniquement la console et son export. Les extraits de la fiche continuent à se lire séparément.

Le projet conserve la source et les paramètres, sans dupliquer l’audio traité. Les effets utilisent Web Audio. Le rendu peut prendre du temps et de la mémoire sur les longues pistes. Les extraits préparés intègrent le traitement. Avec la qualité originale, le lecteur le recalcule localement.

### Validation

Lance `node --test`. Trois parcours facultatifs utilisent Playwright Python et Chromium (variable CHROMIUM si nécessaire). Ces outils de test ne font pas partie de l’application.

- `python3 tests/pattern-browser.py` simule le micro, ouvre le projet exemple, teste le traitement, exporte les activités de comparaison et de réponse et vérifie hors ligne la correspondance entre MP3 et remise.
- `python3 tests/mix-browser.py` vérifie le transport, les réglages en direct, le panoramique du MP3 et la réouverture des réglages.
- `python3 tests/activities-browser.py` teste le parcours mixte sur mobile, la sauvegarde, les réponses écrites et plusieurs prises dans une seule remise.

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
