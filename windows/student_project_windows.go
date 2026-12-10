package main

import (
	"bytes"
	"crypto/sha256"
	"encoding/json"
	"fmt"
	"os"
	"path/filepath"
)

func renderStudentProject(data, project string) (string, error) {
	body, err := os.ReadFile(project)
	if err != nil {
		return "", err
	}
	var document map[string]json.RawMessage
	if err := json.Unmarshal(body, &document); err != nil {
		return "", fmt.Errorf("Ce fichier .motif est illisible : %w", err)
	}
	var pages []string
	if err := json.Unmarshal(document["pages"], &pages); err != nil || len(pages) == 0 {
		return "", fmt.Errorf("Ce fichier .motif ne contient aucune page à afficher.")
	}
	for _, key := range []string{"sources", "clips", "zones"} {
		var items []json.RawMessage
		if err := json.Unmarshal(document[key], &items); err != nil || items == nil {
			return "", fmt.Errorf("Ce fichier .motif ne contient pas une fiche compatible.")
		}
	}
	// Only the desktop reader decides which capabilities are active.
	delete(document, "previewAnnotations")
	payload, err := json.Marshal(document)
	if err != nil {
		return "", err
	}
	template, err := workshop.ReadFile("web/student-project.html")
	if err != nil {
		return "", err
	}
	directory := filepath.Join(data, "Fiches")
	if err := os.MkdirAll(directory, 0700); err != nil {
		return "", err
	}
	path := filepath.Join(directory, fmt.Sprintf("%x.html", sha256.Sum256([]byte(project))))
	if err := os.WriteFile(path, bytes.Replace(template, []byte("__MOTIF_PROJECT_JSON__"), payload, 1), 0600); err != nil {
		return "", err
	}
	return path, nil
}
