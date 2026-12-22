# Rust + Tauri + React + shadcn/ui

A minimal desktop app starter using:

- **Tauri v2** (Rust backend)
- **React + TypeScript** (frontend)
- **Vite** (dev/build tooling)
- **Tailwind CSS + shadcn/ui-style components**

## Project structure

```text
.
├── src/                  # React frontend
│   ├── components/ui/    # shadcn/ui-style components (Button, Card, Input)
│   ├── lib/utils.ts      # cn() helper
│   ├── App.tsx           # Example UI calling a Rust command
│   └── main.tsx
├── src-tauri/            # Tauri / Rust backend
│   ├── src/lib.rs        # Tauri commands
│   ├── src/main.rs       # Desktop entrypoint
│   └── tauri.conf.json   # Tauri config
├── package.json
└── vite.config.ts
```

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

## How it works

- The UI in `src/App.tsx` collects a name and calls `invoke("greet", { name })`.
- The Rust command `greet` is defined in `src-tauri/src/lib.rs` and registered in the Tauri builder.
- Styling uses Tailwind with shadcn/ui theme tokens (`src/index.css`, `tailwind.config.js`).
- Reusable UI components live in `src/components/ui/`.

## Notes

- The `src-tauri/icons/` files are placeholders. Replace them with real app icons before shipping.
- To add more shadcn/ui components, use the shadcn CLI or copy component source into `src/components/ui/` and install any required dependencies.
