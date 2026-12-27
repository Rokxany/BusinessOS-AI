# Hamza — changes

## 2026-12-28 — Change log for the team
- **Added:** `changes/` folder and `CLAUDE.md`.
- **Changed:** `AGENTS.md` and `CONTRIBUTING.md` now require a change-log entry before every push.
- **Affects others:** Everyone adds an entry to their own file from now on.

## 2026-12-28 — Procurement and supplier portal
- **Added:** `owner/suppliers`, `owner/purchases`, `manager` and `operations` purchases and receiving, and all `supplier/*` screens.
- **Added:** shared components in `app/dashboard/_components/procurement/`.
- **Added:** `lib/procurement-store.ts` (browser-saved data that follows the rules in `database/setup.sql`) and `lib/mock-data/procurement-data.ts`.
- **Affects others:** Received stock and new supplier invoices live in `lib/procurement-store.ts`. The owner Inventory and Expenses pages still use their own fixed data.
