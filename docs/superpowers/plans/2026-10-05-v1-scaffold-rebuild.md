# Planner FE v1 Scaffold Rebuild — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the current pnpm-workspace monorepo scaffold (`apps/web` + `packages/ui|types|config`) with the single-app structure, tooling, and design-token wiring mandated by `CLAUDE.md`, producing a buildable, lint-clean, type-clean shell app that renders the AppShell (Sidebar + header) with the design tokens applied — no feature logic yet.

**Architecture:** Single Vite + React + TypeScript SPA at the repo root (`src/`). TanStack Router (file-based) owns routing, TanStack Query owns server state (configured but unused until an API client exists), React Aria Components supplies interactive primitives, Tailwind v4 reads its theme from `design-tokens.json` via a generated `src/styles/theme.css`. Feature code is isolated under `src/features/*`, cannot import across features, and only talks to `src/ui` and `src/shared`.

**Tech Stack:** React 18, TypeScript (strict), Vite 5, TanStack Router v1 (file-based, `@tanstack/router-plugin`), TanStack Query v5, React Aria Components, Tailwind CSS v4 (`@tailwindcss/vite`), Vitest + Testing Library, pnpm (no workspaces).

**Spec:** `bisheb-fullstack-FE/CLAUDE.md`, `bisheb-fullstack-FE/design-tokens.json`

## Global Constraints

- React + TypeScript strict mode (CLAUDE.md "Tech stack")
- No new dependency without a stated reason in the PR description (CLAUDE.md)
- `features/*` may import from `ui/` and `shared/` only, never from another feature directly (CLAUDE.md "Structure")
- Never hardcode colors, radii, or font sizes in components — use Tailwind classes mapped to tokens (CLAUDE.md "Design")
- Real elements only: `<button>`, `<a href>`, labeled `<input>` — never `onClick` on `div`/`span` (CLAUDE.md "Accessibility")
- Icon-only buttons require `aria-label`; decorative SVGs require `aria-hidden="true"` (CLAUDE.md "Accessibility")
- Touch targets ≥ 44×44px — `size.touchTarget` in design-tokens.json (CLAUDE.md "Accessibility")
- Visible focus ring on every interactive element via `focus-visible` (CLAUDE.md "Accessibility")
- No monorepo structure in v1 — do not reintroduce `apps/`/`packages/` (CLAUDE.md "Out of scope for v1")
- Unit/component tests live next to code as `*.test.tsx`; prefer `getByRole` over `data-testid` (CLAUDE.md "Testing")
- Branch/commit/PR reference Jira key `SCRUM` (CLAUDE.md "Process") — not actioned by this plan (no ticket number supplied); flag to the developer before opening a PR
- Keep default AI attribution in commits (CLAUDE.md "Process")

## Review Focus

- **Stale monorepo artifacts left behind**: `pnpm-workspace.yaml`, `apps/`, `packages/`, or workspace-scoped `package.json` fields (`"workspaces"`) surviving the migration would silently resurrect the structure CLAUDE.md forbids. Task 1 must leave zero trace.
- **Tokens hardcoded instead of mapped**: a component shipped with a literal hex/px value instead of a Tailwind class backed by `@theme` would violate the explicit "never hardcode" rule and wouldn't be caught by typecheck or lint. Task 4/5 components are reviewed by grep for hex codes and raw px.
- **Missing keyboard/focus support on the shell**: the Sidebar nav and header controls are the first interactive elements in the app; if they're built as non-semantic elements or without `focus-visible` styling, every later feature inherits the gap. Task 5 tests assert real roles and keyboard operability.
- **Route tree drift from file-based routing**: TanStack Router's codegen (`routeTree.gen.ts`) must regenerate on `pnpm dev`/`pnpm build`; if the Vite plugin isn't wired correctly the app type-errors or 404s at runtime with no helpful signal. Task 3 verifies the generated file appears and the root route renders.
- **Tailwind v4 config drift from design-tokens.json**: v4 reads theme from CSS `@theme`, not `tailwind.config.js` content/theme keys the old v3 setup used. If the old `tailwind.config.js` theme block is left in place it is silently ignored, and token changes in `design-tokens.json` would stop reaching components. Task 2 removes the v3 theme config and verifies colors render only through `theme.css`.

---

## File Structure

```
bisheb-fullstack-FE/
  package.json                    # single-app, no workspaces field
  pnpm-lock.yaml                  # regenerated
  tsconfig.json                   # app tsconfig (no project references)
  tsconfig.node.json              # vite config tsconfig
  vite.config.ts                  # React + TanStack Router + Tailwind plugins
  vitest.config.ts                # Vitest + Testing Library setup
  index.html
  .eslintrc.json                  # kept, path updated (no packages/*)
  .prettierrc                     # kept as-is
  .gitignore                      # kept, routeTree.gen.ts excluded from lint but tracked
  design-tokens.json               # existing, unchanged — source of truth
  src/
    main.tsx                      # ReactDOM root, QueryClientProvider, RouterProvider
    styles/
      theme.css                   # Tailwind v4 @theme generated from design-tokens.json
      fonts.css                   # IBM Plex Sans/Mono @import from design-tokens.googleFontsUrl
    app/
      providers/
        QueryProvider.tsx         # TanStack QueryClient + Provider
      router/
        routeTree.gen.ts          # generated by TanStack Router plugin, do not hand-edit
      layout/
        AppShell.tsx              # sidebar + header + <Outlet/>
        AppShell.test.tsx
        Sidebar.tsx
        Sidebar.test.tsx
    routes/
      __root.tsx                  # root route rendering AppShell
      index.tsx                   # placeholder index route (redirects to /week later)
    ui/
      index.ts                    # barrel export
      Button.tsx                  # React Aria Button wrapper, token-mapped
      Button.test.tsx
      IconButton.tsx
      SegmentedControl.tsx
      SegmentedControl.test.tsx
    shared/
      utils/
        cn.ts                     # className join helper
    features/
      .gitkeep                    # empty — features land in later plans
  docs/
    adr/
      .gitkeep
    superpowers/
      plans/
        2026-10-05-v1-scaffold-rebuild.md   # this file
```

