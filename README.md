# SysForge

Datenschutzkonforme, komplett offline-fähige Open-Source-Desktop-Toolbox für Sysadmin-, Networking-, Coding- und Desktop-Utilities.

## Architektur & Datenschutz

- **Desktop-Plattform**: Electron + React 19 + TypeScript (Strict Mode) + Vite + Tailwind CSS v4 (Fallback, da Rust/Cargo in der Build-Umgebung nicht installiert war).
- **100 % Offline**: Alle Icons (`lucide-react`) und Schriftarten (`@fontsource/inter`, `@fontsource/jetbrains-mono`) sind lokal gebündelt. Der Electron-Main-Prozess blockiert in Produktion jegliche ausgehenden Netzwerkverbindungen.
- **RAM-only für Eingaben**: Sensible Tool-Eingaben (Passwörter, Keys, JSON/YAML-Configs, Diff-Texte, Hashes) bleiben ausschließlich im flüchtigen RAM-State und werden niemals persistiert.
- **Lokale UI-Präferenzen**: Nur das Theme (Dark/Light), das gewählte Startseiten-Layout, der Sidebar-Status sowie die Liste angepinnter Tool-IDs werden lokal gespeichert.

## Enthaltene Tools (12 MVP-Tools in 4 Kategorien)

1. **Networking**: IPv4 Subnet / CIDR Calculator · Common Ports & Protocols · Bandwidth & Transfer Time
2. **Sysadmin & Linux**: Linux Chmod Calculator · Cron Expression Parser · Secure Password & Token Generator
3. **Coding & Data**: JSON / YAML Formatter & Validator · Hash & Checksum Generator (SHA-1/256/512) · Base64 & URL Encoder/Decoder
4. **Desktop & Utilities**: Storage & Byte Unit Converter (SI vs. IEC) · Unix Timestamp & ISO-8601 Converter · Text & Config Diff Viewer

## Startseiten-Layouts & Bedienung

- **Kategorien (Standard)**: Angepinnte Favoriten (optional) oben + 4 klare Kategorie-Karten darunter.
- **Alle Tools**: Alle Tools nach Kategorien gruppiert direkt per 1-Klick erreichbar.
- **Pinned-Dashboard**: Persönlicher Schnellzugriff mit eingebetteter Schnellstart-Ansicht direkt auf der Startseite.
- **Tastatur**: `Strg + K` / `Cmd + K` öffnet die Command Palette, `Esc` führt zurück zur Übersicht.

## Entwicklung & Build

```bash
npm install
npm run desktop:dev   # Startet Vite + Electron Desktop-App
npm run typecheck     # TypeScript Strict Mode Prüfung (Renderer + Electron)
npm run test          # Vitest Unit-Tests
npm run build         # Produktions-Build (Renderer + Electron)
npm run package:win   # Windows-Installer & Portable (electron-builder)
npm run package:linux # Linux AppImage & .deb (electron-builder)
```
