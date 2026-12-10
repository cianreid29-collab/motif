# MOTIF pour Windows

Prototype pour Windows 10 ou 11 sur PC x64, avec Microsoft Edge WebView2. Décompresse **MOTIF-pour-Windows.zip** puis lance **MOTIF.exe**. Le ZIP contient une fiche d’essai. L’application s’utilise avec un compte Windows standard, sous réserve des règles du poste.

- **Élève** ouvre une fiche `.motif` ou HTML exportée depuis MOTIF Atelier. **Ouvrir une fiche** permet de changer de document depuis le lecteur. **Menu MOTIF** ramène à l’accueil. **Reprendre ma dernière fiche** rouvre le dernier document de ce profil Windows tant que le fichier est accessible. Dans une fiche récente, **Rendre mon travail** permet d’indiquer son nom, son prénom et sa classe et de télécharger le fichier `.motif` à transmettre. Les HTML déjà exportés gardent leurs boutons d’origine.
- **Atelier prof** sert à créer les fiches et à ouvrir les remises `.motif`. Sur un profil neuf, connecte-toi avec `admin` et `admin1`, puis choisis ton identifiant et un mot de passe personnel de huit caractères minimum. Conserve le code de récupération affiché. Tu peux modifier tes identifiants depuis l’écran de connexion. Si un verrou existe déjà, utilise `admin` et ton mot de passe actuel.
- Depuis l’Atelier, **Menu MOTIF** sauvegarde le projet et revient au choix Élève ou Atelier prof. Le retour dans l’Atelier demande une nouvelle connexion.
- En cas d’oubli, utilise **Mot de passe oublié ?**, saisis ton code et choisis un nouveau mot de passe. Conserve le nouveau code. Cette opération laisse tes projets intacts.

Le verrou et la bibliothèque sont locaux au profil Windows. Configure le verrou sur chaque poste enseignant avant de le mettre à disposition. Le verrou protège l’ouverture dans cette app. L’accès aux données sur le disque dépend des droits du compte Windows. Pour transférer un projet entre le collège, la maison et le Mac, enregistre une copie `.motif` et ouvre-la sur l’autre poste. Aucun compte en ligne n’est créé.

Après décompression, une fiche HTML autonome fonctionne aussi dans Edge ou Chrome. Si le PC du collège bloque l’exécutable ou ne dispose pas de WebView2, tu peux utiliser cette solution pour le test élève. Pour l’Atelier, le site MOTIF reste accessible dans le navigateur.

## Compiler

Installe Go 1.27.4, Python 3 et `go-winres` 0.3.3, puis lance `./windows/build.sh` à la racine du dépôt. Le script produit l’exécutable Windows x64 dans `build/windows`. Il télécharge la version épinglée de PDF.js depuis jsDelivr et vérifie les sommes SHA-256 avant de l’incorporer. L’import de PDF, les écoutes, les annotations et la remise restent locaux.
