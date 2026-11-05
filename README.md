# Planner — Frontend

React SPA: tasks + calendar with time blocking. See `CLAUDE.md` for full project context, scope, and conventions.

## Stack

React 18 · TypeScript (strict) · Vite · TanStack Router (file-based) · TanStack Query · React Aria Components · Tailwind CSS v4 · Vitest + Testing Library · pnpm

## Setup

```bash
pnpm install
pnpm dev        # http://localhost:5173
```

## Scripts

- `pnpm dev` — start dev server
- `pnpm build` — type-check and build for production
- `pnpm preview` — preview the production build
- `pnpm test` — run the test suite once
- `pnpm test:watch` — run tests in watch mode
- `pnpm lint` — lint
- `pnpm type-check` — type-check without emitting

## Structure

```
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
```

Theme values come from `design-tokens.json` — never hardcode colors, radii, or font sizes in components.
