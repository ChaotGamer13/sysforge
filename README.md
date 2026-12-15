[![Language: English](https://img.shields.io/badge/Language-English-blue.svg)](README.md) [![Sprache: Deutsch](https://img.shields.io/badge/Sprache-Deutsch-lightgrey.svg)](README.de.md)

# SysForge

**SysForge** is a privacy-first, 100% offline open-source desktop toolbox built with **Tauri v2**, **React 19**, **TypeScript (Strict Mode)**, and **Tailwind CSS v4** for sysadmin, networking, coding, and desktop utility workflows.

---

## Privacy & Security Principles

- **100% Offline Execution**: Zero telemetry, no analytics, no update pings, and no external CDNs or network requests. All icons (`lucide-react`) and fonts (`Inter`, `JetBrains Mono`) are bundled locally, enforced by a strict Content Security Policy.
- **Volatile RAM-Only Tool State**: Sensitive inputs (passwords, API tokens, JWTs, X.509 certificates, JSON/YAML configs, hashes, diff files) stay strictly in volatile memory and are never written to `localStorage` or disk. Press `Ctrl + Shift + Delete` (or click **RAM leeren** in the statusbar) to immediately wipe all active tool inputs.
- **Minimal Local UI Preferences**: Only non-sensitive interface settings (Dark/Light theme, active frontpage layout, pinned tool IDs, sidebar state, and optional UI zoom factor) are saved locally.

---

## Categories & Included Tools (14 Offline Utilities)

| Category | Tools |
| :--- | :--- |
| **Networking** | • **IPv4 Subnet / CIDR Calculator** (network, broadcast, subnet/wildcard mask, host range, usable hosts, binary view)<br>• **Common Ports & Protocols** (searchable offline TCP/UDP port reference)<br>• **Bandwidth & Transfer Time** (file size, link speed, protocol overhead, throughput) |
| **Sysadmin & Linux** | • **Linux Chmod Calculator** (interactive Owner/Group/Others + Setuid/Setgid/Sticky ↔ octal & symbolic)<br>• **Cron Expression Parser** (syntax validation, human-readable schedule, next run timestamps)<br>• **Password & Token Generator** (Web Crypto API `crypto.getRandomValues`, hex tokens, Shannon entropy)<br>• **X.509 / PEM Certificate Inspector** (local ASN.1 DER parser for `.pem`/`.crt` text or file drop: Subject, Issuer, SANs, validity, SHA-256 fingerprint) |
| **Coding & Data** | • **JWT Decoder & Inspector** (local Base64URL Header/Payload decoding, algorithm, `iat`/`nbf`/`exp` timestamps & validity badge)<br>• **JSON / YAML Formatter & Validator** (pretty-print, minify, syntax validation, JSON ↔ YAML conversion)<br>• **Hash & Checksum Generator** (SHA-1, SHA-256, SHA-512 for text or local files via drag & drop + expected hash check)<br>• **Base64 & URL Encoder/Decoder** (UTF-8 safe, optional RFC 4648 URL-safe Base64) |
| **Desktop & Utilities** | • **Storage & Byte Converter** (Decimal SI `KB–PB` vs. Binary IEC `KiB–PiB` & bits)<br>• **Unix Timestamp & ISO-8601** (live Unix clock, auto-detect seconds/ms ↔ UTC & local time)<br>• **Text & Config Diff Viewer** (side-by-side line diff with text or file drag & drop) |

---

## Usability & Ergonomics

- **Switchable Frontpage Layouts**: Toggle directly in the top toolbar between **Categories** (clean overview + pinned strip), **All Tools** (compact explorer rows grouped by category), and **Pinned Dashboard** (quick-start inline workspace for pinned favorites).
- **Tool Pinning & Reordering**: Pin any tool from its row or header bar and reorder favorites via arrow buttons or drag & drop.
- **Command Palette (`Ctrl + K` / `Cmd + K`)**: Instant keyboard search across tool names, categories, and keywords; press `Esc` to return to the overview.
- **Adaptive Viewport Scaling**: Automatically scales the `rem`-based UI (`12.5px`–`16.5px`) to window width and height, with optional fine zoom (`Ctrl + +`, `Ctrl + -`, `Ctrl + 0`) and a statusbar scale toggle.

---

## Portable Editions

Pre-built portable releases (alongside standard installers and `SHA256SUMS.txt`) are published on the [GitHub Releases](https://github.com/ChaotGamer13/sysforge/releases) page:

- **Windows (`SysForge_<version>_windows-x64-portable.zip`)**: Extract and run `sysforge.exe` directly without installation. If launched from a read-only drive, UI preferences automatically fall back to volatile in-memory state.
- **Linux (`SysForge_<version>_linux-x86_64.AppImage`)**: Make executable and run directly:
  ```bash
  chmod +x SysForge_*_linux-x86_64.AppImage
  ./SysForge_*_linux-x86_64.AppImage
  ```
- **macOS (`SysForge_<version>_macos-universal-portable.zip`)**: Extract `SysForge.app` (Universal Apple Silicon + Intel). Because open-source builds are currently unsigned, clear the Gatekeeper quarantine attribute before first launch:
  ```bash
  xattr -cr SysForge.app
  ```

---

## Development & Build

### Prerequisites
- Node.js 20+ & npm
- Rust toolchain (`rustup` / `cargo`) and platform WebView/C++ build dependencies for Tauri v2

### Commands

```bash
# Install dependencies
npm install

# Run frontend typecheck and Vitest unit tests
npm run typecheck
npm test

# Start the Tauri v2 desktop app in development mode
npm run tauri:dev

# Build production desktop installers (Windows / Linux)
npm run tauri:build
```

---

## License

Licensed under the [MIT License](LICENSE).
