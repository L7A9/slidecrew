# SlideCrew

A local-first desktop presentation agent that turns natural language prompts into complete presentations on an infinite canvas.

Built with **Tauri** (Rust), **React**, **TypeScript**, **Tailwind CSS**, and **tldraw**.

## Features

- **Natural Language Input** — Type what you want and watch the deck build in real-time
- **Agent Pipeline** — Intent → Research → Structure → Content → Design → Canvas (6 specialized agents)
- **Infinite Canvas** — Presentations as tldraw Frame shapes, fully editable
- **4 Built-in Themes** — Corporate, Minimal, Creative, Dark
- **Multiple Export Formats** — PPTX, PDF, .tldr (native format)
- **Presentation Mode** — Full-screen slide navigation with arrow keys
- **Human-in-the-Loop** — Pause at each stage to review and edit
- **Local-First** — All processing on-device. No cloud, no telemetry.
- **LLM Agnostic** — Works with Ollama, LM Studio, vLLM, or any OpenAI-compatible endpoint
- **SQLite Persistence** — Settings and presentations saved to local database

## Prerequisites

- [Node.js](https://nodejs.org/) 18+
- [Rust](https://rustup.rs/) (for Tauri desktop shell)
- System dependencies for Tauri (see below)

### Linux

```bash
sudo apt-get install -y libwebkit2gtk-4.1-dev libgtk-3-dev libsoup-3.0-dev \
  libjavascriptcoregtk-4.1-dev libayatana-appindicator3-dev librsvg2-dev libssl-dev
```

### macOS

```bash
xcode-select --install
```

### Windows

Visual Studio Build Tools + WebView2 (included in Windows 10+).

## Quick Start

```bash
# Install dependencies
npm install

# Run in development mode
npm run tauri dev
```

This opens the native Tauri window. Type a prompt in the command bar at the bottom to generate a presentation.

## Usage

1. **Type a prompt** — e.g., "5-slide pitch deck for an AI gardening app called PlantWhisper"
2. **Watch agents work** — the status panel on the right shows progress
3. **Edit on canvas** — slides appear as tldraw Frame shapes; edit text, move things around
4. **Present** — click the monitor icon in the toolbar for fullscreen presentation mode
5. **Export** — click the download icon to export as PPTX, PDF, or .tldr

## Architecture

```
src/
├── agents/          # CrewAI-style agent orchestration
│   ├── Agent.ts     # Base agent class
│   ├── Crew.ts      # Task orchestrator with pause/resume/cancel
│   ├── IntentAgent.ts
│   ├── ResearchAgent.ts
│   ├── StructureAgent.ts
│   ├── ContentAgent.ts
│   ├── DesignAgent.ts
│   ├── TldrawAgent.ts
│   ├── ExportAgent.ts
│   └── PresentationCrew.ts  # Full pipeline wiring
├── components/      # React UI
│   ├── MainEditor.tsx
│   ├── CommandBar.tsx
│   ├── AgentPanel.tsx
│   ├── Toolbar.tsx
│   ├── SettingsWindow.tsx
│   ├── PresentationMode.tsx
│   └── ExportDialog.tsx
├── lib/             # Core utilities
│   ├── llm.ts       # OpenAI-compatible LLM client
│   ├── db.ts        # SQLite persistence
│   ├── themes.ts    # Design tokens
│   ├── slide-masters.ts  # Layout system
│   └── fallback-content.ts  # Built-in content generator
├── store/           # Zustand state management
└── workers/         # Web Workers
```

## Configuration

Click the gear icon in the toolbar to configure:

- **LLM Provider** — Base URL, API key, model, temperature, max tokens
- **Defaults** — Slide count, theme, narrative arc, language
- **Advanced** — Agent verbosity, human-in-the-loop gates

Without an LLM configured, the app generates content from built-in templates.

## Tech Stack

| Layer | Technology |
|---|---|
| Desktop Shell | Tauri (Rust) |
| Frontend | React + TypeScript + Tailwind CSS |
| Canvas | tldraw SDK v2 |
| State | Zustand |
| LLM Client | Custom fetch (OpenAI-compatible) |
| Database | SQLite (tauri-plugin-sql) |
| PPTX Export | pptxgenjs |
| PDF Export | printpdf (Rust) |
