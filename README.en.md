# 🧩 LC100 · LeetCode Hot100 / CodeTop

[![License](https://img.shields.io/badge/License-MIT-22c55e.svg)](./LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-22-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Vite](https://img.shields.io/badge/Vite-6.4-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
![Languages](https://img.shields.io/badge/Languages-9-3b82f6)
![Problems](https://img.shields.io/badge/Problems-121-f59e0b)

[简体中文](README.md) | **English**

> 🎯 An interview-focused algorithm practice platform with 9 languages, dual-mode judging (Core & ACM), solution walkthroughs, mistake review, and cross-device sync.

---

## ✨ Features

| Feature | Description |
| --- | --- |
| 🐍 **9 Languages, 2 Modes** | Python, JavaScript, TypeScript, C++, C, Rust, Java, Go and Swift, each with Core Code and ACM modes. Drafts are saved per problem, language and mode. |
| ✍️ **Smart Editor** | Completes only identifiers already present in the file; includes diagnostics, auto-indent, bracket matching and a Python debugger. |
| 🖥️ **Workbench** | Resizable panes and console, self-test, official submission, submission history, practice & exam modes; responsive layout and dark theme. |
| 📖 **Full Solutions** | Top-voted LeetCode posts, in-site derivations, walkthroughs, pitfalls, complexity comparisons and reference code. |
| 📝 **Notes & Review** | Per-problem notes; failed submissions auto-enter the mistake set with 3-round review scheduling. |
| ☁️ **Accounts & Sync** | Personal dashboard, submission heatmap, history, cross-device sync and backups. |

> Hot100 organizes 100 problems into 17 topics. CodeTop ranks 121 problems by interview frequency with company filters. Both lists share progress, notes and mistake-review state.

---

## 🚀 Quick Start

### 🪟 Windows Launcher

`LC100-ACM.exe` is a lightweight launcher: double-click it to open the hosted practice site in an Edge or Chrome app window and continue with your account. **It is not an offline desktop client and requires internet.**
[⬇️ Download Windows launcher](https://github.com/lysheon/LC100-ACM/releases/latest/download/LC100-ACM.exe)

To build from source, run `.\desktop\build.ps1` in PowerShell at the repo root. The output `desktop\dist\LC100-ACM.exe` is standalone.

### 💻 Local Development

Recommended Node.js 22 (verified on 20.15). Run from the repo root:

```bash
npm ci
npm run dev
```

`npm ci` generates shared modules and the problem index. Dev mode serves Vite HMR, accounts and judging from one Node process. Opens [http://127.0.0.1:8940/](http://127.0.0.1:8940/) (tries ports up to 8960; use the URL printed in the terminal).

`npm start` builds and runs production. If already built, `node backend/src/server.js 8940` reuses it on a given port. Press Ctrl+C to stop.

### 🧭 Where to Start

| Task | Entry |
| --- | --- |
| 🎨 UI, editor, styles | [frontend/src](frontend/src/) |
| 🔌 APIs, accounts, database | [backend/src](backend/src/) |
| ⚖️ Judge, runners, language templates | [judge](judge/) and [shared](shared/) |
| ➕ Add or edit problems | [Problem authoring guide](docs/problem-authoring.md) |
| 🏗️ Layout, checks, packaging & rollback | [Architecture](docs/architecture.md) |

Run `npm run check` after changes; use `npm run hooks:install` to enable the pre-commit hook. Full regression: `npm test` and `npm run validate`.

---

## 📁 Project Structure

```text
.
├── frontend/          # Web app: Vite, router, pages, editor, styles
├── backend/           # Node.js server: APIs, accounts, SQLite, judge queue
├── judge/             # Judge engine: engine, language drivers, comparators, runners, sandbox
├── shared/            # Shared: language definitions, judge contract, practice records
├── problems/          # Problem bank: catalog, collections, rankings snapshots
├── scripts/           # Index generation, list/solution updates, icons, validation, packaging
├── tests/             # Account, judge, data, release & browser regression tests
├── deploy/            # systemd, Nginx, gVisor configs & release script
├── desktop/           # Windows launcher source & build script
├── docs/              # Architecture & problem authoring docs
├── tools/             # Legacy-path shims: serve.js / sandbox-entry.js
└── .github/workflows/ # CI checks, build & auto deploy
```

See [Architecture](docs/architecture.md) for directory boundaries and development conventions.

---

## ⚖️ Judging & Languages

Supports Python, JavaScript, TypeScript, C++, C, Rust, Java, Go and Swift in both Core and ACM modes. Toolchain requirements, starter templates, stdlib presets and comparison rules are documented in [Languages & Judging](docs/architecture.md#语言与判题说明).

Monaco and Pyodide load from `vendor/` first, falling back to jsDelivr; run `npm run fetch-vendor` to pre-download them for offline use.

---

## 👤 Accounts & Data

- Guests can browse; sign in to sync progress, drafts, notes and mistakes. Data is stored at `LC100-ACM/accounts.sqlite3` in the OS app-data directory (override with `LC100_DATA_DIR`); passwords use per-account salt + scrypt.
- Export backups from the topbar (optionally excluding historical code). The profile page supports changing password and signing out.
- Local judging runs code as the service user and is intended for trusted shared environments; see [Deployment & Rollback](docs/architecture.md#发布与回滚) for hosted setup and sandbox config.

---

## 📄 License & Disclaimer

- Project code is licensed under the [MIT License](./LICENSE). See [THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md) for third-party components.
- Problem lists and statements are for personal algorithm study and interview prep only; not affiliated with or endorsed by LeetCode.