Rationale for boundaries:
- `src/ui/Button.tsx` and `src/ui/SegmentedControl.tsx` are split into separate files (not one `components.tsx` dump) because `CLAUDE.md`'s accessibility rules apply per-component and each earns its own test file.
- `AppShell.tsx` and `Sidebar.tsx` are separate because `CLAUDE.md` explicitly calls out "The sidebar is part of the app shell, not a separate app... data comes from `features/projects`" — keeping them as distinct files now makes the future data wiring a one-file change.
- `routes/__root.tsx` + `routes/index.tsx` are minimal in this plan; feature routes (`/week`, `/day`) are out of scope here and land with the calendar feature plan.

---

## Task 1: Remove monorepo scaffold, establish single-app skeleton

**Files:**
- Delete: `apps/`, `packages/`, `pnpm-workspace.yaml`
- Modify: `package.json` (rewrite, remove `workspaces` field)
- Modify: `tsconfig.json` (rewrite, remove `references` and `paths` pointing at packages)
- Create: `index.html`
- Create: `src/main.tsx` (minimal, no router yet — just mounts a placeholder)
- Create: `.gitignore` additions (`routeTree.gen.ts` stays tracked per TanStack convention; add `dist/`, `node_modules/` if missing — check existing first)

**Interfaces:**
- Produces: a root-level Vite React app that runs via `pnpm dev` and serves a blank page at `/` with no build errors. No exports consumed by later tasks except the existence of `src/main.tsx` as the entry point later tasks will extend.

- [ ] **Step 1: Delete the monorepo directories and workspace file**

```bash
cd bisheb-fullstack-FE
rm -rf apps packages pnpm-workspace.yaml
```

- [ ] **Step 2: Rewrite `package.json` as a single app**

Replace the full file contents:

```json
{
  "name": "bisheb-fullstack-fe",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview",
    "lint": "eslint . --ext ts,tsx",
    "type-check": "tsc --noEmit",
    "test": "vitest run",
    "test:watch": "vitest"
  },
  "dependencies": {
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "react-aria-components": "^1.4.1",
    "@tanstack/react-router": "^1.95.0",
    "@tanstack/react-query": "^5.62.0"
  },
  "devDependencies": {
    "@types/react": "^18.3.12",
    "@types/react-dom": "^18.3.1",
    "@types/node": "^20.10.6",
    "@typescript-eslint/eslint-plugin": "^6.17.0",
    "@typescript-eslint/parser": "^6.17.0",
    "@tanstack/router-plugin": "^1.95.0",
    "@vitejs/plugin-react": "^4.3.4",
    "@tailwindcss/vite": "^4.0.0",
    "tailwindcss": "^4.0.0",
    "eslint": "^8.56.0",
    "eslint-config-prettier": "^9.1.0",
    "eslint-plugin-react": "^7.33.2",
    "eslint-plugin-react-hooks": "^4.6.0",
    "prettier": "^3.1.1",
    "typescript": "^5.6.3",
    "vite": "^5.4.11",
    "vitest": "^2.1.8",
    "@testing-library/react": "^16.0.1",
    "@testing-library/jest-dom": "^6.6.3",
    "@testing-library/user-event": "^14.5.2",
    "jsdom": "^25.0.1"
  }
}
```

(No `autoprefixer`/`postcss` — Tailwind v4's Vite plugin handles this internally, which is the stated reason for the dependency removal.)

- [ ] **Step 3: Rewrite `tsconfig.json`**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "useDefineForClassFields": true,
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "esModuleInterop": true,
    "allowSyntheticDefaultImports": true,
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"]
    }
  },
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

- [ ] **Step 4: Create `tsconfig.node.json`**

```json
{
  "compilerOptions": {
    "composite": true,
    "skipLibCheck": true,
    "module": "ESNext",
    "moduleResolution": "bundler",
    "allowSyntheticDefaultImports": true
  },
  "include": ["vite.config.ts", "vitest.config.ts"]
}
```

- [ ] **Step 5: Create `index.html`**

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Planner</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

- [ ] **Step 6: Create a placeholder `src/main.tsx`**

```tsx
import React from 'react'
import ReactDOM from 'react-dom/client'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <div>Planner — scaffold OK</div>
  </React.StrictMode>,
)
```

- [ ] **Step 7: Create minimal `vite.config.ts` (React only, no router/Tailwind yet)**

```ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: { port: 5173 },
})
```

- [ ] **Step 8: Install dependencies**

```bash
pnpm install
```

Expected: install completes with no peer-dependency errors blocking install (warnings are acceptable).

- [ ] **Step 9: Verify the dev server boots**

