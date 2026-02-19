# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

UIGen is an AI-powered React component generator with live preview. Users describe components in natural language; Claude generates them in real-time using a virtual file system (no disk I/O). Supports both authenticated users (persistent SQLite storage) and anonymous users (browser localStorage).

## Commands

```bash
# Initial setup (install deps, generate Prisma client, run migrations)
npm run setup

# Development (with Turbopack)
npm run dev

# Build for production
npm run build

# Lint
npm run lint

# Run all tests
npm run test

# Run a single test file
npx vitest run src/components/chat/__tests__/ChatInterface.test.tsx

# Reset database (destructive)
npm run db:reset
```

All `npm run` commands internally use `NODE_OPTIONS='--require ./node-compat.cjs'` — this Node compatibility shim is required for the bundler.

## Environment

- `ANTHROPIC_API_KEY` (optional) — if absent, a mock provider returns static demo components instead of calling Claude.

## Architecture

### Data Flow

```
User Chat Input
  → useChat hook (Vercel AI SDK) → POST /api/chat
  → Claude API (or Mock Provider in src/lib/provider.ts)
  → Tool calls: str_replace_editor / file_manager
  → FileSystemContext (in-memory VirtualFileSystem)
  → CodeEditor (Monaco) + PreviewFrame (sandboxed iframe)
```

### Key Directories

- `src/app/` — Next.js App Router pages and the `/api/chat` route (AI endpoint)
- `src/components/chat/` — Chat UI; `ChatInterface.tsx` drives the `useChat` hook
- `src/components/editor/` — Monaco editor wrapper and virtual file tree
- `src/components/preview/` — `PreviewFrame.tsx`: sandboxed iframe that runs generated components
- `src/lib/contexts/` — `file-system-context.tsx` and `chat-context.tsx` manage global state
- `src/lib/tools/` — Zod-validated tool definitions (`str_replace_editor`, `file_manager`) passed to Claude
- `src/lib/prompts/` — System prompt telling Claude to generate Tailwind-styled React components
- `src/lib/transform/` — Babel Standalone transforms JSX → JS in the browser for the preview
- `src/actions/` — Server Actions for auth (`signUp`, `signIn`, `getUser`) and project CRUD
- `prisma/` — SQLite schema; `messages` and `data` fields store JSON strings

### Virtual File System

`src/lib/file-system.ts` implements an in-memory tree. The AI writes all generated code here via tool calls. The root entry point is always `/App.jsx`. Local imports use the `@/` alias.

### Preview Iframe

`PreviewFrame.tsx` uses Babel Standalone to compile JSX, creates blob URLs for local modules, builds a dynamic import map pointing to `esm.sh` for external libraries, then renders into a sandboxed iframe (`allow-scripts allow-same-origin allow-forms`).

### Authentication

JWT sessions in HTTP-only cookies (7-day expiry). Passwords hashed with bcrypt. On sign-in, any anonymous work (tracked in localStorage via `src/lib/anon-work-tracker.ts`) is migrated to a persistent project.

### Mock Provider

When `ANTHROPIC_API_KEY` is missing, `src/lib/provider.ts` returns a mock that simulates tool calls producing a static Counter/Form/Card component. Max 4 steps in mock mode vs. 40 in normal mode.

## Tech Stack

- **Framework**: Next.js 15 (App Router) + React 19
- **Styling**: Tailwind CSS v4
- **AI**: Vercel AI SDK v4 + `@ai-sdk/anthropic`
- **Database**: Prisma ORM + SQLite
- **Editor**: Monaco Editor (`@monaco-editor/react`)
- **UI Primitives**: Radix UI (via Shadcn/UI, New York theme, Lucide icons)
- **Testing**: Vitest + jsdom + React Testing Library
- **Path alias**: `@/` → `src/`

## Testing Conventions

Tests live in `__tests__/` subdirectories alongside the code they test. Use `npx vitest run <path>` to run a specific file.
