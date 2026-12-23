# BusinessOS AI

BusinessOS AI is a role-based retail operating system connected to a local multi-store marketplace. This repository contains the static Next.js frontend, role-specific dashboard overviews, generated marketplace assets, and the PostgreSQL prototype schema.

## Current frontend

- Customer marketplace with responsive product, category and store sections
- Authentication and business-registration screens
- Role-specific overview dashboards and navigation for Super Admin, Business Owner, Branch Manager, Operations Staff, Cashier, Supplier and Delivery Rider
- Shared BusinessOS design standard in [`FRONTEND_DESIGN_GUIDE.md`](./FRONTEND_DESIGN_GUIDE.md)

Only overview dashboards are implemented for internal roles. Other sidebar destinations are placeholders for future module screens.

## Technology

- Next.js 16
- React 19
- TypeScript
- CSS Modules and Tailwind CSS 4
- PostgreSQL 15+ prototype schema

## Run the frontend

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Useful preview routes:

- `/marketplace`
- `/dashboard`
- `/dashboard/admin`
- `/dashboard/owner`
- `/dashboard/manager`
- `/dashboard/operations`
- `/dashboard/cashier`
- `/dashboard/supplier`
- `/dashboard/rider`

## Database

Database files are stored in [`database/`](./database):

- [`setup.sql`](./database/setup.sql) — schema, tables, indexes, triggers and workflow functions
- [`demo.sql`](./database/demo.sql) — transactional workflow verification that rolls back after testing
- [`database_diagram.png`](./database/database_diagram.png) — current entity relationship diagram
- [`database/README.md`](./database/README.md) — PostgreSQL setup and workflow notes

Create a fresh PostgreSQL database named `businessos_ai_v2`, connect to it, run `database/setup.sql`, and then run `database/demo.sql`. Do not execute the schema over an existing database containing data.

## Validation

```bash
npm run lint
npm run build
```