```bash
pnpm dev &
sleep 3
curl -s http://localhost:5173 | grep -q "root" && echo "OK: index.html served"
kill %1
```

Expected: `OK: index.html served` printed, dev server process exits cleanly.

- [ ] **Step 10: Commit**

```bash
git add -A
git commit -m "chore: replace monorepo scaffold with single-app skeleton [SCRUM-TBD]

Deletes apps/packages/pnpm-workspace.yaml per CLAUDE.md, which defers
the monorepo split to a later evolution stage triggered by a second
consumer (landing page, admin, Storybook) — none exists yet."
```

(Developer must replace `SCRUM-TBD` with the real ticket number before this lands — flagged in Global Constraints.)

---

## Task 2: Wire Tailwind v4 theme from design-tokens.json

**Files:**
- Delete: `tailwind.config.js`, `postcss.config.js` (Tailwind v4's Vite plugin needs neither for this project — no `content` globbing config required since v4 auto-detects via the Vite plugin, no separate PostCSS pipeline needed)
- Create: `src/styles/theme.css`
- Create: `src/styles/fonts.css`
- Modify: `vite.config.ts` (add `@tailwindcss/vite` plugin)
- Modify: `src/main.tsx` (import `./styles/fonts.css` and `./styles/theme.css`)

**Interfaces:**
- Consumes: `design-tokens.json` (`color`, `font`, `radius`, `space`, `size` sections) — read directly by a human translating to CSS custom properties; not imported at runtime (Tailwind v4 theme is CSS, not JS-consumed JSON).
- Produces: Tailwind utility classes (`bg-app`, `text-primary`, `rounded-md`, etc.) backed by CSS variables, consumable by every later component task via `className`.

- [ ] **Step 1: Create `src/styles/fonts.css`**

```css
@import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap');
```

(URL copied verbatim from `design-tokens.json` → `font.googleFontsUrl`.)

- [ ] **Step 2: Create `src/styles/theme.css` mapping every token to a Tailwind v4 `@theme` variable**

```css
@import 'tailwindcss';

@theme {
  /* color.bg */
  --color-bg-app: #f6f6f3;
  --color-bg-surface: #ffffff;
  --color-bg-input: #fafaf8;
  --color-bg-nav-hover: #eaeae5;
  --color-bg-nav-active: #e6e6e0;
  --color-bg-segmented: #e8e8e2;
  --color-bg-ghost-hover: #edede8;
  --color-bg-today-column: #f4f7fe;

  /* color.border */
  --color-border-default: #e2e2dc;
  --color-border-subtle: #eeeee9;
  --color-border-card: #ececE7;
  --color-border-control: #dcdcd6;

  /* color.text */
  --color-text-primary: #1c1c1a;
  --color-text-secondary: #3d3d38;
  --color-text-muted: #55554f;
  --color-text-subtle: #6b6b65;
  --color-text-on-accent: #ffffff;

  /* color.accent */
  --color-accent-default: #1f4fc9;
  --color-accent-hover: #173c99;

  /* color.inverse */
  --color-inverse-bg: #1c1c1a;
  --color-inverse-text: #ffffff;

  /* color.priority */
  --color-priority-high: #9a3f00;

  /* color.project */
  --color-project-orange: #c25a0a;
  --color-project-blue: #1f4fc9;
  --color-project-green: #2e7d5b;
  --color-project-gray: #6b6b65;

  /* color.block */
  --color-block-event-blue-bg: #e4ebfb;
  --color-block-event-blue-text: #12307a;
  --color-block-event-green-bg: #e2f1e9;
  --color-block-event-green-text: #174a33;
  --color-block-event-gray-bg: #ececE7;
  --color-block-event-gray-text: #2e2e2a;
  --color-block-task-bg: #fceee3;
  --color-block-task-text: #6b2f02;
  --color-block-task-border: #c25a0a;

  --color-calendar-grid-line: #eeeee9;

  /* font */
  --font-sans: 'IBM Plex Sans', system-ui, sans-serif;
  --font-mono: 'IBM Plex Mono', ui-monospace, monospace;

  /* radius */
  --radius-xs: 3px;
  --radius-sm: 8px;
  --radius-md: 10px;
  --radius-lg: 12px;
  --radius-xl: 14px;

  /* spacing scale (design-tokens.json "space" array, indexed 0-12) */
  --spacing-0-5: 2px;
  --spacing-1: 4px;
  --spacing-1-5: 6px;
  --spacing-2: 8px;
  --spacing-2-5: 10px;
  --spacing-3: 12px;
  --spacing-3-5: 14px;
  --spacing-4: 16px;
  --spacing-4-5: 18px;
  --spacing-5: 20px;
  --spacing-6: 24px;
  --spacing-7: 28px;
  --spacing-8: 32px;

  /* size */
  --size-touch-target: 44px;
  --size-segmented-item-height: 38px;
  --size-sidebar-width: 220px;
  --size-side-panel-width: 280px;
  --size-checkbox: 18px;
  --size-icon-nav: 18px;
  --size-icon-button: 16px;
  --size-logo-mark: 28px;
}

body {
  background-color: var(--color-bg-app);
  color: var(--color-text-primary);
  font-family: var(--font-sans);
}

:focus-visible {
  outline: 2px solid var(--color-accent-default);
  outline-offset: 2px;
}
```

Note on `--color-border-card` / `--color-block-event-gray-bg`: the source hex `#ECECE7` must be typed as plain ASCII — verify no Cyrillic homoglyph (`е`) slipped in when copying; this step's self-review (Task 2 Step 5) greps for it.

- [ ] **Step 3: Update `vite.config.ts` to add the Tailwind plugin**

```ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { port: 5173 },
})
```

- [ ] **Step 4: Import the stylesheets in `src/main.tsx`**

```tsx
import React from 'react'
import ReactDOM from 'react-dom/client'
import './styles/fonts.css'
import './styles/theme.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <div className="bg-bg-app text-text-primary font-sans p-6">
      Planner — theme OK
    </div>
  </React.StrictMode>,
)
```

- [ ] **Step 5: Remove the v3 Tailwind/PostCSS config files and verify no stray hex values**

```bash
rm -f tailwind.config.js postcss.config.js
grep -n 'е' src/styles/theme.css || echo "OK: no Cyrillic homoglyphs"
```

Expected: `OK: no Cyrillic homoglyphs` (if the grep matches, fix the flagged line — replace with the correct ASCII `e`).

- [ ] **Step 6: Run dev server and visually confirm token application**

```bash
pnpm dev &
sleep 3
curl -s http://localhost:5173/src/styles/theme.css | grep -q "color-accent-default" && echo "OK: theme served"
kill %1
```

Expected: `OK: theme served`.

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "feat: wire Tailwind v4 theme from design-tokens.json [SCRUM-TBD]

Maps every color/font/radius/space/size token to a CSS @theme
variable in src/styles/theme.css. Removes tailwind.config.js and
postcss.config.js — Tailwind v4's Vite plugin needs neither."
```

---

## Task 3: Add TanStack Router (file-based) and TanStack Query

**Files:**
- Create: `src/routes/__root.tsx`
- Create: `src/routes/index.tsx`
- Create: `src/app/providers/QueryProvider.tsx`
- Modify: `vite.config.ts` (add `@tanstack/router-plugin/vite`)
- Modify: `src/main.tsx` (mount `RouterProvider` wrapped in `QueryProvider`)
- Modify: `.gitignore` (do NOT ignore `src/app/router/routeTree.gen.ts` — TanStack's own convention is to commit it; confirm by checking current `.gitignore` first)

**Interfaces:**
- Consumes: nothing from earlier tasks beyond the Vite/Tailwind setup.
- Produces: `QueryProvider` component (wraps children in `QueryClientProvider`), consumed by `src/main.tsx` and, later, by `vitest` test setup for any component using `useQuery`. Route tree root is `src/routes/__root.tsx`, which later tasks (AppShell) plug into.

- [ ] **Step 1: Add the router plugin to `vite.config.ts`**

```ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { tanstackRouter } from '@tanstack/router-plugin/vite'

export default defineConfig({
  plugins: [
    tanstackRouter({
      routesDirectory: './src/routes',
      generatedRouteTree: './src/app/router/routeTree.gen.ts',
    }),
    react(),
    tailwindcss(),
  ],
  server: { port: 5173 },
})
```

(`tanstackRouter()` must precede `react()` in the plugins array — this is a documented TanStack Router requirement.)

- [ ] **Step 2: Create `src/routes/__root.tsx`**

```tsx
import { createRootRoute, Outlet } from '@tanstack/react-router'

export const Route = createRootRoute({
  component: () => <Outlet />,
})
```

- [ ] **Step 3: Create `src/routes/index.tsx`**

```tsx
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/')({
  component: IndexPage,
})

