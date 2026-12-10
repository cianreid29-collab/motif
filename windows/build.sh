#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"
output=${1:-../build/windows}
mkdir -p "$output"
output=$(cd "$output" && pwd)
python3 prepare-web.py web
go-winres simply --arch amd64 --manifest gui --icon ../assets/brand/icon.ico --product-name MOTIF --product-version 0.9.9 --file-version 0.9.9.5
GOOS=windows GOARCH=amd64 CGO_ENABLED=0 go build -trimpath -ldflags="-s -w -H windowsgui" -o "$output/MOTIF.exe" .
