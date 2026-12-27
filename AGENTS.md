<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, run `npx --no-install next internal agent-feedback-instructions` once from the directory whose `package.json` declares `next` without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->

## BusinessOS AI Project Conventions

Before creating or editing any screen in this repository, read `CONTRIBUTING.md`, `FRONTEND_DESIGN_GUIDE.md`, and `lib/types.ts`.

- **Dashboard shell is shared:** `app/dashboard/layout.tsx` and `app/dashboard/dashboard-shell.tsx` automatically render the Sidebar, Topbar, active nav state, and role accent variables for all `/dashboard/<role>/*` routes. Only render page content inside `app/dashboard/<role>/<module>/page.tsx` — never duplicate the sidebar or topbar.
- **Avoid shared-file merge conflicts:** Do not edit `app/dashboard/layout.tsx`, `app/dashboard/dashboard-shell.tsx`, or `app/dashboard/dashboard-data.ts` unless explicitly asked to add/change navigation routes. Use colocated `*.module.css` files for new screen styles.
- **Use shared schema types (`@/lib/types`):** Always import domain interfaces and status enums from `lib/types.ts` (aligned with `database/setup.sql`). Do not invent incompatible field names or status values.
- **Keep mock data decoupled:** Place mock data and stateful mock helpers in separate files (e.g. `lib/mock-data/` or colocated `mock-data.ts`) so backend PostgreSQL APIs can replace them cleanly later.
- **Follow `FRONTEND_DESIGN_GUIDE.md`:** Respect role permissions, typography, colors, spacing, and mobile breakpoints. Reuse `<DashboardIcon />` from `app/dashboard/dashboard-icons.tsx`.
- **Next.js 16 build check:** Wrap components using `useSearchParams()` / `usePathname()` in `<Suspense>` when needed, and verify changes with `npm run lint` and `npm run build`.


## Change log (required)

- **After pulling:** read `changes/*.md` to see what teammates added or changed.
- **Before every push:** add an entry at the top of your user's own file in `changes/` and commit it with the work. This applies to every push, including small fixes.
- Find the file from `git config user.name` using the table in `changes/README.md`, which also gives the entry format. Never edit another member's file.
