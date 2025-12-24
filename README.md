# Wedding Speech Coach

**Wedding Speech Coach** is a web application that helps users write and refine heartfelt, personalized wedding speeches. Whether you're a best man, maid of honor, parent, or close friend, the app guides you through crafting a memorable toast.

## Features

- **Text Wizard** — A guided, step-by-step questionnaire that collects key details and generates a polished draft
- **AI-Powered Generation** — Creates personalized speeches based on your inputs (role, anecdotes, tone, length)
- **Refinement Tools** — Shorten, add humor, adjust tone, or regenerate sections
- **Voice Read-Back** — Practice delivery with browser-based text-to-speech
- **Mobile-Responsive** — Works seamlessly across desktop, tablet, and mobile

---

## Quickstart

### 1. Install Dependencies

This project uses **pnpm** as the package manager:

```bash
pnpm install
```

If you don't have pnpm installed:
```bash
npm install -g pnpm
```

### 2. Generate TypeScript API Client

The app uses an OpenAPI contract ([contract/openapi.yaml](contract/openapi.yaml)) as the source of truth for API types. Generate the TypeScript client:

```bash
pnpm run gen:api
```

This creates type-safe API schemas in `lib/api/schema.ts`.

### 3. Configure Environment (Optional)

Copy the example environment file:

```bash
cp .env.example .env.local
```

Add your OpenAI API key if you want to use AI generation features:

```
OPENAI_API_KEY=sk-...
```

> **Note:** If no API key is provided, the app will run but AI features will return mock/fallback responses.

### 4. Start Development Server

```bash
pnpm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 5. Run Tests

```bash
pnpm run test
```

### 6. Build for Production

```bash
pnpm run build
```

---

## Available Scripts

| Script | Description |
|--------|-------------|
| `pnpm run dev` | Start the Next.js development server |
| `pnpm run build` | Build the production application |
| `pnpm run start` | Start the production server (after build) |
| `pnpm run lint` | Run ESLint to check code quality |
| `pnpm run test` | Run tests with Vitest |
| `pnpm run gen:api` | Generate TypeScript types from OpenAPI contract |

---

## Project Structure

```
Speech App/
├── PRD.md                    # Product requirements document
├── DESIGN_BRIEF.md           # UI/UX design specifications
├── AGENTS.md                 # AI agent guardrails and rules
├── contract/
│   └── openapi.yaml          # API contract (source of truth)
├── app/                      # Next.js App Router pages
├── components/               # React components
├── lib/                      # Shared utilities and API client
│   ├── api/                  # Generated API schemas
│   └── server/               # Server-side utilities (LLM client)
├── public/                   # Static assets
└── tests/                    # Test files
```

---

## Regenerating the Typed API Client

The OpenAPI contract at [contract/openapi.yaml](contract/openapi.yaml) is the **single source of truth** for all API endpoints and types.

**When to regenerate:**
- After modifying `contract/openapi.yaml`
- When adding new endpoints or changing request/response schemas
- After pulling changes that update the contract

**How to regenerate:**

```bash
pnpm run gen:api
```

This runs `scripts/gen-api.mjs`, which uses `openapi-typescript` to generate type-safe schemas in `lib/api/schema.ts`.

**Important:** Never manually edit `lib/api/schema.ts` — always update the OpenAPI contract and regenerate.

---

## API Endpoints

All endpoints are defined in [contract/openapi.yaml](contract/openapi.yaml) and prefixed with `/api/v1`:

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/v1/drafts/generate` | POST | Generate initial speech draft from wizard inputs |
| `/api/v1/drafts/refine` | POST | Refine existing draft (shorten, add humor, change tone) |

See the OpenAPI contract for full request/response schemas.

---

## Troubleshooting

### `pnpm install` fails

**Issue:** Package installation errors or dependency conflicts.

**Solutions:**
- Ensure you're using a compatible Node.js version (18.x or 20.x recommended)
- Clear pnpm cache: `pnpm store prune`
- Delete `node_modules` and `pnpm-lock.yaml`, then reinstall:
  ```bash
  rm -rf node_modules pnpm-lock.yaml
  pnpm install
  ```

### `pnpm run gen:api` fails

**Issue:** Type generation errors or missing files.

**Checklist:**
- Verify [contract/openapi.yaml](contract/openapi.yaml) exists and has valid YAML syntax
- Check that `openapi-typescript` is installed: `pnpm install -D openapi-typescript`
- Look for syntax errors in the OpenAPI spec (e.g., missing required fields, invalid refs)
- Run with verbose output to debug:
  ```bash
  node scripts/gen-api.mjs
  ```

### AI features not working (no LLM key)

**Issue:** API returns errors or mock responses when calling `/api/v1/drafts/generate`.

**Expected behavior:**
- If `OPENAI_API_KEY` is **not set** in `.env.local`, the app will:
  - Detect the missing key via `hasLLMKey()` in [lib/server/llm.ts](lib/server/llm.ts)
  - Return fallback responses (mock speeches or error messages)
- If you want full AI functionality, add a valid OpenAI API key to `.env.local`

**To test without an API key:**
- The app is designed to gracefully degrade — you can test the UI flows without real AI generation
- Check [lib/server/llm.ts](lib/server/llm.ts) for fallback logic

### Port 3000 already in use

**Issue:** Another process is using port 3000.

**Solutions:**
- Kill the process using port 3000:
  ```bash
  lsof -ti:3000 | xargs kill -9
  ```
- Or start on a different port:
  ```bash
  pnpm run dev -- -p 3001
  ```

### Build errors

**Issue:** `pnpm run build` fails with type errors or missing modules.

**Checklist:**
- Ensure all dependencies are installed: `pnpm install`
- Regenerate API types: `pnpm run gen:api`
- Fix any TypeScript errors reported by `pnpm run lint`
- Check that `.env.local` doesn't have syntax errors (no spaces around `=`)

---

## Documentation

- [PRD.md](PRD.md) — Product requirements and user flows
- [DESIGN_BRIEF.md](DESIGN_BRIEF.md) — UI/UX design specifications
- [AGENTS.md](AGENTS.md) — AI agent guardrails and development rules
- [contract/openapi.yaml](contract/openapi.yaml) — API contract (source of truth)

---

## Tech Stack

- **Framework:** Next.js 15 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **API Client:** openapi-fetch (type-safe)
- **Testing:** Vitest
- **AI:** OpenAI API (optional)

---

## Contributing

Before making changes:

1. Read [AGENTS.md](AGENTS.md) for development rules
2. Update [contract/openapi.yaml](contract/openapi.yaml) before adding/modifying API endpoints
3. Run `pnpm run gen:api` to regenerate types
4. Write tests for new features
5. Run `pnpm run lint` and `pnpm run test` before committing

---

## License

MIT
