# BusinessOS AI — PostgreSQL v2

B2B means supplier procurement, not wholesale selling. 27 tables: 15 retail/marketplace tables, 11 procurement/inventory tables and 1 authentication-session table. PostgreSQL 15+.

## Installation
Create a fresh database in pgAdmin (`CREATE DATABASE businessos_ai_v2;`), connect to it, open setup.sql in Query Tool and execute. Run demo.sql afterwards; it asserts inventory and payable balances and rolls back. This is a replacement schema, not an in-place migration; do not run over the previous schema or delete existing data.

## Workflow
Retailer creates a supplier, links it through brand_suppliers, and associates a supplier-role user through supplier_users. Retailer creates a draft purchase_orders record and purchase_order_items with quantity and agreed unit cost. Call `businessos.update_purchase_status(order_id, authenticated_user_id, 'requested')`. Supplier can call the same function for accepted/rejected, processing, dispatched, delivered. Only retailer owner or branch manager calls `businessos.receive_purchase(order_id, authenticated_user_id)` after verifying the full shipment. This atomically adds stock and records receipt and status. POS completed sales and confirmed B2C orders deduct stock; void/cancellation restores it. Record supplier invoice and payments; query `businessos.supplier_balances` filtered by retailer brand. Payments are recorded, not transferred.

## Access rules and limitations
Use a trusted backend only; never expose database credentials or accept actor IDs from client input. Supplier API must filter assigned purchase orders by supplier_users and exclude drafts; allow only status function, not direct writes or finance access. Retailer API must scope all queries by authenticated brand and branch and validate requested_by. PUBLIC table/function access revoked; backend permissions, authentication and row-level security must be implemented before deployment. Schema owner can bypass workflow via direct writes; restrict all application writes to validated backend operations. Invoice edits must be restricted after payments; invoice amount is entered by retailer, not automatically derived. Single full receipt and one invoice per purchase order are prototype assumptions; partial deliveries, returns, tax, currencies, cost-of-goods accounting and general ledger are not implemented. Inventory movements retain before/after quantities, movement types, actors and source IDs; separate opening-stock, adjustment and transfer workflows are not implemented yet. Expenses remain separate; avoid counting supplier invoices twice. No supplier storefront or wholesale pricing. SQL has not been executed against a PostgreSQL server here.

## Files
setup.sql: complete schema, indexes, triggers, functions and balance view.
demo.sql: example procurement, payments, POS/B2C and cancellation tests.
database_diagram.png / .svg: ER map generated from actual schema foreign keys.
