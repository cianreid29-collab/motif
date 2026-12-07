package main

import (
	"embed"
	"fmt"
	"io/fs"
	"os"
	"path/filepath"
)

//go:embed web/*
var workshop embed.FS

func workshopDocument(data string) (string, error) {
	assets, err := fs.ReadDir(workshop, "web")
	if err != nil {
		return "", err
	}
	workspace := filepath.Join(data, "Atelier")
	if err := os.MkdirAll(workspace, 0700); err != nil {
		return "", err
	}
	for _, asset := range assets {
		body, err := workshop.ReadFile("web/" + asset.Name())
		if err != nil {
			return "", err
		}
		if err := os.WriteFile(filepath.Join(workspace, asset.Name()), body, 0600); err != nil {
			return "", fmt.Errorf("Impossible de préparer l’atelier : %w", err)
		}
	}
	return filepath.Join(workspace, "index.html"), nil
}
