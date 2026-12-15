# SysForge

Datenschutzkonforme, komplett offline-fähige Open-Source-Desktop-Toolbox für Sysadmin-, Networking-, Coding- und Desktop-Utilities.

## Architektur & Datenschutz

- **Desktop-Plattform**: Tauri v2 + React 19 + TypeScript (Strict Mode) + Vite + Tailwind CSS v4.
- **100 % Offline**: Alle Icons (`lucide-react`) und Schriftarten (`@fontsource/inter`, `@fontsource/jetbrains-mono`) sind lokal gebündelt. Strikte CSP ohne externe Domains.
- **RAM-only für Eingaben**: Sensible Tool-Eingaben (Passwörter, Keys, JWTs, Zertifikate, JSON/YAML-Configs, Diff-Texte, Hashes) bleiben ausschließlich im flüchtigen RAM-State und werden niemals persistiert.
- **Lokale UI-Präferenzen**: Nur Theme (Dark/Light), Startseiten-Layout, Sidebar-Status, angepinnte Tool-IDs und optionaler UI-Zoom werden lokal gespeichert.
- **Adaptive Viewport Scaling**: Automatische `rem`-Skalierung (`12.5px`–`16.5px` je nach Fenstergröße) plus optionaler Fein-Zoom (`Strg + +` / `Strg + -` / `Strg + 0`).

## Enthaltene Tools (14 Offline-Tools in 4 Kategorien)

1. **Networking**: IPv4 Subnet / CIDR Calculator · Common Ports & Protocols · Bandwidth & Transfer Time
2. **Sysadmin & Linux**: Linux Chmod Calculator · Cron Expression Parser · Secure Password & Token Generator · X.509 / PEM Certificate Inspector
3. **Coding & Data**: JWT Decoder & Inspector · JSON / YAML Formatter & Validator · Hash & Checksum Generator (Text & Datei) · Base64 & URL Encoder/Decoder
4. **Desktop & Utilities**: Storage & Byte Unit Converter (SI vs. IEC) · Unix Timestamp & ISO-8601 Converter · Text & Config Diff Viewer (Text & Datei)

## Tastenkürzel

- `Strg + K` / `Cmd + K`: Command Palette (Schnellsuche)
- `Esc`: Zurück zur Übersicht
- `Strg + +` / `Strg + -` / `Strg + 0`: UI-Zoom +5 % / -5 % / Auto
- `Strg + Shift + Entf`: Alle flüchtigen Tool-Eingaben im RAM leeren

## Entwicklung & Build

```bash
npm install
npm run typecheck     # TypeScript Strict Mode Prüfung
npm test              # Vitest Unit-Tests
npm run build         # Frontend-Produktions-Build
npm run tauri:dev     # Startet die Tauri v2 Desktop-App im Dev-Modus
npm run tauri:build   # Baut den nativen Tauri v2 Desktop-Installer
```
