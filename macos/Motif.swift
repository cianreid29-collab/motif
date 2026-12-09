import AppKit
import WebKit

final class MotifApp: NSObject, NSApplicationDelegate, WKUIDelegate, WKNavigationDelegate, WKDownloadDelegate {
    private struct SaveTarget {
        let folder: URL
        let stagingFile: URL
        let destination: URL
    }

    private let files = FileManager.default
    private var window: NSWindow!
    private var workshop: URL!
    private var pendingProject: URL?
    private var workshopReady = false
    private var saves: [ObjectIdentifier: SaveTarget] = [:]

    func applicationDidFinishLaunching(_ notification: Notification) {
        let app = NSApplication.shared
        let mainMenu = NSMenu()
        let appItem = NSMenuItem()
        let appMenu = NSMenu()
        appMenu.addItem(withTitle: "Quitter MOTIF", action: #selector(NSApplication.terminate(_:)), keyEquivalent: "q")
        appItem.submenu = appMenu
        mainMenu.addItem(appItem)

        let editItem = NSMenuItem()
        let editMenu = NSMenu(title: "Édition")
        editMenu.addItem(withTitle: "Couper", action: Selector("cut:"), keyEquivalent: "x")
        editMenu.addItem(withTitle: "Copier", action: Selector("copy:"), keyEquivalent: "c")
        editMenu.addItem(withTitle: "Coller", action: Selector("paste:"), keyEquivalent: "v")
        editMenu.addItem(withTitle: "Tout sélectionner", action: Selector("selectAll:"), keyEquivalent: "a")
        editItem.submenu = editMenu
        mainMenu.addItem(editItem)
        app.mainMenu = mainMenu

        guard let index = Bundle.main.url(forResource: "index", withExtension: "html", subdirectory: "Atelier") else {
            showError("L’atelier est absent de MOTIF.app.")
            app.terminate(nil)
            return
        }
        workshop = index
        let configuration = WKWebViewConfiguration()
        configuration.preferences.isElementFullscreenEnabled = true
        let view = WKWebView(frame: .zero, configuration: configuration)
        view.uiDelegate = self
        view.navigationDelegate = self
        window = NSWindow(
            contentRect: NSRect(x: 0, y: 0, width: 1280, height: 850),
            styleMask: [.titled, .closable, .miniaturizable, .resizable],
            backing: .buffered,
            defer: false
        )
        window.isReleasedWhenClosed = false
        window.title = "MOTIF"
        window.contentView = view
        window.center()
        window.makeKeyAndOrderFront(nil)
        app.activate(ignoringOtherApps: true)
        view.loadFileURL(index, allowingReadAccessTo: index.deletingLastPathComponent())
    }

    func application(_ application: NSApplication, open urls: [URL]) {
        guard let project = urls.first(where: { $0.isFileURL && $0.pathExtension.lowercased() == "motif" }) else { return }
        pendingProject = project
        openPendingProject()
    }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        workshopReady = webView.url == workshop
        openPendingProject()
    }

    private func openPendingProject() {
        guard workshopReady, let project = pendingProject,
              let view = window?.contentView as? WKWebView, view.url == workshop else { return }
        pendingProject = nil
        do {
            let data = try Data(contentsOf: project, options: .mappedIfSafe)
            view.callAsyncJavaScript("""
                const bytes = Uint8Array.from(atob(data), character => character.charCodeAt(0));
                const files = new DataTransfer();
                files.items.add(new File([bytes], name, {type: 'application/json'}));
                const input = document.getElementById('load');
                input.files = files.files;
                input.dispatchEvent(new Event('change'));
                """, arguments: ["data": data.base64EncodedString(), "name": project.lastPathComponent],
                in: nil, in: .page) { result in
                if case .failure(let error) = result {
                    self.showError("Impossible d’ouvrir ce projet MOTIF.", error)
                }
            }
        } catch {
            showError("Impossible de lire ce projet MOTIF.", error)
        }
    }

    func applicationShouldTerminateAfterLastWindowClosed(_ sender: NSApplication) -> Bool { true }

    func webView(_ webView: WKWebView, runOpenPanelWith parameters: WKOpenPanelParameters,
                 initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping ([URL]?) -> Void) {
        let panel = NSOpenPanel()
        panel.allowsMultipleSelection = parameters.allowsMultipleSelection
        panel.canChooseDirectories = parameters.allowsDirectories
        panel.beginSheetModal(for: window) { response in
            completionHandler(response == .OK ? panel.urls : nil)
        }
    }

