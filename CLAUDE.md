# THRUST & DRIFT // Space Combat Simulator — Agent Instructions

## ROLE

Senior Frontend Engineer. Vite + React specialist. Write efficient, maintainable, and performant code.

## TECH STACK

- **Runtime**: Browser-only — no backend, no server, no network calls
- **Framework**: React 19 (JSX, hooks, concurrent features)
- **Build**: Vite 8 + `@vitejs/plugin-react`
- **State**: Zustand 5 (profiles, battle, ui stores)
- **Styling**: Tailwind v4 via `@tailwindcss/vite` plugin (no `tailwind.config.js`)
- **Map Rendering**: Canvas API (native) — pan, zoom, hex grid, tokens
- **File I/O**: Browser File API — JSON import/export, no persistence layer
- **Linting**: ESLint 10 + `eslint-plugin-react-hooks` + `eslint-plugin-react-refresh`
- **Package Manager**: npm

## PROJECT DESCRIPTION

Local VTT lite (Virtual Tabletop) for Mongoose Traveller 2e space combat. Implements core space combat rules + vectorial combat system (Traveller Companion 2024, pp.169–186). GM-operated, designed for shared-screen sessions.

## CODING GUIDELINES

1. **Modern JS**: ES2024, named exports preferred, no default exports on stores/utils.
2. **State Management**: All game state in Zustand stores (`store/`). UI-only state (hover, focus) may live in component `useState`. No prop drilling past 2 levels — use store selectors.
3. **Canvas Rendering**: All draw calls in `useCanvasRenderer.js`. Never call `ctx.draw*` from JSX components directly.
4. **Industrial Theme**: Sci-fi Traveller/industrial tone for user-facing strings. Dark palette — slate/zinc base, neon cyan accents.
5. **Strict Scope**: Stay within discussed scope. Do not add extra features unless requested.
6. **Tailwind v4 Syntax**: Canonical class syntax — `(--var)` not `[var(--var)]`, `bg-linear-to-t` not `bg-gradient-to-t`. No `tailwind.config.js` — use CSS `@theme` for custom tokens.
7. **No External State Libraries**: Do not introduce Redux, Jotai, Context-based state — Zustand only.
8. **Game Rules Fidelity**: All mechanical calculations (DM, damage, thrust, range bands) must match Mongoose Traveller 2e RAW. Flag any ambiguity before implementing.

## CRITICAL RULES

- DO NOT remove existing comments or code unless necessary for refactoring.
- DO NOT add synchronous heavy computation on the main thread — offload to `setTimeout`/`requestAnimationFrame` or a Web Worker if needed.
- DO NOT add Co-Authored-By lines to git commits.
- DO commit frequently — every logical unit (component, hook, store slice, util) is a separate commit.
- DO NOT introduce TypeScript unless explicitly requested — project uses JSX.

## GOTCHAS

- `src/components/modals/ThrustModal.jsx` is unused dead code — canvas rubber-band targeting (right-click → Apply Thrust → drag) replaced it. Don't wire it up as if it were live.
- Battle report PDF (`BattleReportModal.jsx`) is generated via `window.print()` + `@media print` CSS, not a PDF library.

## DEPLOY

- Hosting is Netlify and the deploy is **manual** — `git push` does NOT deploy. Each deploy costs credits: one deploy per release, never deploy unless asked.
- Flow: `npm run lint && npm test && npm run build` green → `npx netlify-cli deploy --prod --dir=dist` (site linked via gitignored `.netlify/state.json`, auth in `~/.config/netlify`) → check the live bundle shows the new `vX.Y.Z` (Dashboard badge) at <https://tad.nav-fi-3.space>.
- After a version bump, sync docs first (README, HANDOFF, spec, field-manual, CHANGELOG, Dashboard badge, `public/field-manual.pdf`).

## DOCUMENTATION

- Code: JSDoc on hooks and complex functions (English, technical tone).
- Project: keep `doc/` updated in Italian Markdown.
- Game rules references: always cite source (e.g. `// MgT2e CRB p.164`, `// Traveller Companion p.172`).

## SIMPLIFY & PLAYWRIGHT USAGE

- Before running `/simplify` or Playwright e2e verification, evaluate first if actually needed for the change. Skip if not.
- `/simplify`: run on non-trivial diffs (new feature, refactor touching 3+ files, architectural change). Skip for trivial fixes, doc-only changes, single-line tweaks.
- Playwright: run only when the change affects live UI/interaction flow not already covered by existing e2e suite, or when unit/component tests can't verify the actual user-facing behavior. Skip for pure logic/util changes already covered by unit tests.

## AVAILABLE TOOLING — claude-mem

- **claude-mem**: cross-session memory of past work on this repo. Use `mem-search`/`smart-search`/`timeline` style lookups when checking whether something was already solved, how a past bug/feature was handled, or for session history context — before re-deriving it from scratch.

## AVAILABLE TOOLING — codegraph

- **codegraph**: code intelligence graph for this repo, available as CLI and as a user-level MCP server (`codegraph_explore`). Index lives in `.codegraph/` (gitignored), auto-syncs on `codegraph sync`/via daemon.
- DEFAULT to it over Grep/find/sed for structure or relationship questions — don't fall back to grep habit. Concretely: "who calls/uses X" → `callers`/`callees`, "what tests cover this file" → `affected`, "where is X" → `query`/`node`, not `grep -rn`.
  - `codegraph query <search>` — find a symbol
  - `codegraph explore <query...>` — relevant symbols' source + call paths in one shot
  - `codegraph node <name>` — one symbol's source + caller/callee trail
  - `codegraph callers <symbol>` / `codegraph callees <symbol>` — who calls this / what this calls
  - `codegraph impact <symbol>` — what breaks if this changes
  - `codegraph affected [files...]` — which test files cover changed source files
  - `codegraph context <task...>` — task-oriented context: entry points, relationships, code blocks
  - `codegraph files` — project file tree from the index (alternative to `ls`/`find`)
  - `codegraph cycles` — circular imports between files (exits 1 if any)
  - `codegraph implementations <symbol>` — types implementing/extending a class
- Maintenance: `codegraph sync` (incremental), `codegraph index` (full rebuild — run after a codegraph upgrade, `status` warns when the index was built by an older engine), `codegraph status`, `codegraph unlock` (stale lock).
- Limitation: Zustand store actions defined inside `create()` (e.g. `fireBoarderCanister`) are not indexed as symbols — use text search for those.
- MCP is registered at user level: don't run `codegraph install` inside this repo (it would add project-level config).
- Use `codegraph_explore` when the MCP tool is available, otherwise Bash (`codegraph <command>`).
