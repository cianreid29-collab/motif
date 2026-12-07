# Identité visuelle de MOTIF

![Captures du démarrage, de l’accueil, de l’atelier et du mode avancé sur mobile](apercu-identite.webp)

Les ressources vectorielles principales se trouvent dans [assets/brand](../assets/brand). Le logo complet et l’icône d’application reprennent les trois calques violets et la forme d’onde symétrique. Le symbole épuré sert dans les espaces compacts, notamment le favicon. La vidéo de référence a guidé le rythme de l’animation. En démarrage comme en cours d’édition, le mouvement respecte la préférence de réduction des animations.

## Ressources et compilation

- Les trois SVG de référence sont `motif-logo.svg`, `motif-icon.svg` et `motif-symbol.svg`. Le premier sert également de base à l’animation.
- Les PNG de présentation et d’icône font 4096 × 4096. Le manifeste web utilise les versions 192 × 192 et 512 × 512 et une variante maskable. Le manifeste ne change pas la politique de cache du site.
- Windows utilise `icon.ico`. macOS utilise `icon.icns`. Le favicon SVG est accompagné d’un ICO multirésolution. Les exports HTML embarquent leur favicon et leur symbole, avec un repli PNG.
- Pour régénérer les dérivés, lance `node scripts/render-brand.cjs` avec Playwright et Chromium, puis `python3 scripts/pack-brand.py` avec Pillow. Tu peux indiquer un exécutable Chromium local avec la variable `CHROMIUM`. Ces outils servent à la génération et le site charge uniquement les ressources déjà générées.

## Paquets installables

- **Mac** sur `prototype/macos`. Lance `./macos/build.sh build-essai` sur macOS avec les outils Xcode. Le paquet `build-essai/MOTIF.app` contient son icône. Le workflow macOS construit aussi le binaire universel.
- **Windows x64** sur `prototype/eleve`. Lance `./windows/build.sh` avec Go, Python 3 et go-winres. Vérifie `build/windows/MOTIF.exe` dans l’Explorateur et dans la barre des tâches. Le logo apparaît aussi sur l’écran de choix Élève / Atelier.
