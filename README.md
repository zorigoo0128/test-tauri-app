# Rust + Tauri + React + shadcn/ui

A minimal desktop app starter using:

- **Tauri v2** (Rust backend)
- **React + TypeScript** (frontend)
- **Vite** (dev/build tooling)
- **Tailwind CSS + shadcn/ui-style components**

## Project structure

```text
.
├── src/
│   ├── components/ui/    # all shadcn/ui components (radix-luma style)
│   ├── hooks/            # hooks used by the components
│   ├── lib/              # cn() helper, code highlighter
│   ├── pages/            # Overview, Tasks, Assistant, Settings, Components
│   ├── App.tsx           # sidebar, header, command palette
│   └── main.tsx          # theme, tooltip and toast providers
└── src-tauri/            # Tauri / Rust backend (src/lib.rs has the commands)
```

The app is a showcase that uses every shadcn/ui component. Data table, date picker
and typography are compositions, as in the shadcn docs. The deprecated Toast and
legacy Form are covered by Sonner and Field + React Hook Form.

## Prerequisites

Install these first:

- [Node.js](https://nodejs.org/) (or another JS package manager)
- [Rust toolchain](https://rustup.rs/) (`rustc`, `cargo`)
- Tauri system dependencies for your OS: https://tauri.app/start/prerequisites/

## Run (development)

```bash
# install frontend deps
npm install

# run the desktop app (starts Vite + Tauri)
npm run tauri dev
```

## Build

```bash
npm run tauri build
```

## CI builds

`.github/workflows/build-macos.yml` builds installers on every push to `main`, or on
demand from the Actions tab. Download them from the run's **Artifacts**:

| Artifact | Files |
| --- | --- |
| `macos-apple-silicon` | `.dmg` |
| `windows-x64` | `.msi`, `.exe` (NSIS setup) |
| `linux-x64` | `.deb`, `.rpm`, `.AppImage` |

The installers are not code-signed, so macOS and Windows warn before opening them.

## How it works

- The greet card in `src/pages/overview.tsx` calls `invoke("greet", { name })`.
- The Rust command `greet` is defined in `src-tauri/src/lib.rs`.
- Styling uses Tailwind CSS 4; theme tokens are in `src/index.css`.

## Notes

- Node.js 20.19 or newer is required.
- The `src-tauri/icons/` files are placeholders. Replace them before shipping.
- Chart, task and chat content is sample data.
