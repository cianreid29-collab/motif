package main

import (
	"bytes"
	"crypto/pbkdf2"
	"crypto/sha256"
	"encoding/hex"
	"os"
	"path/filepath"
	"regexp"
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
	if !regexp.MustCompile(`^[0-9]{8}$`).MatchString(code) {
		t.Fatalf("format inattendu du code : %q", code)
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

func TestLegacyRecoveryCode(t *testing.T) {
	path := filepath.Join(t.TempDir(), "atelier.lock")
	const original = "mot-de-passe-initial"
	const replacement = "mot-de-passe-remplace"
	salt := bytes.Repeat([]byte{0x42}, saltSize)
	oldCode := bytes.Repeat([]byte{0xac}, saltSize)
	password, err := pbkdf2.Key(sha256.New, original, salt, iterations, digestSize)
	if err != nil {
		t.Fatal(err)
	}
	digest := sha256.Sum256(oldCode)
	if err := os.WriteFile(path, append(append(salt, password...), digest[:]...), 0600); err != nil {
		t.Fatal(err)
	}
	if err := verifyPassword(path, original); err != nil {
		t.Fatal(err)
	}
	code, err := setPassword(path, replacement, replacement, hex.EncodeToString(oldCode), false)
	if err != nil || !regexp.MustCompile(`^[0-9]{8}$`).MatchString(code) {
		t.Fatalf("échec de la migration du code : %v", err)
	}
	if err := verifyPassword(path, replacement); err != nil {
		t.Fatal(err)
	}
}

func TestChangeWorkshopCredentials(t *testing.T) {
	path := filepath.Join(t.TempDir(), "atelier.lock")
	const original = "mot-de-passe-initial"
	const replacement = "mot-de-passe-remplace"

	if _, err := setPassword(path, original, original, "", true); err != nil {
		t.Fatal(err)
	}
	if err := verifyCredentials(path, initialUsername, original); err != nil {
		t.Fatal(err)
	}
	code, err := setCredentials(path, "prof-musique", replacement, replacement, "", false, true)
	if err != nil {
		t.Fatal(err)
	}
	if err := verifyCredentials(path, "prof-musique", replacement); err != nil {
		t.Fatal(err)
	}
	if err := verifyCredentials(path, initialUsername, replacement); err == nil {
		t.Fatal("l’ancien identifiant fonctionne encore")
	}
	if _, err := setCredentials(path, "prof-musique", original, original, code, false, false); err != nil {
		t.Fatal(err)
	}
	if err := verifyCredentials(path, "prof-musique", original); err != nil {
		t.Fatal(err)
	}
}
