# CLAUDE.md - Planner (frontend)

## Project context

This repository is part of an engineering diploma project (Computer Science, Software Engineering).
The product is a **planner**: tasks + calendar in one app, with **time blocking** (dragging a task onto the calendar creates a time block for it).

The thesis is framed as **the evolution of a product under growth**. The product starts as a deliberately simple v1, and then goes through evolution stages. Each stage follows the same structure:

1. Business trigger (new market, team growth, more users, monetization)
2. Real problem, reproduced by automated user bots (Playwright)
3. Solution, recorded as an ADR with alternatives considered
4. Before/after metric

Because of this, **scope discipline matters more than completeness**. Do not build things that belong to a later stage. If something seems necessary but is out of scope, do not implement it: write a short note in the PR description or propose an ADR in `docs/adr/`.

## Repositories

| Repo     | Purpose                                                        |
|----------|----------------------------------------------------------------|
| `fe`     | This repo. Frontend (React SPA).                               |
| `be`     | Backend monorepo (C#, ASP.NET Core, gRPC + JSON transcoding).  |
| `e2e`    | Playwright e2e tests and user-simulation bots (TypeScript).    |
| `gitops` | Deployment manifests (added later, Argo CD stage).             |

The API contract lives in `.proto` files in the `be` repo. The frontend uses a client generated from them.

## v1 scope

In scope:
- Auth (sign up, sign in, sign out)
- Projects: name, color
- Tasks: title, done, due date (optional), priority (low / medium / high), project (optional), estimated duration (optional)
- Events: title, start, end. One-off only, **no recurrence**
- Week view (default) and day view
- Tasks with a due date are visible in the calendar
- "Unscheduled" panel with tasks that have no time block
- Time blocking: drag a task from the panel onto the calendar to create a time block
- Quick add task from the panel

Out of scope for v1 (each one is a future evolution stage, do not implement):
- i18n and translation keys, multiple languages
- Time zone handling beyond: store UTC, display in browser local time
- Recurring events
- Shared projects, realtime sync
- Reminders and notifications
- AI features (assistant, AI dashboards)
- Subscriptions, payments, feature flags
- Month view
- Monorepo structure (see below)
- Dark mode

## Tech stack

- React + TypeScript (strict mode)
- Vite
- TanStack Router (file-based routing)
- TanStack Query for server state
- React Aria Components for interactive primitives (buttons, dialogs, menus, date pickers, checkboxes)
- Tailwind CSS v4, theme generated from `design-tokens.json`
- Vitest + Testing Library for unit and component tests
- pnpm

Do not add a new dependency without stating why in the PR description.

## Structure (v1: single app)

```
src/
  app/
    providers/        # QueryClient, auth
    router/           # route tree
    layout/
      AppShell.tsx    # sidebar + header + <Outlet/>
      Sidebar.tsx
  features/
    calendar/         # week/day grid, event blocks, time blocks
    tasks/            # task list, quick add, task card
    projects/         # projects list (used by Sidebar)
    auth/
  ui/                 # design system components on React Aria + Tailwind
  shared/             # hooks, utils, api client
  styles/
    theme.css         # Tailwind @theme generated from design-tokens.json
docs/
  adr/                # Architecture Decision Records
```

Rules:
- `features/*` may import from `ui/` and `shared/`, never from another feature directly. Shared logic goes to `shared/`.
- The sidebar is part of the app shell, not a separate app. It is layout only; data comes from `features/projects`.
- Moving to a pnpm workspaces + Turborepo monorepo (`apps/web`, `packages/ui`, `packages/i18n`, `packages/api-client`) is a planned evolution stage, triggered when a second consumer appears (landing page, admin, Storybook). Keep the code easy to extract, but do not do it now.

## Design

The visual reference is the week view mockup. All values come from `design-tokens.json`. **Never hardcode colors, radii or font sizes in components**: use Tailwind classes mapped to tokens.

Layout of the main screen:
- Left: sidebar (~220px). Logo, main nav (Inbox with count, Today, Week), then "Projects" section with a color square per project.
- Right: main area. Header row: week range title (h1), prev / next / Today buttons, segmented control Day / Week / Month, primary "New task" button.
- Below the header: week calendar (white panel, 8-column grid: time gutter + 7 days) and the "Unscheduled" panel (~280px) on the right.
- Calendar: hour rows of 60px split into two 30-min slots, faint hour lines, today's column has a tinted background and accent-colored header, current time shown as a 2px accent line.
- Events are solid blocks. Task time blocks are dashed-border blocks with "Task · 1h" in mono.
- On narrow screens the sidebar stacks above the content, the panel goes below the calendar, and the calendar scrolls horizontally inside its own box. No horizontal page scroll.

Typography: IBM Plex Sans for UI, IBM Plex Mono for times, counts and durations.

## Accessibility (non-negotiable, accessibility is a planned thesis stage)

- Use real elements: `<button>`, `<a href>`, `<input>` with `<label>`. Never `onClick` on a `div` or `span`.
- Icon-only buttons have `aria-label`. Decorative SVGs have `aria-hidden="true"`.
- Touch targets at least 44x44px.
- Text contrast at least 4.5:1 (3:1 for 24px+). The token palette already meets this, do not lighten text colors.
- Visible focus ring on every interactive element (`focus-visible`).
- Everything reachable and operable by keyboard, including time blocking (provide a keyboard alternative to drag-and-drop, e.g. "Schedule..." action with a time picker).
- Current page in nav uses `aria-current="page"`. Segmented control buttons use `aria-pressed`.
- Calendar grid must be understandable by a screen reader: each day column labeled with full date, each block announces title, time range and type (event or task).

## Testing

- Unit/component tests next to the code: `*.test.tsx`.
- Add `data-testid` only when there is no accessible role/name to select by. Prefer `getByRole`.
- E2e tests live in the `e2e` repo, not here.

## Process

- Jira project key: `BI`. Every PR title must reference a ticket key (commit messages referencing it are optional, not required).
- Every Jira ticket title starts with `[FE]` (this repo) or `[BE]` (the backend repo), so the backlog is scannable by repo at a glance.
- Branch: `BI-123-short-description`
- Commits: Conventional Commits, e.g. `feat(tasks): add quick add form`; include `[BI-123]` if convenient, not mandatory.
- PR title: `BI-123: Short description`. PR description: what, why, how to test, screenshots for UI changes.
- **Do not start non-trivial work without an existing ticket covering it.** Create the `BI-` ticket first if one doesn't exist yet.
- ADRs (`docs/adr/NNNN-title.md`: Context, Options, Decision, Consequences) are **optional here for now** — `be` is the priority repo and requires them for every significant decision (see its `CLAUDE.md`). Write one here too if a frontend decision is genuinely worth preserving, but it's not required while focus is on `be`.
- Do not add AI attribution (`Co-Authored-By: Claude`, "Generated with Claude Code", etc.) to commits or PRs. The university's AI-disclosure policy has been confirmed and does not require it.