function IndexPage() {
  return <div className="p-6 text-text-primary">Planner — route OK</div>
}
```

- [ ] **Step 4: Create `src/app/providers/QueryProvider.tsx`**

```tsx
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import type { ReactNode } from 'react'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
    },
  },
})

export function QueryProvider({ children }: { children: ReactNode }) {
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
}
```

- [ ] **Step 5: Run `pnpm dev` once to let the router plugin generate `routeTree.gen.ts`**

```bash
pnpm dev &
sleep 3
test -f src/app/router/routeTree.gen.ts && echo "OK: route tree generated"
kill %1
```

Expected: `OK: route tree generated`.

- [ ] **Step 6: Update `src/main.tsx` to mount the router**

```tsx
import React from 'react'
import ReactDOM from 'react-dom/client'
import { RouterProvider, createRouter } from '@tanstack/react-router'
import { QueryProvider } from './app/providers/QueryProvider'
import { routeTree } from './app/router/routeTree.gen'
import './styles/fonts.css'
import './styles/theme.css'

const router = createRouter({ routeTree })

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <QueryProvider>
      <RouterProvider router={router} />
    </QueryProvider>
  </React.StrictMode>,
)
```

- [ ] **Step 7: Verify the app renders the index route**

```bash
pnpm dev &
sleep 3
curl -s http://localhost:5173 | grep -q "root" && echo "OK: app shell served"
kill %1
pnpm type-check
```

Expected: `OK: app shell served`, and `type-check` exits 0.

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "feat: add TanStack Router (file-based) and TanStack Query [SCRUM-TBD]

Root route renders a placeholder; index route at / confirms the
router plugin's codegen and QueryProvider wiring work end to end."
```

---

## Task 4: Build `src/ui` primitives (Button, IconButton, SegmentedControl)

