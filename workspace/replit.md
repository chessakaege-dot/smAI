# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **AI**: Google Gemini API via Replit AI Integrations

## Applications

### şmAI (`artifacts/shmai`)
A full-stack AI chat application using Gemini API.
- **Features**: Responsive design (mobile + desktop), blue/green theme, streaming AI responses, conversation history, GitHub push button
- **Frontend**: React + Vite + TailwindCSS + framer-motion + react-markdown
- **Preview path**: `/`

## Structure

```text
artifacts-monorepo/
├── artifacts/              # Deployable applications
│   ├── api-server/         # Express API server
│   └── shmai/              # şmAI React frontend
├── lib/                    # Shared libraries
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   ├── db/                 # Drizzle ORM schema + DB connection
│   └── integrations-gemini-ai/  # Gemini AI integration
├── scripts/                # Utility scripts
├── pnpm-workspace.yaml     # pnpm workspace
├── tsconfig.base.json      # Shared TS options
├── tsconfig.json           # Root TS project references
└── package.json            # Root package
```

## API Routes

- `GET /api/healthz` - Health check
- `GET /api/gemini/conversations` - List all conversations
- `POST /api/gemini/conversations` - Create a new conversation
- `GET /api/gemini/conversations/:id` - Get conversation with messages
- `DELETE /api/gemini/conversations/:id` - Delete a conversation
- `GET /api/gemini/conversations/:id/messages` - List messages
- `POST /api/gemini/conversations/:id/messages` - Send message (SSE streaming)
- `POST /api/github/push` - Push code to GitHub

## Environment Variables

- `DATABASE_URL`, `PGHOST`, `PGPORT`, `PGUSER`, `PGPASSWORD`, `PGDATABASE` - PostgreSQL
- `AI_INTEGRATIONS_GEMINI_BASE_URL` - Gemini API base URL (auto-provisioned)
- `AI_INTEGRATIONS_GEMINI_API_KEY` - Gemini API key (auto-provisioned)
- `SESSION_SECRET` - Session secret

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` which sets `composite: true`. The root `tsconfig.json` lists all packages as project references.

## Root Scripts

- `pnpm run build` — runs `typecheck` first, then recursively runs `build` in all packages that define it
- `pnpm run typecheck` — runs `tsc --build --emitDeclarationOnly` using project references
