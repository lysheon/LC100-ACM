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
| 🐍 **9 Languages, 2 Modes** | Python, JavaScript, TypeScript, C++, C, Rust, Java, Go and Swift — each with Core Code and ACM modes. Drafts are saved per problem, language and mode. |
| ✍️ **Smart Editor** | Completes only identifiers already present in the file. Arrow keys to choose, Tab / Enter to accept, Esc to close. Includes diagnostics, auto-indent, bracket matching and a Python debugger. |
| 🖥️ **Workbench** | Resizable split panes and console, self-test, official submission, submission history, practice & exam modes. Responsive layout and dark theme. |
| 📖 **Full Solutions** | “Show full solution” provides top-3 LeetCode voted posts, in-site derivations, walkthroughs, pitfalls, complexity comparisons and reference code. |
| 📝 **Notes & Review** | Per-problem notes. Failed submissions auto-enter the mistake set with 3-round review scheduling. Notes survive removal from the set, and legacy mistake notes merge into notes. |
| ☁️ **Accounts & Sync** | Personal dashboard, submission heatmap, history, cross-device sync and backups after sign-in. |

> Hot100 organizes 100 problems into 17 topics. CodeTop ranks 121 problems by interview frequency with company filters. Both lists share the same progress, notes and mistake-review state for each problem.

---

## 🚀 Quick Start

### 🪟 Windows Desktop App