**Files:**
- Create: `src/shared/utils/cn.ts`
- Create: `src/ui/Button.tsx`
- Create: `src/ui/Button.test.tsx`
- Create: `src/ui/IconButton.tsx`
- Create: `src/ui/SegmentedControl.tsx`
- Create: `src/ui/SegmentedControl.test.tsx`
- Create: `src/ui/index.ts`
- Create: `vitest.config.ts`
- Create: `src/test/setup.ts`
- Modify: `package.json` (already has test deps from Task 1 — this task consumes them)

**Interfaces:**
- Consumes: Tailwind classes from Task 2's `theme.css` (`bg-accent-default`, `rounded-md`, etc.), React Aria Components (`Button`, `ToggleButtonGroup`/`ToggleButton` from `react-aria-components`).
- Produces: `Button`, `IconButton`, `SegmentedControl` exported from `src/ui/index.ts`, consumed by Task 5's `Sidebar`/`AppShell`.

- [ ] **Step 1: Create `vitest.config.ts`**

```ts
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'node:path'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    globals: true,
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})
```

- [ ] **Step 2: Create `src/test/setup.ts`**

```ts
import '@testing-library/jest-dom/vitest'
```

- [ ] **Step 3: Create `src/shared/utils/cn.ts`**

```ts
export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ')
}
```

- [ ] **Step 4: Write the failing test for `Button`**

`src/ui/Button.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Button } from './Button'

describe('Button', () => {
  it('renders as a real button element with its label', () => {
    render(<Button>New task</Button>)
    expect(screen.getByRole('button', { name: 'New task' })).toBeInTheDocument()
  })

  it('calls onPress when activated via keyboard', async () => {
    const onPress = vi.fn()
    const user = userEvent.setup()
    render(<Button onPress={onPress}>New task</Button>)
    const button = screen.getByRole('button', { name: 'New task' })
    button.focus()
    await user.keyboard('{Enter}')
    expect(onPress).toHaveBeenCalledTimes(1)
  })

  it('applies the touch-target minimum height via the touch-target class', () => {
    render(<Button>New task</Button>)
    expect(screen.getByRole('button', { name: 'New task' })).toHaveClass('h-touch-target')
  })

  it('renders the secondary variant with the ghost-hover background class', () => {
    render(<Button variant="secondary">Cancel</Button>)
    expect(screen.getByRole('button', { name: 'Cancel' })).toHaveClass('bg-bg-surface')
  })
})
```

- [ ] **Step 5: Run the test to verify it fails**

```bash
pnpm vitest run src/ui/Button.test.tsx
```

Expected: FAIL — `Cannot find module './Button'`.

- [ ] **Step 6: Implement `src/ui/Button.tsx`**

```tsx
import { Button as AriaButton } from 'react-aria-components'
import type { ButtonProps as AriaButtonProps } from 'react-aria-components'
import { cn } from '../shared/utils/cn'

export interface ButtonProps extends AriaButtonProps {
  variant?: 'primary' | 'secondary'
}

const base =
  'inline-flex items-center justify-center gap-2 h-touch-target px-[18px] rounded-md text-body font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-accent-default focus-visible:outline-offset-2'

const variants: Record<NonNullable<ButtonProps['variant']>, string> = {
  primary: 'bg-accent-default text-text-on-accent hover:bg-accent-hover',
  secondary:
    'bg-bg-surface text-text-primary border border-border-control hover:bg-bg-ghost-hover px-4',
}

export function Button({ variant = 'primary', className, ...props }: ButtonProps) {
  return (
    <AriaButton
      {...props}
      className={cn(base, variants[variant], typeof className === 'string' ? className : undefined)}
    />
  )
}
```

- [ ] **Step 7: Run the test to verify it passes**

```bash
pnpm vitest run src/ui/Button.test.tsx
```

Expected: PASS (4 tests). If the `h-touch-target` / `bg-bg-surface` class assertions fail because Tailwind's arbitrary theme-variable classes aren't generated as `h-touch-target` (v4 generates `h-[var(--size-touch-target)]`-style utilities only for scales it recognizes as spacing, not arbitrary named sizes under `--size-*`) — fix by defining the class via `@utility` in `theme.css` instead of relying on auto-generation:

```css
@utility h-touch-target {
  height: var(--size-touch-target);
}
```

Add this if Step 7 fails with the class missing; re-run after.

- [ ] **Step 8: Create `src/ui/IconButton.tsx`**

```tsx
import { Button as AriaButton } from 'react-aria-components'
import type { ButtonProps as AriaButtonProps } from 'react-aria-components'
import { cn } from '../shared/utils/cn'

export interface IconButtonProps extends AriaButtonProps {
  'aria-label': string
}

export function IconButton({ className, ...props }: IconButtonProps) {
  return (
    <AriaButton
      {...props}
      className={cn(
        'inline-flex items-center justify-center h-touch-target w-touch-target rounded-md bg-bg-surface border border-border-control hover:bg-bg-ghost-hover focus-visible:outline-2 focus-visible:outline-accent-default focus-visible:outline-offset-2',
        typeof className === 'string' ? className : undefined,
      )}
    />
  )
}
```

(TypeScript enforces `aria-label` as required via the interface — satisfies the CLAUDE.md "Icon-only buttons have `aria-label`" rule at the type level.)

- [ ] **Step 9: Write the failing test for `SegmentedControl`**

