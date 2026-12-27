# Bilawal — changes

Entries up to 2026-12-24 were filled in from the git history.

## 2026-12-24 — Platform admin and owner screens
- **Added:** all `admin/*` screens, and owner branches, products, inventory, staff, expenses, reports and settings.
- **Added:** shared components in `app/dashboard/_components/module-ui.tsx`, plus `lib/mock-data/admin-data.ts` and `owner-data.ts`.
- **Fixed:** registrations need verified documents to approve and a reason to reject; only pending ones can be decided, and rejected ones can be reopened.
- **Affects others:** `module-ui.tsx` is shared. Merged into `main` in pull request #1.

## 2026-12-24 — Team guide
- **Added:** `CONTRIBUTING.md` and project conventions in `AGENTS.md`.

## 2026-12-23 — Shared dashboard shell
- **Added:** shared shell, icons, placeholder module routes and `lib/types.ts`.
- **Affects others:** every dashboard screen renders inside this shell and uses these types.
