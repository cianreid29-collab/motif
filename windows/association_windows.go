package main

import (
	"fmt"
	"os"

	"golang.org/x/sys/windows"
	"golang.org/x/sys/windows/registry"
)

const projectClass = "MOTIF.Project"

func registerProjectAssociation() error {
	executable, err := os.Executable()
	if err != nil {
		return err
	}
	const classes = `Software\Classes\`
	entries := []struct{ path, name, value string }{
		{projectClass, "", "Projet MOTIF"},
		{projectClass + `\DefaultIcon`, "", fmt.Sprintf(`"%s",0`, executable)},
		{projectClass + `\shell\open\command`, "", fmt.Sprintf(`"%s" "%%1"`, executable)},
	}

	extension, err := registry.OpenKey(registry.CLASSES_ROOT, ".motif", registry.QUERY_VALUE)
	if err == nil {
		current, _, readErr := extension.GetStringValue("")
		extension.Close()
		if readErr != nil && readErr != registry.ErrNotExist {
			return readErr
		}
		if current == "" {
			entries = append(entries, struct{ path, name, value string }{".motif", "", projectClass})
		}
	} else if err == registry.ErrNotExist {
		entries = append(entries, struct{ path, name, value string }{".motif", "", projectClass})
	} else {
		return err
	}

	changed := false
	for _, entry := range entries {
		key, _, err := registry.CreateKey(registry.CURRENT_USER, classes+entry.path, registry.QUERY_VALUE|registry.SET_VALUE)
		if err != nil {
			return err
		}
		current, _, readErr := key.GetStringValue(entry.name)
		if readErr != nil || current != entry.value {
			err = key.SetStringValue(entry.name, entry.value)
			changed = true
		}
		key.Close()
		if err != nil {
			return err
		}
	}
	key, _, err := registry.CreateKey(registry.CURRENT_USER, classes+`.motif\OpenWithProgids`, registry.QUERY_VALUE|registry.SET_VALUE)
	if err != nil {
		return err
	}
	if _, _, err = key.GetValue(projectClass, nil); err == registry.ErrNotExist {
		err = key.SetStringValue(projectClass, "")
		changed = true
	}
	key.Close()
	if changed {
		const associationChanged = 0x08000000
		windows.NewLazySystemDLL("shell32.dll").NewProc("SHChangeNotify").Call(associationChanged, 0, 0, 0)
	}
	return err
}