`src/ui/SegmentedControl.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { SegmentedControl } from './SegmentedControl'

const options = [
  { value: 'day', label: 'Day' },
  { value: 'week', label: 'Week' },
]

describe('SegmentedControl', () => {
  it('exposes a group with an accessible name', () => {
    render(<SegmentedControl label="View" options={options} value="week" onChange={vi.fn()} />)
    expect(screen.getByRole('group', { name: 'View' })).toBeInTheDocument()
  })

  it('marks the active option with aria-pressed', () => {
    render(<SegmentedControl label="View" options={options} value="week" onChange={vi.fn()} />)
    expect(screen.getByRole('button', { name: 'Week' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: 'Day' })).toHaveAttribute('aria-pressed', 'false')
  })

  it('calls onChange with the clicked option value', async () => {
    const onChange = vi.fn()
    const user = userEvent.setup()
    render(<SegmentedControl label="View" options={options} value="week" onChange={onChange} />)
    await user.click(screen.getByRole('button', { name: 'Day' }))
    expect(onChange).toHaveBeenCalledWith('day')
  })
})
```

- [ ] **Step 10: Run the test to verify it fails**

```bash
pnpm vitest run src/ui/SegmentedControl.test.tsx
```

Expected: FAIL — `Cannot find module './SegmentedControl'`.

- [ ] **Step 11: Implement `src/ui/SegmentedControl.tsx`**

```tsx
import { cn } from '../shared/utils/cn'

export interface SegmentedControlOption<T extends string> {
  value: T
  label: string
}

export interface SegmentedControlProps<T extends string> {
  label: string
  options: Array<SegmentedControlOption<T>>
  value: T
  onChange: (value: T) => void
}

export function SegmentedControl<T extends string>({
  label,
  options,
  value,
  onChange,
}: SegmentedControlProps<T>) {
  return (
    <div
      role="group"
      aria-label={label}
      className="inline-flex gap-[3px] rounded-lg bg-bg-segmented p-[3px]"
    >
      {options.map((option) => {
        const isActive = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={isActive}
            onClick={() => onChange(option.value)}
            className={cn(
              'h-segmented-item px-[14px] rounded-[9px] text-body text-text-secondary focus-visible:outline-2 focus-visible:outline-accent-default focus-visible:outline-offset-2',
              isActive && 'bg-bg-surface text-text-primary font-semibold shadow-[0_1px_2px_rgba(0,0,0,0.08)]',
            )}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
```

Add the matching utility to `src/styles/theme.css` if `h-segmented-item` doesn't resolve (same pattern as Step 7):

```css
@utility h-segmented-item {
  height: var(--size-segmented-item-height);
}
```

- [ ] **Step 12: Run the test to verify it passes**

```bash
pnpm vitest run src/ui/SegmentedControl.test.tsx
```

Expected: PASS (3 tests).

- [ ] **Step 13: Create the barrel export `src/ui/index.ts`**

```ts
export { Button } from './Button'
export type { ButtonProps } from './Button'
export { IconButton } from './IconButton'
export type { IconButtonProps } from './IconButton'
export { SegmentedControl } from './SegmentedControl'
export type { SegmentedControlProps, SegmentedControlOption } from './SegmentedControl'
```

- [ ] **Step 14: Run the full test suite and lint**

```bash
pnpm vitest run
pnpm lint
pnpm type-check
```

Expected: all tests pass, lint exits 0, type-check exits 0.

- [ ] **Step 15: Commit**

```bash
git add -A
git commit -m "feat: add Button, IconButton, SegmentedControl primitives [SCRUM-TBD]

Built on react-aria-components, styled only via Tailwind classes
mapped to design-tokens.json. aria-label is required at the type
level for IconButton; SegmentedControl uses role=group + aria-pressed
per CLAUDE.md's accessibility section."
```

---

## Task 5: Build AppShell + Sidebar, wire into root route

**Files:**
- Create: `src/app/layout/AppShell.tsx`
- Create: `src/app/layout/AppShell.test.tsx`
- Create: `src/app/layout/Sidebar.tsx`
- Create: `src/app/layout/Sidebar.test.tsx`
- Modify: `src/routes/__root.tsx` (render `AppShell` wrapping `Outlet`)
- Modify: `src/routes/index.tsx` (simplify now that AppShell provides the page chrome)

**Interfaces:**
- Consumes: `Button`, `IconButton`, `SegmentedControl` from `src/ui` (Task 4); `size.sidebarWidth`/`size.sidePanelWidth` tokens via Tailwind classes.
- Produces: `AppShell` component consumed by `__root.tsx`; `Sidebar` component consumed only by `AppShell` (per CLAUDE.md: "The sidebar is part of the app shell, not a separate app"). No feature data yet — nav items and project list are hardcoded placeholders, replaced when `features/projects` lands in a later plan.

- [ ] **Step 1: Write the failing test for `Sidebar`**

`src/app/layout/Sidebar.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Sidebar } from './Sidebar'

describe('Sidebar', () => {
  it('renders primary navigation as a labeled nav landmark', () => {
    render(<Sidebar activeItem="today" />)
    expect(screen.getByRole('navigation', { name: 'Main' })).toBeInTheDocument()
  })

  it('marks the active nav item with aria-current=page', () => {
    render(<Sidebar activeItem="today" />)
    expect(screen.getByRole('link', { name: /Today/ })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: /Inbox/ })).not.toHaveAttribute('aria-current')
  })

  it('renders the Projects section with a labeled list', () => {
    render(<Sidebar activeItem="today" />)
    expect(screen.getByRole('list', { name: 'Projects' })).toBeInTheDocument()
  })
})
```

