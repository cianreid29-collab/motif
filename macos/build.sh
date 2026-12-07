#!/bin/bash
set -euo pipefail

if [[ $(uname -s) != Darwin ]]; then
    echo "La compilation de MOTIF.app nécessite macOS." >&2
    exit 1
fi

macos_dir=$(cd "$(dirname "$0")" && pwd)
output_dir=${1:-"$macos_dir/../build"}
mkdir -p "$output_dir"
output_dir=$(cd "$output_dir" && pwd)
target="$output_dir/MOTIF.app"
if [[ -e "$target" || -L "$target" ]]; then
    echo "MOTIF.app existe déjà. Choisis un autre dossier de sortie ou déplace l’ancienne application." >&2
    exit 1
fi

staging=$(mktemp -d "$output_dir/.motif-build.XXXXXXXX")
trap 'rm -rf "$staging"' EXIT
app="$staging/MOTIF.app"
contents="$app/Contents"
mkdir -p "$contents/MacOS" "$contents/Resources"
cp "$macos_dir/Info.plist" "$contents/Info.plist"
cp "$macos_dir/../assets/brand/icon.icns" "$contents/Resources/MOTIF.icns"
xcrun python3 "$macos_dir/prepare-web.py" "$contents/Resources/Atelier"
xcrun swiftc -target "$(uname -m)-apple-macosx14.4" -O \
    -framework AppKit -framework WebKit "$macos_dir/Motif.swift" -o "$contents/MacOS/MOTIF"
codesign --force --sign - "$app"
codesign --verify --strict "$app"
mv "$app" "$target"
printf '%s\n' "$target"
