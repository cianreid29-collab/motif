# MOTIF pour Mac

Le prototype ouvre l’atelier existant dans une fenêtre macOS. Il utilise AppKit et le WebKit fourni par le système. Les formats du projet `.motif` et de la fiche élève HTML sont ceux de l’atelier web.

## Installer depuis le ZIP GitHub

Sur la branche [prototype/macos](https://github.com/cianreid29-collab/motif/tree/prototype/macos), clique sur **Code → Download ZIP**. Décompresse le ZIP, ouvre **APPLICATION**, puis glisse **MOTIF.app** dans **Applications** sur ton Mac.

L’application fournie dans ce dossier a été compilée à partir du commit `2dac2ad`. Elle fonctionne sur les Mac Apple Silicon et Intel sous macOS 14.4 ou ultérieur.

## Télécharger uniquement le ZIP de l’application

Quand la compilation GitHub Actions est terminée, télécharge `MOTIF-macOS.zip` dans les artefacts du workflow **ZIP MOTIF pour Mac**. Décompresse-le puis glisse `MOTIF.app` dans **Applications**. Cette archive est prévue pour les Mac Apple Silicon et Intel sous macOS 14.4 ou ultérieur.

## Construire et installer

Il faut macOS 14.4 ou ultérieur, Git et les outils en ligne de commande d’Apple. Dans Terminal, vérifie leur présence avec `xcode-select -p`. Si la commande renvoie une erreur, lance `xcode-select --install` et termine l’installation.

```sh
git clone --branch prototype/macos --single-branch https://github.com/cianreid29-collab/motif.git motif-macos
cd motif-macos
./macos/build.sh
open -R build/MOTIF.app
```

Le Finder sélectionne `MOTIF.app`. Glisse-la dans **Applications**, puis double-clique dessus. La compilation cible le processeur du Mac utilisé et applique une signature ad hoc pour l’essai local. Pour une nouvelle compilation, déplace l’ancien paquet ou utilise un autre dossier, par exemple `./macos/build.sh build-essai-2`.

La compilation télécharge PDF.js 4.10.38 et sa licence depuis `cdn.jsdelivr.net`, puis vérifie leurs sommes SHA-256. L’application utilise ces copies intégrées. Les imports, l’édition, la sauvegarde et l’export fonctionnent en local. Les commandes de publication et de QR code externe sont masquées dans le prototype. Le lecteur PDF s’exécute dans le processus web de l’atelier, ce qui peut ralentir l’interface pendant l’import d’un PDF volumineux.

## Essayer le parcours hors ligne

1. Coupe le Wi-Fi et ouvre **MOTIF** depuis **Applications**. Crée un document, puis importe un PDF et deux pistes audio, par exemple deux WAV.
2. Sélectionne un passage sur la forme d’onde, clique sur **Créer l’extrait**, sélectionne l’extrait voulu et trace sa zone sur la page.
3. Dans **Sauvegarder**, enregistre un fichier `.motif`. Ferme puis rouvre l’app et utilise **Ouvrir un projet** depuis l’accueil. Vérifie que le PDF, les deux pistes et la zone sont de nouveau présents.
4. Dans **Partager**, enregistre la fiche élève HTML. Ouvre-la depuis le Finder dans Safari ou Chrome avec le Wi-Fi toujours coupé, puis déclenche l’écoute en cliquant sur la zone.

La préparation des ressources web peut aussi être vérifiée sur Linux avec `python3 macos/prepare-web.py /tmp/motif-atelier`. Ouvre ensuite `/tmp/motif-atelier/index.html` dans un navigateur qui autorise les pages locales.