- [ ] **Step 2: Run the test to verify it fails**

```bash
pnpm vitest run src/app/layout/Sidebar.test.tsx
```

Expected: FAIL — `Cannot find module './Sidebar'`.

- [ ] **Step 3: Implement `src/app/layout/Sidebar.tsx`**

Placeholder nav/project data only — real data wiring is explicitly deferred to `features/projects` per CLAUDE.md, so this task hardcodes a static list and documents the TODO inline.

```tsx
import { cn } from '../../shared/utils/cn'

export type SidebarNavKey = 'inbox' | 'today' | 'week'

export interface SidebarProps {
  activeItem: SidebarNavKey
}

const NAV_ITEMS: Array<{ key: SidebarNavKey; label: string; href: string }> = [
  { key: 'inbox', label: 'Inbox', href: '/inbox' },
  { key: 'today', label: 'Today', href: '/today' },
  { key: 'week', label: 'Week', href: '/week' },
]

// Placeholder data. Replaced by features/projects in a later plan —
// CLAUDE.md: "data comes from features/projects".
const PROJECTS = [
  { id: 'p1', name: 'Diploma', color: 'bg-project-orange' },
  { id: 'p2', name: 'University', color: 'bg-project-blue' },
  { id: 'p3', name: 'Work', color: 'bg-project-green' },
  { id: 'p4', name: 'Personal', color: 'bg-project-gray' },
]

export function Sidebar({ activeItem }: SidebarProps) {
  return (
    <aside className="w-sidebar shrink-0 bg-bg-surface border-r border-border-default p-4 flex flex-col gap-6">
      <div className="text-logo font-semibold text-text-primary">Planner</div>

      <nav aria-label="Main" className="flex flex-col gap-1">
        {NAV_ITEMS.map((item) => {
          const isActive = item.key === activeItem
          return (
            <a
              key={item.key}
              href={item.href}
              aria-current={isActive ? 'page' : undefined}
              className={cn(
                'rounded-sm px-2 py-2.5 text-body text-text-primary hover:bg-bg-nav-hover focus-visible:outline-2 focus-visible:outline-accent-default focus-visible:outline-offset-2',
                isActive && 'bg-bg-nav-active font-semibold',
              )}
            >
              {item.label}
            </a>
          )
        })}
      </nav>

      <div className="flex flex-col gap-2">
        <h2 className="text-section-label uppercase tracking-wide text-text-muted px-2">
          Projects
        </h2>
        <ul aria-label="Projects" className="flex flex-col gap-1">
          {PROJECTS.map((project) => (
            <li key={project.id}>
              <a
                href={`/projects/${project.id}`}
                className="flex items-center gap-2.5 rounded-sm px-2 py-2.5 text-body text-text-primary hover:bg-bg-nav-hover focus-visible:outline-2 focus-visible:outline-accent-default focus-visible:outline-offset-2"
              >
                <span className={cn('h-2.5 w-2.5 rounded-xs', project.color)} aria-hidden="true" />
                {project.name}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  )
}
```

Add any missing utility classes to `theme.css` (`w-sidebar`, `text-logo`, `text-section-label`, `text-body`) following the same `@utility` pattern as Task 4 if Tailwind doesn't auto-generate them from the `--size-*`/`--font-*` theme keys — verify in Step 4.

- [ ] **Step 4: Run the test to verify it passes**

```bash
pnpm vitest run src/app/layout/Sidebar.test.tsx
```

Expected: PASS (3 tests). Add missing `@utility` rules to `theme.css` as needed, matching the pattern from Task 4 Step 7, then re-run.

- [ ] **Step 5: Write the failing test for `AppShell`**

`src/app/layout/AppShell.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { AppShell } from './AppShell'

describe('AppShell', () => {
  it('renders the sidebar nav and the page content together', () => {
    render(
      <AppShell activeItem="today">
        <div>Page content</div>
      </AppShell>,
    )
    expect(screen.getByRole('navigation', { name: 'Main' })).toBeInTheDocument()
    expect(screen.getByText('Page content')).toBeInTheDocument()
  })

  it('renders the content area as a main landmark', () => {
    render(
      <AppShell activeItem="today">
        <div>Page content</div>
      </AppShell>,
    )
    expect(screen.getByRole('main')).toBeInTheDocument()
  })
})
```

- [ ] **Step 6: Run the test to verify it fails**

```bash
pnpm vitest run src/app/layout/AppShell.test.tsx
```

Expected: FAIL — `Cannot find module './AppShell'`.

- [ ] **Step 7: Implement `src/app/layout/AppShell.tsx`**

```tsx
import type { ReactNode } from 'react'
import { Sidebar, type SidebarNavKey } from './Sidebar'

export interface AppShellProps {
  activeItem: SidebarNavKey
  children: ReactNode
}

export function AppShell({ activeItem, children }: AppShellProps) {
  return (
    <div className="flex min-h-screen bg-bg-app">
      <Sidebar activeItem={activeItem} />
      <main className="flex-1 p-6">{children}</main>
    </div>
  )
}
```

- [ ] **Step 8: Run the test to verify it passes**

```bash
pnpm vitest run src/app/layout/AppShell.test.tsx
```

Expected: PASS (2 tests).

- [ ] **Step 9: Wire `AppShell` into the root route**

