package main

import (
	"crypto/rand"
	_ "embed"
	"encoding/base64"
	"encoding/hex"
	"fmt"
	"html"
	"net/url"
	"os"
	"path/filepath"
	"runtime"
	"strings"
	"time"

	webview "github.com/jchv/go-webview2"
	"golang.org/x/sys/windows"
)

const title = "MOTIF"

//go:embed accueil.html
var home string

//go:embed web/assets/brand/pwa-192.png
var logo []byte

func main() {
	runtime.LockOSThread()
	if err := run(); err != nil {
		message(err.Error())
	}
}

func run() error {
	// A locked-down Windows profile can still use the atelier and its File menu.
	_ = registerProjectAssociation()
	var project string
	if len(os.Args) > 1 && strings.EqualFold(filepath.Ext(os.Args[1]), ".motif") {
		absolute, err := filepath.Abs(os.Args[1])
		if err != nil {
			return err
		}
		project = absolute
	}
	local, err := os.UserCacheDir()
	if err != nil {
		return fmt.Errorf("Le dossier local de Windows est inaccessible : %w", err)
	}
	data := filepath.Join(local, "MOTIF")
	if err := os.MkdirAll(data, 0700); err != nil {
		return fmt.Errorf("Impossible de préparer le dossier local de MOTIF : %w", err)
	}
	lockPath := filepath.Join(data, "atelier.lock")
	_, err = os.Stat(lockPath)
	newLock := os.IsNotExist(err)
	if err != nil && !newLock {
		return fmt.Errorf("Impossible de lire le verrou Atelier : %w", err)
	}

	window := webview.NewWithOptions(webview.WebViewOptions{
		DataPath:  filepath.Join(data, "WebView2"),
		AutoFocus: true,
		WindowOptions: webview.WindowOptions{
			Title: title, Width: 1080, Height: 760, Center: true, IconId: 1,
		},
	})
	if window == nil {
		return fmt.Errorf("Impossible d’ouvrir la fenêtre MOTIF. Vérifie que le composant Microsoft Edge WebView2 est disponible sur ce PC.")
	}
	defer window.Destroy()

	// Privileged bridges require the nonce from the embedded welcome page.
	// Student documents can only request a return to the welcome page.
	nonceBytes := make([]byte, 32)
	if _, err := rand.Read(nonceBytes); err != nil {
		return err
	}
	nonce := hex.EncodeToString(nonceBytes)
	chosen := false
	readyToOpen := false
	changingCredentials := false
	studentURL := ""
	recentPath := filepath.Join(data, "derniere-fiche.txt")
	recent, _ := os.ReadFile(recentPath)
	lastWorksheet := string(recent)
	showHome := func() {
		lockMode := "ouvrir"
		if newLock {
			lockMode = "initial"
		}
		lastName := ""
		if lastWorksheet != "" {
			if info, err := os.Stat(lastWorksheet); err == nil && info.Mode().IsRegular() {
				lastName = filepath.Base(lastWorksheet)
			}
		}
		window.SetTitle(title)
		window.SetHtml(strings.NewReplacer(
			"__NONCE__", nonce,
			"__LAST_WORKSHEET__", html.EscapeString(lastName),
			"__LOCK_MODE__", lockMode,
			"__LOGO__", base64.StdEncoding.EncodeToString(logo),
		).Replace(home))
	}
	if err := window.Bind("motifStudentMenuAvailable", func(url string) bool {
		return studentURL != "" && url == studentURL
	}); err != nil {
		return err
	}
	if err := window.Bind("motifReturnFromStudent", func(url string) {
		if studentURL == "" || studentURL != url {
			return
		}
		studentURL = ""
		window.Dispatch(func() {
			chosen, readyToOpen, changingCredentials = false, false, false
			showHome()
		})
	}); err != nil {
		return err
	}
	window.Init(`if (self === top) addEventListener('DOMContentLoaded', async () => {
		const url = location.href.split('#')[0];
		if (!await window.motifStudentMenuAvailable(url)) return;
		const host = document.createElement('div');
		const root = host.attachShadow({mode:'closed'});
		const toolbar = document.querySelector('.readerNav81');
		if (!toolbar) host.style.cssText = 'position:fixed;right:12px;top:12px;z-index:2147483647';
		root.innerHTML = '<style>:host{display:inline-flex;flex-wrap:wrap;gap:6px;align-items:center}button{padding:9px 14px;border:1px solid #d5cae7;border-radius:10px;background:#fff;color:#392364;font:600 14px system-ui;cursor:pointer;box-shadow:0 2px 8px #0003}[role=status]:not(:empty){background:#fff;color:#821b38;padding:5px;border-radius:6px}</style><button type="button" id="open">Ouvrir une fiche</button><button type="button" id="menu">← Menu MOTIF</button><small role="status"></small>';
		const open=root.getElementById('open'), menu=root.getElementById('menu');
		const status=root.querySelector('[role=status]');
		open.onclick=async()=>{
			open.disabled=menu.disabled=true;
			status.textContent='';
			try { await window.motifReplaceStudentDocument(url); }
			catch(error){ status.textContent=String(error); }
			finally { open.disabled=menu.disabled=false; }
		};
		menu.onclick=()=>window.motifReturnFromStudent(url);
		(toolbar || document.body).append(host);
	}, {once:true});`)
	navigate := func(path, mode string) {
		chosen = true
		window.Dispatch(func() {
			window.SetTitle(mode)
			window.Navigate(fileURL(path))
		})
	}
	openStudent := func(path string) error {
		originalPath := path
		if strings.EqualFold(filepath.Ext(path), ".motif") {
			var err error
			path, err = renderStudentProject(data, path)
			if err != nil {
				return err
			}
		}
		lastWorksheet = originalPath
		_ = os.WriteFile(recentPath, []byte(lastWorksheet), 0600)
		studentURL = fileURL(path)
		navigate(path, "MOTIF Élève")
		return nil
	}
	if err := window.Bind("motifReplaceStudentDocument", func(url string) error {
		if studentURL == "" || studentURL != url {
			return fmt.Errorf("Ce bouton est réservé à la vue Élève.")
		}
		path, err := studentDocument()
		if err != nil || path == "" {
			return err
		}
		return openStudent(path)
	}); err != nil {
		return err
	}
	if err := window.Bind("motifOpenStudent", func(key string, resume bool) error {
		if chosen || key != nonce {
			return fmt.Errorf("Rouvre MOTIF pour changer de mode.")
		}
		path := project
		var err error
		if resume {
			path = lastWorksheet
			if info, err := os.Stat(path); err != nil || !info.Mode().IsRegular() {
				return fmt.Errorf("La dernière fiche est introuvable. Utilise Ouvrir une fiche pour la retrouver.")
			}
		} else if path == "" {
			path, err = studentDocument()
		}
		if err != nil || path == "" {
			return err
		}
		project = ""
		return openStudent(path)
	}); err != nil {
		return err
	}
	windowMode := fullscreenWindow{handle: uintptr(window.Window())}
	workshopKey := ""
	type workshopFile struct {
		Data string `json:"data"`
		Name string `json:"name"`
	}
	var pendingWorkshopFile *workshopFile
	if err := window.Bind("motifTakeWorkshopFile", func(key string) *workshopFile {
		if workshopKey == "" || key != workshopKey {
			return nil
		}
		file := pendingWorkshopFile
		pendingWorkshopFile = nil
		return file
	}); err != nil {
		return err
	}
	if err := window.Bind("motifReturnFromWorkshop", func(key string) error {
		if workshopKey == "" || key != workshopKey {
			return fmt.Errorf("Le retour au menu est réservé à l’Atelier ouvert.")
		}
		if err := windowMode.set(false); err != nil {
			return err
		}
		workshopKey = ""
		pendingWorkshopFile = nil
		window.Dispatch(func() {
			chosen, readyToOpen, changingCredentials = false, false, false
			showHome()
		})
		return nil
	}); err != nil {
		return err
	}
	if err := window.Bind("motifWindowMode", func(key string, active bool) error {
		if workshopKey == "" || key != workshopKey {
			return fmt.Errorf("Le plein écran est réservé à l’Atelier.")
		}
		return windowMode.set(active)
	}); err != nil {
		return err
	}
	var nextTry time.Time
	if err := window.Bind("motifOpenWorkshop", func(key, action, username, password, confirm, recovery string) (string, error) {
		if chosen || key != nonce {
			return "", fmt.Errorf("Rouvre MOTIF pour changer de mode.")
		}
		if time.Now().Before(nextTry) {
			return "", fmt.Errorf("Réessaie dans un instant.")
		}
		username = strings.TrimSpace(username)
		if action == "initial" || action == "modifier" {
			var err error
			if newLock {
				if action != "initial" || username != initialUsername || password != initialPassword {
					err = fmt.Errorf("Identifiant ou mot de passe incorrect.")
				}
			} else {
				err = verifyCredentials(lockPath, username, password)
			}
			if err != nil {
				nextTry = time.Now().Add(time.Second)
				return "", err
			}
			changingCredentials = true
			return "configurer", nil
		}
		if action == "configurer" || action == "recuperer" {
			if action == "configurer" && !changingCredentials || action == "recuperer" && newLock {
				return "", fmt.Errorf("Déverrouille d’abord l’Atelier.")
			}
			code, err := setCredentials(lockPath, username, password, confirm, recovery, newLock, action == "configurer")
			if err != nil {
				nextTry = time.Now().Add(time.Second)
				return "", err
			}
			newLock, readyToOpen, changingCredentials = false, true, false
			return code, nil
		}
		if action != "continuer" || !readyToOpen {
			if action != "ouvrir" || newLock {
				return "", fmt.Errorf("Configure ou déverrouille d’abord l’Atelier.")
			}
			if err := verifyCredentials(lockPath, username, password); err != nil {
				nextTry = time.Now().Add(time.Second)
				return "", err
			}
		}
		readyToOpen = false
		path, err := workshopDocument(data)
		if err != nil {
			return "", err
		}
		target := fileURL(path)
		keyBytes := make([]byte, 32)
		if _, err := rand.Read(keyBytes); err != nil {
			return "", err
		}
		if project != "" {
			contents, err := os.ReadFile(project)
			if err != nil {
				return "", fmt.Errorf("Impossible de lire ce projet MOTIF : %w", err)
			}
			pendingWorkshopFile = &workshopFile{Data: base64.StdEncoding.EncodeToString(contents), Name: filepath.Base(project)}
			project = ""
		}
		workshopKey = hex.EncodeToString(keyBytes)
		window.Init(fmt.Sprintf(`if (self === top && location.href === %q) {
			const key = %q;
			window.motifSetWorkshopFullscreen = active => window.motifWindowMode(key, active);
			window.motifReturnToMenu = () => window.motifReturnFromWorkshop(key);
			window.addEventListener('DOMContentLoaded', async () => {
				const file = await window.motifTakeWorkshopFile(key);
				if (!file) return;
				const bytes = Uint8Array.from(atob(file.data), character => character.charCodeAt(0));
				const files = new DataTransfer();
				files.items.add(new File([bytes], file.name, {type: 'application/json'}));
				const input = document.getElementById('load');
				input.files = files.files;
				input.dispatchEvent(new Event('change'));
			}, {once:true});
		}`, target, workshopKey))
		navigate(path, "MOTIF Atelier")
		return "", nil
	}); err != nil {
		return err
	}
	showHome()
	window.Run()
	return nil
}

func fileURL(path string) string {
	path = filepath.ToSlash(path)
	if strings.HasPrefix(path, "//") {
		host, rest, _ := strings.Cut(strings.TrimPrefix(path, "//"), "/")
		return (&url.URL{Scheme: "file", Host: host, Path: "/" + rest}).String()
	}
	return (&url.URL{Scheme: "file", Path: "/" + path}).String()
}

func message(text string) {
	body, err := windows.UTF16PtrFromString(text)
	if err != nil {
		return
	}
	caption, _ := windows.UTF16PtrFromString(title)
	windows.MessageBox(0, body, caption, windows.MB_OK|windows.MB_ICONERROR)
}
