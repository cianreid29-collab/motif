package main

import (
	"bytes"
	"os"
	"path/filepath"
	"testing"
)

func TestWorkshopLockRecovery(t *testing.T) {
	path := filepath.Join(t.TempDir(), "atelier.lock")
	const original = "mot-de-passe-initial"
	const replacement = "mot-de-passe-remplace"

	if _, err := setPassword(path, "court", "court", "", true); err == nil {
		t.Fatal("un mot de passe trop court a été accepté")
	}
	code, err := setPassword(path, original, original, "", true)
	if err != nil {
		t.Fatal(err)
	}
	stored, err := os.ReadFile(path)
	if err != nil {
		t.Fatal(err)
	}
	if bytes.Contains(stored, []byte(original)) || bytes.Contains(stored, []byte(code)) {
		t.Fatal("le mot de passe ou le code est enregistré en clair")
	}
	if _, err := setPassword(path, replacement, replacement, "", true); err == nil {
		t.Fatal("la configuration ne doit pas écraser un verrou existant")
	}
	if err := verifyPassword(path, original); err != nil {
		t.Fatal(err)
	}
	if err := verifyPassword(path, replacement); err == nil {
		t.Fatal("un mot de passe incorrect a été accepté")
	}
	if _, err := setPassword(path, replacement, replacement, "AAAA", false); err == nil {
		t.Fatal("un code de récupération incorrect a été accepté")
	}
	rotated, err := setPassword(path, replacement, replacement, code, false)
	if err != nil || rotated == code {
		t.Fatalf("échec de la rotation du code : %v", err)
	}
	if err := verifyPassword(path, replacement); err != nil {
		t.Fatal(err)
	}
	if err := verifyPassword(path, original); err == nil {
		t.Fatal("l’ancien mot de passe fonctionne encore")
	}
	if _, err := setPassword(path, original, original, code, false); err == nil {
		t.Fatal("l’ancien code fonctionne encore")
	}
}
