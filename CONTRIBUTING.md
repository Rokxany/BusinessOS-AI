# BusinessOS AI — Team Screen Development Guide

This guide explains the shared dashboard architecture pushed in commit `d2f360d` and the conventions every developer (and AI coding assistant) must follow when building screens in parallel.

---

## What Changed in the Shared Architecture

1. **Shared Dashboard Shell (`app/dashboard/layout.tsx` & `app/dashboard/dashboard-shell.tsx`):**
   - The Sidebar, Topbar, role accent theme, and active navigation highlighting are automatically applied to every route under `/dashboard/<role>/*`.
   - Individual module pages only render their inner page content — **do not duplicate or render the sidebar or topbar** inside page files.
2. **Real Sidebar Routes (`app/dashboard/dashboard-data.ts`):**
   - Every sidebar navigation item across all 7 roles (`admin`, `owner`, `manager`, `operations`, `cashier`, `supplier`, `rider`) now points to its dedicated URL (e.g. `/dashboard/cashier/pos`, `/dashboard/owner/products`, `/dashboard/supplier/requests`).
3. **Automatic Placeholder Route (`app/dashboard/[role]/[module]/page.tsx`):**
   - Clicking any unbuilt sidebar link displays a placeholder showing the exact file path to create instead of a 404.
   - As soon as you create `app/dashboard/<role>/<module>/page.tsx`, Next.js automatically routes to your page instead of the placeholder.
4. **Shared Database Types (`lib/types.ts`):**
   - Contains TypeScript interfaces and union types matching all 27 tables and enums in `database/setup.sql`.
5. **Shared Dashboard Icons (`app/dashboard/dashboard-icons.tsx`):**
   - Reusable `<DashboardIcon name="..." />` component matching the BusinessOS icon style (`1.8px` outlined stroke).

---

## Rules for Building Screens (Humans & AI Assistants)

1. **Pull `main` first** and create a feature branch for your assigned domain/screens.
2. **Create your route file at the exact sidebar path**, for example:
   - `app/dashboard/cashier/pos/page.tsx`
   - `app/dashboard/owner/products/page.tsx`
   - `app/dashboard/supplier/requests/page.tsx`
3. **Do not modify shared shell files** (`app/dashboard/layout.tsx`, `app/dashboard/dashboard-shell.tsx`, `app/dashboard/dashboard-data.ts`, `app/dashboard/dashboard.module.css`) unless adding a genuinely new sidebar route or shared style agreed with the team. Keep page-specific styles in a colocated `*.module.css` file.
4. **Always use shared types from `@/lib/types`:**
   - Do not invent conflicting field names or status strings for `Brand`, `Branch`, `User`, `Item`, `BranchStock`, `Sale`, `Order`, `PurchaseOrder`, `Supplier`, `Delivery`, `Expense`, etc.
   - Match the exact status workflows from `database/setup.sql` (e.g., PO statuses: `draft | requested | accepted | rejected | processing | dispatched | delivered | received | cancelled`; Sale statuses: `draft | completed | void`; Order statuses: `draft | confirmed | fulfilled | cancelled`).
5. **Separate mock data from UI components:**
   - Place mock data and mock CRUD helpers in a separate module (e.g. `lib/mock-data/<domain>.ts` or a colocated `mock-data.ts`) so they can be swapped for real PostgreSQL API endpoints later without rewriting UI components.
6. **Follow `FRONTEND_DESIGN_GUIDE.md` strictly:**
   - Respect role boundaries — never expose financial or admin controls on restricted roles (e.g., `operations`, `supplier`, `rider`, `cashier`).
   - Use Manrope (`var(--font-dashboard)`) inside dashboards, white cards (`#FFFFFF`) over `#F6F5FA`, primary brand purple `#7131E8` (or `var(--accent)` for role accents), and responsive layouts down to `600px` with no horizontal page overflow.
7. **Next.js 16 Cache Components note:**
   - If you use dynamic client hooks like `useSearchParams()` or `usePathname()` in a Client Component, wrap that component in `<Suspense>` so `npm run build` prerendering succeeds.
8. **Validate before pushing / opening a PR:**
   ```bash
   npm run lint
   npm run build
   ```

---

## Change Log

Every push includes an entry in your own file under [`changes/`](./changes/README.md). Read the other files after pulling to see what is new.