Update `src/routes/__root.tsx`:

```tsx
import { createRootRoute, Outlet } from '@tanstack/react-router'
import { AppShell } from '../app/layout/AppShell'

export const Route = createRootRoute({
  component: RootComponent,
})

function RootComponent() {
  return (
    <AppShell activeItem="today">
      <Outlet />
    </AppShell>
  )
}
```

Update `src/routes/index.tsx` to drop the now-redundant padding/color wrapper:

```tsx
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/')({
  component: IndexPage,
})

function IndexPage() {
  return <div className="text-text-primary">Week view placeholder — lands in a later plan.</div>
}
```

- [ ] **Step 10: Run the full suite, lint, type-check, and a manual dev server check**

```bash
pnpm vitest run
pnpm lint
pnpm type-check
pnpm dev &
sleep 3
curl -s http://localhost:5173 | grep -q "root" && echo "OK: shell served"
kill %1
```

Expected: all green, `OK: shell served` printed.

- [ ] **Step 11: Commit**

```bash
git add -A
git commit -m "feat: build AppShell and Sidebar, wire into root route [SCRUM-TBD]

Sidebar renders nav + placeholder project list (real data lands with
features/projects). AppShell composes Sidebar + <Outlet/> and is now
the root route's layout, matching CLAUDE.md's 'sidebar is part of the
app shell' rule."
```

---

## Task 6: Clean up tooling config, finalize docs scaffolding

**Files:**
- Modify: `.eslintrc.json` (remove any `packages/*` references if present; verify `react/react-in-jsx-scope` off, parser project points at root `tsconfig.json`)
- Modify: `README.md` (replace monorepo instructions with single-app instructions)
- Create: `docs/adr/.gitkeep`
- Create: `src/features/.gitkeep`
- Modify: `.gitignore` (ensure `dist/`, `node_modules/`, `.env*` present; confirm `src/app/router/routeTree.gen.ts` is NOT ignored)

**Interfaces:**
- Consumes: nothing new.
- Produces: nothing consumed by other tasks — this is the final cleanup/documentation pass.

- [ ] **Step 1: Check `.eslintrc.json` for stale monorepo references**

```bash
cat .eslintrc.json
```

If it references `packages/` paths or a `project` array pointing at per-package tsconfigs, update `parserOptions.project` to `"./tsconfig.json"` only.

- [ ] **Step 2: Verify `.gitignore` covers the single-app layout**

```bash
cat .gitignore
```

Ensure present: `node_modules/`, `dist/`, `.env`, `.env.local`. Ensure absent: any ignore rule matching `routeTree.gen.ts` (TanStack Router convention commits this generated file so CI doesn't need to regenerate it before typecheck).

- [ ] **Step 3: Rewrite `README.md`**

Replace the monorepo-oriented README with:

```markdown
# Planner — Frontend

React SPA: tasks + calendar with time blocking. See `CLAUDE.md` for full project context, scope, and conventions.

## Stack

React 18 · TypeScript (strict) · Vite · TanStack Router (file-based) · TanStack Query · React Aria Components · Tailwind CSS v4 · Vitest + Testing Library · pnpm

## Setup

\`\`\`bash
pnpm install
pnpm dev        # http://localhost:5173
\`\`\`

## Scripts

- `pnpm dev` — start dev server
- `pnpm build` — type-check and build for production
- `pnpm preview` — preview the production build
- `pnpm test` — run the test suite once
- `pnpm test:watch` — run tests in watch mode
- `pnpm lint` — lint
- `pnpm type-check` — type-check without emitting

## Structure

\`\`\`
src/
  app/
    providers/   # QueryClient
    router/      # generated route tree (do not hand-edit routeTree.gen.ts)
    layout/      # AppShell, Sidebar
  routes/        # TanStack Router file-based routes
  features/      # calendar, tasks, projects, auth (one plan each)
  ui/            # design system on React Aria + Tailwind
  shared/        # hooks, utils
  styles/        # theme.css (Tailwind @theme from design-tokens.json)
docs/
  adr/           # Architecture Decision Records
\`\`\`

Theme values come from `design-tokens.json` — never hardcode colors, radii, or font sizes in components.
```

- [ ] **Step 4: Create placeholder directories**

```bash
mkdir -p docs/adr src/features
touch docs/adr/.gitkeep src/features/.gitkeep
```

- [ ] **Step 5: Run the full verification pass**

```bash
pnpm install
pnpm lint
pnpm type-check
pnpm vitest run
pnpm build
```

Expected: every command exits 0. `pnpm build` produces a `dist/` directory.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "chore: finalize tooling config and docs for single-app structure [SCRUM-TBD]

Updates README to match the new structure, confirms .eslintrc and
.gitignore have no leftover monorepo references, adds docs/adr and
src/features placeholders for upcoming plans."
```

---

## Post-plan state

After Task 6, `pnpm build` succeeds, `pnpm test` passes, `pnpm lint` and `pnpm type-check` are clean, and the app renders an AppShell (Sidebar + placeholder nav/projects) with a placeholder main area, fully styled from `design-tokens.json` via Tailwind v4. No feature logic (calendar, tasks, auth) exists yet — those are separate plans per CLAUDE.md's feature boundaries. The `.proto`-generated API client, TanStack Query usage beyond the empty provider, and real route segments (`/week`, `/day`) are explicitly out of scope here.
