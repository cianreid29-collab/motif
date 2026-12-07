package main

import (
	"crypto/pbkdf2"
	"crypto/rand"
	"crypto/sha256"
	"crypto/subtle"
	"encoding/hex"
	"errors"
	"fmt"
	"os"
	"path/filepath"
	"strings"
)

const saltSize = 16
const digestSize = 32
const iterations = 600000
const recordSize = saltSize + 2*digestSize

func readLock(path string) ([]byte, error) {
	record, err := os.ReadFile(path)
	if err != nil || len(record) != recordSize {
		return nil, errors.New("Le verrou Atelier est inaccessible. Vérifie le profil Windows utilisé.")
	}
	return record, nil
}

func verifyPassword(path, password string) error {
	if len(password) > 1024 {
		return errors.New("Le mot de passe est trop long.")
	}
	record, err := readLock(path)
	if err != nil {
		return err
	}
	derived, err := pbkdf2.Key(sha256.New, password, record[:saltSize], iterations, digestSize)
	if err != nil {
		return err
	}
	if subtle.ConstantTimeCompare(derived, record[saltSize:saltSize+digestSize]) != 1 {
		return errors.New("Mot de passe incorrect.")
	}
	return nil
}

func setPassword(path, password, confirmation, recovery string, create bool) (string, error) {
	if len([]rune(password)) < 8 || len(password) > 1024 {
		return "", errors.New("Choisis un mot de passe d’au moins 8 caractères et de 256 caractères maximum.")
	}
	if password != confirmation {
		return "", errors.New("Les deux mots de passe doivent être identiques.")
	}
	if !create {
		record, err := readLock(path)
		if err != nil {
			return "", err
		}
		code, err := hex.DecodeString(strings.ReplaceAll(strings.TrimSpace(recovery), "-", ""))
		if err != nil || len(code) != saltSize {
			return "", errors.New("Le code de récupération est incorrect.")
		}
		digest := sha256.Sum256(code)
		if subtle.ConstantTimeCompare(digest[:], record[saltSize+digestSize:]) != 1 {
			return "", errors.New("Le code de récupération est incorrect.")
		}
	}

	salt := make([]byte, saltSize)
	code := make([]byte, saltSize)
	if _, err := rand.Read(salt); err != nil {
		return "", err
	}
	if _, err := rand.Read(code); err != nil {
		return "", err
	}
	derived, err := pbkdf2.Key(sha256.New, password, salt, iterations, digestSize)
	if err != nil {
		return "", err
	}
	digest := sha256.Sum256(code)
	record := append(append(salt, derived...), digest[:]...)
	if err := writeLock(path, record, create); err != nil {
		return "", err
	}
	encoded := strings.ToUpper(hex.EncodeToString(code))
	return strings.Join([]string{encoded[:8], encoded[8:16], encoded[16:24], encoded[24:]}, "-"), nil
}

func writeLock(path string, record []byte, create bool) error {
	// Write the complete record before replacing the old password on reset.
	temp, err := os.CreateTemp(filepath.Dir(path), "atelier-*.lock")
	if err != nil {
		return fmt.Errorf("Impossible de préparer le verrou Atelier : %w", err)
	}
	defer os.Remove(temp.Name())
	_, writeErr := temp.Write(record)
	if err := errors.Join(writeErr, temp.Close()); err != nil {
		return fmt.Errorf("Impossible d’enregistrer le verrou Atelier : %w", err)
	}
	if create {
		// A hard link only succeeds when no other instance has set the lock.
		if err := os.Link(temp.Name(), path); err != nil {
			if errors.Is(err, os.ErrExist) {
				return errors.New("Le verrou est déjà configuré. Ferme cette fenêtre et rouvre MOTIF.")
			}
			return fmt.Errorf("Impossible de créer le verrou Atelier : %w", err)
		}
		return nil
	}
	if err := os.Rename(temp.Name(), path); err != nil {
		return fmt.Errorf("Impossible de mettre à jour le verrou Atelier : %w", err)
	}
	return nil
}
