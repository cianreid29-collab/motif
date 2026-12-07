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
	workspace := filepath.Join(data, "Atelier")
	err := fs.WalkDir(workshop, "web", func(path string, entry fs.DirEntry, err error) error {
		if err != nil {
			return err
		}
		relative, err := filepath.Rel("web", filepath.FromSlash(path))
		if err != nil {
			return err
		}
		target := filepath.Join(workspace, relative)
		if entry.IsDir() {
			return os.MkdirAll(target, 0700)
		}
		body, err := workshop.ReadFile(path)
		if err != nil {
			return err
		}
		return os.WriteFile(target, body, 0600)
	})
	if err != nil {
		return "", fmt.Errorf("Impossible de préparer l’atelier : %w", err)
	}
	return filepath.Join(workspace, "index.html"), nil
}
