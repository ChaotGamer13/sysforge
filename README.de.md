[![Language: English](https://img.shields.io/badge/Language-English-blue.svg)](README.md) [![Sprache: Deutsch](https://img.shields.io/badge/Sprache-Deutsch-lightgrey.svg)](README.de.md)

# SysForge

**SysForge** ist eine datenschutzkonforme, komplett offline-fähige Open-Source-Desktop-Toolbox auf Basis von **Tauri v2**, **React 19**, **TypeScript (Strict Mode)** und **Tailwind CSS v4** für Sysadmin-, Networking-, Coding- und Desktop-Workflows.

---

## Privacy- & Security-Prinzipien

- **100 % Offline-Betrieb**: Keine Telemetrie, keine Analytics, keine Update-Pings und keine externen CDNs oder Netzwerk-Requests. Alle Icons (`lucide-react`) und Schriftarten (`Inter`, `JetBrains Mono`) sind lokal gebündelt und durch eine strikte Content Security Policy abgesichert.
- **Flüchtiger RAM-State**: Sensible Eingaben (Passwörter, API-Tokens, JWTs, X.509-Zertifikate, JSON/YAML-Configs, Prüfsummen, Diff-Dateien) bleiben ausschließlich im flüchtigen Arbeitsspeicher und werden niemals in `localStorage` oder auf die Festplatte geschrieben. Mit `Strg + Shift + Entf` (oder über **RAM leeren** in der Statusleiste) werden alle aktiven Eingaben sofort bereinigt.
- **Minimale lokale UI-Präferenzen**: Nur unkritische Oberflächen-Einstellungen (Dark/Light-Theme, aktives Startseiten-Layout, angepinnte Tool-IDs, Sidebar-Zustand und optionaler UI-Zoom) werden lokal gespeichert.

---

## Enthaltene Kategorien & Tools (14 Offline-Werkzeuge)

| Kategorie | Tools |
| :--- | :--- |
| **Networking** | • **IPv4 Subnet / CIDR Calculator** (Netzwerkadresse, Broadcast, Subnetz-/Wildcard-Maske, Host-Range, nutzbare Hosts, Binäransicht)<br>• **Common Ports & Protocols** (durchsuchbare Offline-Referenz für TCP/UDP-Standardports)<br>• **Bandwidth & Transfer Time** (Dateigröße, Leitungsgeschwindigkeit, Protokoll-Overhead, Durchsatz) |
| **Sysadmin & Linux** | • **Linux Chmod Calculator** (interaktive Checkboxen für Owner/Group/Others + Setuid/Setgid/Sticky ↔ Oktal & Symbolisch)<br>• **Cron Expression Parser** (Syntax-Prüfung, Klartext-Beschreibung, nächste Ausführungszeiten)<br>• **Password & Token Generator** (Web Crypto API `crypto.getRandomValues`, Hex-Tokens, Entropie-Anzeige)<br>• **X.509 / PEM Certificate Inspector** (lokaler ASN.1-DER-Parser für `.pem`/`.crt`-Text oder Datei-Drop: Subject, Issuer, SANs, Gültigkeit, SHA-256-Fingerprint) |
| **Coding & Data** | • **JWT Decoder & Inspector** (lokale Base64URL-Dekodierung von Header/Payload, Algorithmus, `iat`/`nbf`/`exp`-Zeitstempel & Gültigkeits-Badge)<br>• **JSON / YAML Formatter & Validator** (Pretty-Print, Minify, Syntax-Prüfung, Konvertierung JSON ↔ YAML)<br>• **Hash & Checksum Generator** (SHA-1, SHA-256, SHA-512 für Text oder lokale Dateien per Drag & Drop + Soll-Hash-Vergleich)<br>• **Base64 & URL Encoder/Decoder** (UTF-8-sicher, optional RFC-4648 URL-safe Base64) |
| **Desktop & Utilities** | • **Storage & Byte Converter** (Dezimal SI `KB–PB` vs. Binär IEC `KiB–PiB` & Bits)<br>• **Unix Timestamp & ISO-8601** (Live-Unix-Uhr, automatische Erkennung Sekunden/ms ↔ UTC & Lokalzeit)<br>• **Text & Config Diff Viewer** (Side-by-Side-Zeilenvergleich per Texteingabe oder Datei-Drag-&-Drop) |

---

## Bedienung & Ergonomie

- **Flexible Startseiten-Layouts**: Direkt in der oberen Toolbar umschaltbar zwischen **Kategorien** (übersichtliche Kategorie-Liste + angepinnte Favoriten), **Alle Tools** (kompakte Explorer-Rows nach Kategorie gruppiert) und **Pinned-Dashboard** (Schnellstart-Ansicht für angepinnte Tools direkt auf der Startseite).
- **Tool-Pinning & Sortierung**: Jedes Tool lässt sich direkt anpinnen und über Pfeil-Buttons oder Drag & Drop sortieren.
- **Command Palette (`Strg + K` / `Cmd + K`)**: Schnelle Tastatursuche über Tool-Namen, Kategorien und Keywords; `Esc` führt zurück zur Übersicht.
- **Adaptive Viewport Scaling**: Automatische `rem`-Skalierung (`12.5px`–`16.5px`) passend zu Fensterbreite und -höhe, ergänzt um manuellen Fein-Zoom (`Strg + +`, `Strg + -`, `Strg + 0`) und Statusleisten-Umschalter.

---

## Portable Editions

Vorgefertigte Portable-Releases (zusätzlich zu Standard-Installern und `SHA256SUMS.txt`) stehen unter [GitHub Releases](https://github.com/ChaotGamer13/sysforge/releases) bereit:

- **Windows (`SysForge_<version>_windows-x64-portable.zip`)**: Entpacken und `sysforge.exe` direkt ohne Installation starten. Bei Start von einem schreibgeschützten Datenträger fallen UI-Präferenzen automatisch auf den flüchtigen RAM-Zustand zurück.
- **Linux (`SysForge_<version>_linux-x86_64.AppImage`)**: Ausführbar machen und direkt starten:
  ```bash
  chmod +x SysForge_*_linux-x86_64.AppImage
  ./SysForge_*_linux-x86_64.AppImage
  ```
- **macOS (`SysForge_<version>_macos-universal-portable.zip`)**: `SysForge.app` entpacken (Universal Apple Silicon + Intel). Da Open-Source-Builds aktuell nicht signiert sind, vor dem ersten Start das Gatekeeper-Quarantäne-Attribut entfernen:
  ```bash
  xattr -cr SysForge.app
  ```

---

## Entwicklung & Build

### Voraussetzungen
- Node.js 20+ & npm
- Rust-Toolchain (`rustup` / `cargo`) sowie die jeweiligen System-Build-Tools für Tauri v2

### Befehle

```bash
# Abhängigkeiten installieren
npm install

# TypeScript-Prüfung und Vitest-Unit-Tests ausführen
npm run typecheck
npm test

# Tauri-v2-Desktop-App im Entwicklungsmodus starten
npm run tauri:dev

# Produktions-Installer bauen (Windows / Linux)
npm run tauri:build
```

---

## Lizenz

Veröffentlicht unter der [MIT License](LICENSE).
