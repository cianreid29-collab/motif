package main

import (
	"crypto/pbkdf2"
	"crypto/rand"
	"crypto/sha256"
	"crypto/subtle"
	"encoding/hex"
	"errors"
	"fmt"
	"math/big"
	"os"
	"path/filepath"
	"strings"
)

const saltSize = 16
const digestSize = 32
const iterations = 600000
const legacyRecordSize = saltSize + 2*digestSize
const numericRecordSize = legacyRecordSize + 1
const numericVersion = 1
const initialUsername = "admin"
const initialPassword = "admin1"

func readLock(path string) ([]byte, error) {
	record, err := os.ReadFile(path)
	valid := len(record) == legacyRecordSize || len(record) >= numericRecordSize && record[legacyRecordSize] == numericVersion &&
		(len(record) == numericRecordSize || validUsername(string(record[numericRecordSize:])))
	if err != nil || !valid {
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

func validUsername(username string) bool {
	return username != "" && len(username) <= 128 && strings.TrimSpace(username) == username
}

func verifyCredentials(path, username, password string) error {
	record, err := readLock(path)
	if err != nil {
		return err
	}
	expected := initialUsername
	if len(record) > numericRecordSize {
		expected = string(record[numericRecordSize:])
	}
	if username != expected {
		return errors.New("Identifiant ou mot de passe incorrect.")
	}
	return verifyPassword(path, password)
}

func setPassword(path, password, confirmation, recovery string, create bool) (string, error) {
	return setCredentials(path, initialUsername, password, confirmation, recovery, create, false)
}

// authenticated permits changing credentials after the current password was verified.
func setCredentials(path, username, password, confirmation, recovery string, create, authenticated bool) (string, error) {
	if !validUsername(username) {
		return "", errors.New("Choisis un identifiant valide de 128 octets maximum.")
	}
	if len([]rune(password)) < 8 || len(password) > 1024 {
		return "", errors.New("Choisis un mot de passe d’au moins 8 caractères et de 256 caractères maximum.")
	}
	if password != confirmation {
		return "", errors.New("Les deux mots de passe doivent être identiques.")
	}
	if !create && !authenticated {
		record, err := readLock(path)
		if err != nil {
			return "", err
		}
		digest, err := recoveryDigest(record, recovery)
		if err != nil {
			return "", err
		}
		if subtle.ConstantTimeCompare(digest, record[saltSize+digestSize:legacyRecordSize]) != 1 {
			return "", errors.New("Le code de récupération est incorrect.")
		}
	}

	salt := make([]byte, saltSize)
	if _, err := rand.Read(salt); err != nil {
		return "", err
	}
	number, err := rand.Int(rand.Reader, big.NewInt(100000000))
	if err != nil {
		return "", err
	}
	code := fmt.Sprintf("%08d", number.Int64())
	derived, err := pbkdf2.Key(sha256.New, password, salt, iterations, digestSize)
	if err != nil {
		return "", err
	}
	digest, err := numericRecoveryDigest(salt, code)
	if err != nil {
		return "", err
	}
	record := append(append(append(salt, derived...), digest...), numericVersion)
	if username != initialUsername {
		record = append(record, username...)
	}
	if err := writeLock(path, record, create); err != nil {
		return "", err
	}
	return code, nil
}

func recoveryDigest(record []byte, recovery string) ([]byte, error) {
	code := strings.ReplaceAll(strings.TrimSpace(recovery), "-", "")
	if len(record) == legacyRecordSize {
		decoded, err := hex.DecodeString(code)
		if err != nil || len(decoded) != saltSize {
			return nil, errors.New("Le code de récupération est incorrect.")
		}
		digest := sha256.Sum256(decoded)
		return digest[:], nil
	}
	return numericRecoveryDigest(record[:saltSize], code)
}

func numericRecoveryDigest(salt []byte, code string) ([]byte, error) {
	if len(code) != 8 || strings.ContainsFunc(code, func(c rune) bool { return c < '0' || c > '9' }) {
		return nil, errors.New("Le code de récupération doit contenir 8 chiffres.")
	}
	// Give short codes a separate, salted derivation with the same work factor as passwords.
	recoverySalt := append([]byte("MOTIF-recovery:"), salt...)
	return pbkdf2.Key(sha256.New, code, recoverySalt, iterations, digestSize)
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