    func webView(_ webView: WKWebView, runJavaScriptAlertPanelWithMessage message: String,
                 initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping () -> Void) {
        let alert = makeAlert(message)
        alert.beginSheetModal(for: window) { _ in completionHandler() }
    }

    func webView(_ webView: WKWebView, runJavaScriptConfirmPanelWithMessage message: String,
                 initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping (Bool) -> Void) {
        let alert = makeAlert(message)
        alert.addButton(withTitle: "Annuler")
        alert.beginSheetModal(for: window) { response in
            completionHandler(response == .alertFirstButtonReturn)
        }
    }

    func webView(_ webView: WKWebView, runJavaScriptTextInputPanelWithPrompt prompt: String,
                 defaultText: String?, initiatedByFrame frame: WKFrameInfo,
                 completionHandler: @escaping (String?) -> Void) {
        let alert = makeAlert(prompt)
        alert.addButton(withTitle: "Annuler")
        let field = NSTextField(string: defaultText ?? "")
        field.frame.size = NSSize(width: 320, height: 24)
        alert.accessoryView = field
        alert.window.initialFirstResponder = field
        alert.beginSheetModal(for: window) { response in
            completionHandler(response == .alertFirstButtonReturn ? field.stringValue : nil)
        }
    }

    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        let url = action.request.url
        if action.shouldPerformDownload && url?.scheme == "blob" {
            decisionHandler(.download)
        } else if url?.standardizedFileURL == workshop.standardizedFileURL {
            decisionHandler(.allow)
        } else if action.targetFrame?.isMainFrame == false,
                  ["about", "blob"].contains(url?.scheme ?? "") {
            decisionHandler(.allow)
        } else {
            decisionHandler(.cancel)
        }
    }

    func webView(_ webView: WKWebView, navigationAction: WKNavigationAction,
                 didBecome download: WKDownload) {
        download.delegate = self
    }

    func download(_ download: WKDownload, decideDestinationUsing response: URLResponse,
                  suggestedFilename: String, completionHandler: @escaping (URL?) -> Void) {
        let panel = NSSavePanel()
        panel.nameFieldStringValue = suggestedFilename
        panel.canCreateDirectories = true
        panel.beginSheetModal(for: window) { result in
            guard result == .OK, let destination = panel.url else {
                completionHandler(nil)
                return
            }
            // WebKit requires a fresh destination. Stage beside the final file
            // so that replacing an existing project never deletes it up front.
            let folder = destination.deletingLastPathComponent()
                .appendingPathComponent(".motif-\(UUID().uuidString)", isDirectory: true)
            do {
                try self.files.createDirectory(at: folder, withIntermediateDirectories: false)
                let stagingFile = folder.appendingPathComponent(destination.lastPathComponent)
                self.saves[ObjectIdentifier(download)] = SaveTarget(
                    folder: folder, stagingFile: stagingFile, destination: destination
                )
                completionHandler(stagingFile)
            } catch {
                completionHandler(nil)
                self.showError("Impossible de préparer l’enregistrement.", error)
            }
        }
    }

    func downloadDidFinish(_ download: WKDownload) {
        guard let target = saves.removeValue(forKey: ObjectIdentifier(download)) else { return }
        defer { try? files.removeItem(at: target.folder) }
        do {
            if files.fileExists(atPath: target.destination.path) {
                _ = try files.replaceItemAt(target.destination, withItemAt: target.stagingFile)
            } else {
                try files.moveItem(at: target.stagingFile, to: target.destination)
            }
        } catch {
            showError("Impossible d’enregistrer le fichier.", error)
        }
    }

    func download(_ download: WKDownload, didFailWithError error: Error, resumeData: Data?) {
        guard let target = saves.removeValue(forKey: ObjectIdentifier(download)) else { return }
        try? files.removeItem(at: target.folder)
        showError("L’enregistrement a échoué.", error)
    }

    private func makeAlert(_ message: String) -> NSAlert {
        let alert = NSAlert()
        alert.messageText = message
        alert.addButton(withTitle: "OK")
        return alert
    }

    private func showError(_ message: String, _ error: Error? = nil) {
        let alert = makeAlert(message)
        alert.alertStyle = .warning
        alert.informativeText = error?.localizedDescription ?? ""
        if let window {
            alert.beginSheetModal(for: window)
        } else {
            alert.runModal()
        }
    }
}

let app = NSApplication.shared
let delegate = MotifApp()
app.delegate = delegate
app.setActivationPolicy(.regular)
app.run()