Double-click `LC100-ACM.exe` to open the hosted practice app with your existing account. Internet required; it prefers an Edge or Chrome app window.
[⬇️ Download Windows desktop app](https://github.com/lysheon/LC100-ACM/releases/latest/download/LC100-ACM.exe)

To build the launcher from source, run `.\desktop\build.ps1` in PowerShell at the repo root. The generated `desktop\dist\LC100-ACM.exe` is standalone.

The web app and launcher share the [Hot100 logo](frontend/src/assets/hot100.svg). After editing the SVG, run `node scripts/generate-icon.mjs` (with Edge installed) to regenerate `desktop/lc100.ico`, then rebuild the launcher.

### 💻 Local Development

Recommended Node.js 22 (verified on 20.15). Run from the repository root.

```bash
npm ci
npm run dev
```

`npm ci` generates shared modules and the problem index. Dev mode serves Vite HMR, accounts and judging from a single Node process. Opens [http://127.0.0.1:8940/](http://127.0.0.1:8940/), trying ports up to 8960; use the URL printed in the terminal.

`npm start` builds and runs the production build. If already built, `node backend/src/server.js 8940` reuses it on a given port. Press Ctrl+C to stop.

### 🧭 Where to Start

| Task | Entry |
| --- | --- |
| 🎨 UI, editor, styles | [frontend/src](frontend/src/) |
| 🔌 APIs, accounts, database | [backend/src](backend/src/) |
| ⚖️ Judge, runners, language templates | [judge](judge/) and [shared](shared/) |
| ➕ Add or edit problems | [Problem authoring guide](docs/problem-authoring.md) |
| 🏗️ Directory layout, checks, packaging & rollback | [Architecture](docs/architecture.md) |

Run `npm run check` after changes. Use `npm run hooks:install` to enable the pre-commit hook. Full regression: `npm test` and `npm run validate`; toolchain requirements are in the architecture doc.

---

## 📁 Project Structure

```text
.
├── frontend/                # Web app (Vite)
│   ├── index.html
│   └── src/
│       ├── main.js          # Entry
│       ├── router/          # Routing & page transitions
│       ├── pages/           # Home, problem, login, mistakes, profile
│       ├── components/      # Topbar, command palette, solutions, submission list
│       ├── editor/          # Monaco integration, completion & indent
│       ├── services/        # Account & data APIs
│       ├── store/           # Theme, split state, etc.
│       ├── styles/          # Base, components, layout, responsive, themes
│       ├── utils/           # Markdown & HTML helpers
│       └── assets/          # Icons
├── backend/                 # Node.js server
│   └── src/
│       ├── server.js        # HTTP entry & static assets
│       ├── routes/          # Accounts, assets, judge routes
│       ├── services/        # Accounts & judge queue
│       ├── middleware/      # HTTP helpers, login rate-limit
│       ├── database/        # SQLite & account storage
│       └── config/          # Data dir config
├── judge/                   # Judge engine
│   ├── engine/              # Test/submit flow, codec, templates, verdicts
│   ├── languages/           # C/C++/Go/Java/JS/TS/Python/Rust/Swift drivers
│   ├── comparators/         # Output comparison rules
│   ├── runners/             # Local, remote & browser transport
│   └── sandbox/             # gVisor sandbox entry & client
├── shared/                  # Shared across frontend, backend & judge
│   ├── languages.ts         # Language definitions (compiled to .js)
│   ├── judge-contract.ts    # Judge request/result contract (compiled to .js)
│   └── records/             # Drafts, submissions, progress, review, backup
├── problems/                # Problem bank
│   ├── catalog/             # Per-problem dirs: statement, cases, solutions, templates
│   ├── collections/         # Hot100 & CodeTop list definitions
│   ├── rankings/            # CodeTop frequency snapshot
│   └── index.js             # Problem index & lazy loading
├── scripts/                 # Index/ranking/solution updates, icons, validation, packaging
├── tests/                   # Account, judge, data, release & browser regression tests
├── deploy/                  # systemd, Nginx, gVisor configs & release script
├── desktop/                 # Windows launcher source & build script
├── docs/                    # Architecture & problem authoring docs
├── tools/                   # Legacy-path shims: serve.js / sandbox-entry.js
└── .github/workflows/       # CI checks, build & auto deploy
```

See [Architecture](docs/architecture.md) for boundaries, checks and release/rollback workflow.

---

## ⚙️ Configuration

### 1. 🧠 Editor & Browser Python

Monaco Editor 0.52.2 and Pyodide 0.28.2 load from `vendor/` first, falling back to jsDelivr. If loading fails, a Tab-aware textarea is used. Run `npm run fetch-vendor` to pre-download for offline use.

### 2. ⚖️ Local & Unified Judging

The local server runs all 9 languages via `/api/judge`; install only what you need. On Windows it also searches `.toolchains/w64devkit/bin`, `.toolchains/go/bin` and `.toolchains/rust/bin`.

| Language | Modes | Local Toolchain |
| --- | --- | --- |
| 🐍 Python | Core, ACM | Python 3 (`python` on Windows, `python3` elsewhere) |
| 🟨 JavaScript | Core, ACM | Node.js |
| 🔷 TypeScript | Core, ACM | TypeScript 5.9.3 from `npm ci`, type-checked as ES2022 then run by Node.js |
| ⚔️ C++ | Core, ACM | `g++`, C++17 |
| 🔧 C | Core, ACM | `gcc`, C17 |
| 🦀 Rust | Core, ACM | `rustc`, Edition 2021, stdlib only |
| ☕ Java | Core, ACM | JDK 17+ `javac` and `java` |
| 🐹 Go | Core, ACM | `go` with stdlib |
| 🦅 Swift | Core, ACM | `swiftc` and Foundation |

#### 📦 Languages & Stdlib

Core mode follows the [LeetCode environment](https://support.leetcode.com/hc/en-us/articles/360011833974-What-are-the-environments-for-the-programming-languages); implement only the given function or class. ACM mode follows [Nowcoder written-test style](https://hr.nowcoder.com/article/486): submit a full program with your own I/O. Dependencies vary by test; the table below is the unified baseline.

| Language | Available in Core | Prefilled in ACM Editor |
| --- | --- | --- |
| ⚔️ C++ | Common stdlib + `using namespace std;`, including `vector`, `string`, `function`, `unordered_map`, `sort`, etc. | `<iostream>` and `using namespace std;` |
| 🔧 C | `stdio.h`, `stdlib.h`, `stdbool.h`, `stddef.h`, `ctype.h`, `stdint.h`, `limits.h`, `string.h`, `math.h` | `stdio.h` |
| ☕ Java | `java.util.*` | `java.io.*` and `java.util.*` |
| 🐍 Python | `List`, `Optional`, `Counter`, `defaultdict`, `deque`, `heapq`, `bisect`, `math`, `cache`, etc. | `import sys` |
| 🟨 JavaScript / 🔷 TypeScript | Language built-ins | `const fs = require('node:fs');` |
| 🐹 Go | Built-in types and problem node types | `bufio`, `os`, buffered `in`/`out`, flush on exit |
| 🦀 Rust | Std prelude, plus `Rc`/`RefCell` per signature | `use std::io::{self, Read};` |
| 🦅 Swift | Prefilled `import Foundation` | `import Foundation` |

In Core mode, C/C++/Java/Python common imports are injected by the judge. Rust/Swift core imports and all ACM prefills live in the editor — re-add them if deleted. Add any other libraries yourself. Self-test and submission follow the same rules.

The judge builds linked-list/tree inputs and validates in-place edits and node references. C array returns need `returnSize` (and `returnColumnSizes` for 2D). Rust uses `Box` for plain lists and `Rc<RefCell<_>>` for cycles or shared nodes.

For self-test, pass a JSON array of arguments, e.g. `[[2,7,11,15],9]` for Two Sum. Design problems use `[operations, params]`, e.g. `[["MinStack","push","top"],[[],[3],[]]]`.

ACM mode includes input-format comments and a program entry. JS/TS use Node.js stdin and support `require` and top-level `import`: read via `const data = fs.readFileSync(0, 'utf8')` (with the prefilled `fs` declaration) and print via `console.log`. TypeScript compiles once per submission and reuses the result across test cases.

Existing drafts keep their text. New or actively reset drafts load the new templates; reset clears the current draft. Legacy JS/TS ACM drafts can still use `input`; click “Legacy input · Switch” to keep the code and move to stdin.

On a static server only, Python, plain JS core and legacy JS ACM can fall back to in-browser execution. Node modules or stdin require the local judge service or the hosted site. `?judge=remote` sends C/C++/Rust/Java/Go/Swift code and input to Judge0, then Wandbox on failure. TypeScript always uses the local/site judge.

ACM self-test and official submission share the same comparison rules. A single trailing newline is optional (`4` and `4\n` both pass). Newlines between lines and extra blank lines still matter. Problems 4 and 295 accept integers or equivalent decimals for the median.

#### 🕘 Submission History

- “Submission history” at the bottom of the problem page lists official submissions for that problem. The profile page version can search by problem ID and title. Both filter by verdict, language and mode, 20 per page.
- Click a record to view the code at the time, timestamp, verdict, available runtime and passed-case count. Practice mode records the first failing case or error message. Exam submissions don't save hidden cases, and exam mode doesn't reveal failure cases from practice history.
- “Compare draft” uses the draft for the same problem, language and answer mode. Viewing and copying don't change the editor. Only “Load into editor” after confirmation replaces the draft; it can be undone with Ctrl/Cmd + Z in Monaco.
- Up to 200 recent official submissions are kept per problem. Self-tests and manual reviews aren't counted. The cumulative submission count is unaffected by the detail limit. Legacy records without saved source can't be recovered and show “No code”.
- Backups include historical code by default. If over 5 MiB, uncheck “Include history” to export without source code and failure details. “Merge” keeps newer submissions after the backup and deduplicates by ID. “Replace” overwrites current records with the backup. Export files contain personal answers — store them safely.

#### 🔄 Updating CodeTop

The problem bank reads the public [CodeTop](https://codetop.cc/home/) frequency snapshot from `problems/rankings/codetop.js`, matching by LeetCode ID and English slug (CodeTop's “手撕快速排序” maps to LC 912 “Sort an Array”). Company lists show only problems recorded for that company. Ties sort by ID ascending. The overall list uses the source site's overall frequency. The snapshot date is shown; no third-party API is called at runtime.

Run `npm run update:codetop` to refresh the snapshot. The script pages through with throttling and keeps the old file if company data is abnormal or the overall list doesn't fully cover Hot 100. Then run `npm run test:practice` to verify ordering and data integrity.

#### 🔗 Top-Voted Solutions

Run `npm run update:solutions` to refresh `problems/catalog/<id>-<slug>/references.json`. It uses LeetCode CN's `MOST_UPVOTE` ordering, keeps official editorials, verifies ownership by ID and slug, and checks three per problem, descending votes and globally unique article IDs. The snapshot is replaced only if all checks pass. The page shows the update date; solutions load only local data and visit LeetCode only when an article link is clicked.

### 3. 👤 Accounts & Data Backup

- Guests can browse the problem bank. Entering a problem or the mistake set redirects to `#/login` to sign in or create an account. Registration can migrate legacy guest records still kept in the browser.
- Records are stored at `LC100-ACM/accounts.sqlite3` in the OS app-data directory (Windows: `%LOCALAPPDATA%\LC100-ACM`). Passwords are stored using per-account salt + scrypt. Signing into the same service in another browser restores progress and drafts. Click the topbar username for the `#/profile` dashboard (change password / sign out).
- After sign-in, the topbar provides a backup button to export the current account's data. To back up the whole account database, stop the service first and copy the database directory. Use `LC100_DATA_DIR` to override the storage location.
- Local judging runs code as the system user running the service. Account isolation is intended for trusted users sharing a local machine. Exposing compile/run to untrusted users requires an isolated execution sandbox.

#### 🌐 Multi-user Deployment

Nginx terminates HTTPS and proxies to `lc100-web` on loopback. Accounts and records live at `/var/lib/lc100-acm/accounts.sqlite3`; app releases live in `/opt/lc100-acm/releases/`. Trusted origins are configured in `/etc/lc100-acm/site.env` as `LC100_PUBLIC_ORIGINS` (comma-separated for multiple HTTPS origins).

Hosted judging requires sign-in. Each submission launches an isolated gVisor sandbox over a Unix socket, loading only the toolchain and the submission. The sandbox has no network, is limited to 1 CPU core, 640 MiB RAM and 125 s max execution. Use `systemctl status lc100-web lc100-judge.socket lc100-certificate.timer` to check the site, judge socket and certificate renewal. Service configs are in `deploy/`.

The release script syncs the sandbox entry and shared modules. Read [Release & Rollback](docs/architecture.md#发布与回滚) before deploying.

---

## ⌨️ Shortcuts

| Shortcut | Action |
| --- | --- |
| `Ctrl + K` / `⌘ + K` | Open global command palette to search problems |
| `Ctrl + Enter` / `⌘ + Enter` | Run judge on the problem page |
| `Alt + ←` / `Alt + →` | Previous / next problem in the current list queue |
| `Esc` | Close command palette, right drawer or left directory |

---

## 📄 License & Disclaimer

- Project code is licensed under the [MIT License](./LICENSE). See [THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md) for third-party components.
- Problem lists and statements are for personal algorithm study and interview prep only; not affiliated with or endorsed by LeetCode.
