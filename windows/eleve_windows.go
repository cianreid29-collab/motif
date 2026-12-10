package main

import (
	"fmt"
	"os"
	"path/filepath"
	"runtime"
	"strings"
	"unsafe"

	"golang.org/x/sys/windows"
)

var dialogs = windows.NewLazySystemDLL("comdlg32.dll")

// These fields follow OPENFILENAMEW's native pointer alignment on 64-bit Windows.
type openFileName struct {
	size             uint32
	owner, instance  uintptr
	filter           *uint16
	customFilter     *uint16
	customFilterSize uint32
	filterIndex      uint32
	file             *uint16
	maxFile          uint32
	fileTitle        *uint16
	maxFileTitle     uint32
	initialDirectory *uint16
	title            *uint16
	flags            uint32
	fileOffset       uint16
	extensionOffset  uint16
	defaultExtension *uint16
	customData       uintptr
	hook             uintptr
	templateName     *uint16
	reserved         uintptr
	reservedSize     uint32
	flagsEx          uint32
}

func studentDocument() (string, error) {
	path, err := chooseWorksheet()
	if err != nil || path == "" {
		return "", err
	}
	path, err = filepath.Abs(path)
	if err != nil {
		return "", err
	}
	switch strings.ToLower(filepath.Ext(path)) {
	case ".motif", ".htm", ".html":
	default:
		return "", fmt.Errorf("Choisis la fiche élève au format .motif ou HTML exportée depuis MOTIF Atelier.")
	}
	info, err := os.Stat(path)
	if err != nil || !info.Mode().IsRegular() {
		return "", fmt.Errorf("Impossible d’ouvrir cette fiche. Vérifie qu’elle est décompressée et accessible sur ce PC.")
	}
	return path, nil
}

func chooseWorksheet() (string, error) {
	filter := windows.StringToUTF16("Fiches élève MOTIF (*.motif;*.html;*.htm)")
	filter = append(filter, windows.StringToUTF16("*.motif;*.html;*.htm")...)
	filter = append(filter, 0)
	caption, _ := windows.UTF16PtrFromString("MOTIF Élève — Ouvrir une fiche")
	file := make([]uint16, 32768)
	options := openFileName{
		filter: &filter[0], filterIndex: 1, file: &file[0],
		maxFile: uint32(len(file)), title: caption,
		flags: 0x00001000 | 0x00000800 | 0x00000008, // FILEMUSTEXIST, PATHMUSTEXIST, NOCHANGEDIR
	}
	options.size = uint32(unsafe.Sizeof(options))
	result, _, _ := dialogs.NewProc("GetOpenFileNameW").Call(uintptr(unsafe.Pointer(&options)))
	runtime.KeepAlive(&options)
	if result != 0 {
		return windows.UTF16ToString(file), nil
	}
	code, _, _ := dialogs.NewProc("CommDlgExtendedError").Call()
	if code != 0 {
		return "", fmt.Errorf("Impossible d’afficher le sélecteur de fiches (Windows %d).", code)
	}
	return "", nil
}
