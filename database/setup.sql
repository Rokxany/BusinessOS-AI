-- BusinessOS AI | PostgreSQL 15+ | run in a NEW database as schema owner
BEGIN;
CREATE SCHEMA businessos;
SET search_path TO businessos, public;
CREATE TYPE user_role AS ENUM (
 'super_admin','business_owner','branch_manager','operations_staff',
 'cashier','customer','supplier','rider'
);
CREATE TABLE brands (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), name text NOT NULL UNIQUE,
 status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected')),
 marketplace_enabled boolean NOT NULL DEFAULT false, procurement_enabled boolean NOT NULL DEFAULT false);
CREATE TABLE branches (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), brand_id uuid NOT NULL REFERENCES brands,
 name text NOT NULL, address text, lat numeric CHECK(lat BETWEEN -90 AND 90), lng numeric CHECK(lng BETWEEN -180 AND 180),
 type text NOT NULL DEFAULT 'retail' CHECK(type IN ('retail','warehouse')), UNIQUE(brand_id,id));
CREATE TABLE users (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), brand_id uuid REFERENCES brands, branch_id uuid,
 name text NOT NULL, email text NOT NULL, password_hash text NOT NULL, role user_role NOT NULL,
 is_active boolean NOT NULL DEFAULT true,
 created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
 last_login_at timestamptz,
 FOREIGN KEY(brand_id,branch_id) REFERENCES branches(brand_id,id),
 CHECK(branch_id IS NULL OR brand_id IS NOT NULL),
 CHECK((role IN ('super_admin','customer','supplier','rider') AND brand_id IS NULL AND branch_id IS NULL) OR
 (role='business_owner' AND brand_id IS NOT NULL AND branch_id IS NULL) OR
 (role IN ('branch_manager','operations_staff','cashier') AND brand_id IS NOT NULL AND branch_id IS NOT NULL)));
CREATE UNIQUE INDEX users_email_unique ON users(lower(email));
CREATE TABLE auth_sessions (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL REFERENCES users ON DELETE CASCADE,
 refresh_token_hash text NOT NULL UNIQUE, expires_at timestamptz NOT NULL,
 revoked_at timestamptz, created_at timestamptz NOT NULL DEFAULT now(),
 CHECK(expires_at>created_at), CHECK(revoked_at IS NULL OR revoked_at>=created_at));
CREATE INDEX auth_sessions_user_idx ON auth_sessions(user_id);
CREATE INDEX auth_sessions_expiry_idx ON auth_sessions(expires_at) WHERE revoked_at IS NULL;
CREATE FUNCTION set_updated_at() RETURNS trigger LANGUAGE plpgsql SET search_path=businessos,pg_temp AS $$
BEGIN NEW.updated_at:=now(); RETURN NEW; END $$;
CREATE TRIGGER users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TABLE categories (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), parent_id uuid REFERENCES categories, name text NOT NULL,
 CHECK(parent_id IS DISTINCT FROM id));
CREATE TABLE items (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), brand_id uuid NOT NULL REFERENCES brands,
 category_id uuid REFERENCES categories, sku text NOT NULL CHECK(nullif(btrim(sku),'') IS NOT NULL),
 name text NOT NULL CHECK(nullif(btrim(name),'') IS NOT NULL), barcode text,
 description text, manufacturer text, model text, unit text NOT NULL DEFAULT 'piece' CHECK(nullif(btrim(unit),'') IS NOT NULL),
 cost_price numeric(14,2) NOT NULL DEFAULT 0 CHECK(cost_price>=0), base_price numeric(14,2) NOT NULL CHECK(base_price>=0),
 attributes jsonb NOT NULL DEFAULT '{}', is_active boolean NOT NULL DEFAULT true,
 marketplace_visible boolean NOT NULL DEFAULT false, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(brand_id,id), UNIQUE(brand_id,barcode), CHECK(NOT marketplace_visible OR is_active));
CREATE UNIQUE INDEX items_brand_sku_unique ON items(brand_id,lower(sku));
CREATE TRIGGER items_updated_at BEFORE UPDATE ON items FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TABLE item_images (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), brand_id uuid NOT NULL, item_id uuid NOT NULL,
 image_url text NOT NULL CHECK(nullif(btrim(image_url),'') IS NOT NULL), alt_text text,
 display_order integer NOT NULL DEFAULT 0 CHECK(display_order>=0), is_primary boolean NOT NULL DEFAULT false,
 created_at timestamptz NOT NULL DEFAULT now(), FOREIGN KEY(brand_id,item_id) REFERENCES items(brand_id,id),
 UNIQUE(item_id,image_url));
CREATE UNIQUE INDEX item_images_one_primary ON item_images(item_id) WHERE is_primary;
CREATE INDEX item_images_item_order_idx ON item_images(item_id,display_order);
CREATE TABLE branch_stock (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), brand_id uuid NOT NULL, branch_id uuid NOT NULL, item_id uuid NOT NULL,
 quantity integer NOT NULL DEFAULT 0 CHECK(quantity>=0), price_override numeric(14,2) CHECK(price_override>=0),
 FOREIGN KEY(brand_id,branch_id) REFERENCES branches(brand_id,id), FOREIGN KEY(brand_id,item_id) REFERENCES items(brand_id,id), UNIQUE(branch_id,item_id));
CREATE TABLE inventory_movements (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), brand_id uuid NOT NULL, branch_id uuid NOT NULL, item_id uuid NOT NULL,
 movement_type text NOT NULL CHECK(movement_type IN ('purchase_receipt','pos_sale','pos_void','online_order','order_cancel','stock_adjustment','transfer_in','transfer_out','opening_stock')),
 quantity_before integer NOT NULL CHECK(quantity_before>=0), delta integer NOT NULL CHECK(delta<>0),
 quantity_after integer NOT NULL CHECK(quantity_after>=0 AND quantity_after=quantity_before+delta),
 actor_id uuid REFERENCES users, source_id uuid, note text, created_at timestamptz NOT NULL DEFAULT now(),
 FOREIGN KEY(brand_id,branch_id) REFERENCES branches(brand_id,id), FOREIGN KEY(brand_id,item_id) REFERENCES items(brand_id,id));
CREATE INDEX inventory_movements_branch_item_date_idx ON inventory_movements(branch_id,item_id,created_at DESC);
CREATE INDEX inventory_movements_source_idx ON inventory_movements(source_id) WHERE source_id IS NOT NULL;
CREATE TABLE orders (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), brand_id uuid NOT NULL, buyer_id uuid NOT NULL REFERENCES users, branch_id uuid NOT NULL,
 status text NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','confirmed','fulfilled','cancelled')),
 fulfillment text NOT NULL CHECK(fulfillment IN ('pickup','delivery')), payment_method text NOT NULL CHECK(payment_method IN ('COD','online','sandbox')),
 total numeric(14,2) NOT NULL DEFAULT 0 CHECK(total>=0), requested_date timestamptz, created_at timestamptz NOT NULL DEFAULT now(),
 FOREIGN KEY(brand_id,branch_id) REFERENCES branches(brand_id,id), UNIQUE(brand_id,id));
CREATE TABLE order_items (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), brand_id uuid NOT NULL, order_id uuid NOT NULL, item_id uuid NOT NULL,
 qty integer NOT NULL CHECK(qty>0), unit_price numeric(14,2) NOT NULL CHECK(unit_price>=0), discount numeric(14,2) NOT NULL DEFAULT 0 CHECK(discount>=0), tax numeric(14,2) NOT NULL DEFAULT 0 CHECK(tax>=0),
 total numeric(14,2) GENERATED ALWAYS AS (qty*unit_price-discount+tax) STORED,
 CHECK(discount<=qty*unit_price), FOREIGN KEY(brand_id,order_id) REFERENCES orders(brand_id,id), FOREIGN KEY(brand_id,item_id) REFERENCES items(brand_id,id), UNIQUE(order_id,item_id));
CREATE SEQUENCE sale_receipt_number_seq;
CREATE TABLE sales (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 receipt_number text NOT NULL UNIQUE DEFAULT ('POS-'||to_char(nextval('sale_receipt_number_seq'),'FM000000000')),
 brand_id uuid NOT NULL, branch_id uuid NOT NULL, cashier_id uuid NOT NULL REFERENCES users,
 subtotal numeric(14,2) NOT NULL DEFAULT 0 CHECK(subtotal>=0),
 discount numeric(14,2) NOT NULL DEFAULT 0 CHECK(discount>=0 AND discount<=subtotal),
 tax numeric(14,2) NOT NULL DEFAULT 0 CHECK(tax>=0),
 total numeric(14,2) NOT NULL DEFAULT 0 CHECK(total>=0),
 payment_method text CHECK(payment_method IS NULL OR payment_method IN ('cash','card','mobile_wallet')),
 amount_received numeric(14,2) CHECK(amount_received IS NULL OR amount_received>=0),
 change_amount numeric(14,2) NOT NULL DEFAULT 0 CHECK(change_amount>=0),
 status text NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','completed','void')),
 created_at timestamptz NOT NULL DEFAULT now(), completed_at timestamptz,
 voided_at timestamptz, voided_by uuid REFERENCES users, void_reason text,
 FOREIGN KEY(brand_id,branch_id) REFERENCES branches(brand_id,id), UNIQUE(brand_id,id),
 CHECK((status='draft' AND completed_at IS NULL AND voided_at IS NULL AND voided_by IS NULL AND void_reason IS NULL) OR
       (status='completed' AND completed_at IS NOT NULL AND voided_at IS NULL AND voided_by IS NULL AND void_reason IS NULL) OR
       (status='void' AND completed_at IS NOT NULL AND voided_at IS NOT NULL AND voided_by IS NOT NULL AND nullif(btrim(void_reason),'') IS NOT NULL)));
CREATE TABLE sale_items (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), brand_id uuid NOT NULL, sale_id uuid NOT NULL, item_id uuid NOT NULL,
 qty integer NOT NULL CHECK(qty>0), unit_price numeric(14,2) NOT NULL CHECK(unit_price>=0), discount numeric(14,2) NOT NULL DEFAULT 0 CHECK(discount>=0),
 total numeric(14,2) GENERATED ALWAYS AS(qty*unit_price-discount) STORED, CHECK(discount<=qty*unit_price),
 FOREIGN KEY(brand_id,sale_id) REFERENCES sales(brand_id,id), FOREIGN KEY(brand_id,item_id) REFERENCES items(brand_id,id), UNIQUE(sale_id,item_id));
-- Future phase tables
CREATE TABLE expenses(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), branch_id uuid NOT NULL REFERENCES branches, amount numeric(14,2) NOT NULL CHECK(amount>=0), note text, date date NOT NULL DEFAULT current_date);
CREATE TABLE deliveries(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), order_id uuid NOT NULL UNIQUE REFERENCES orders, rider_id uuid REFERENCES users, status text NOT NULL DEFAULT 'pending', fee numeric(14,2) NOT NULL DEFAULT 0 CHECK(fee>=0));
CREATE TABLE carts(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), buyer_id uuid NOT NULL REFERENCES users, branch_id uuid NOT NULL, item_id uuid NOT NULL, brand_id uuid NOT NULL, qty integer NOT NULL CHECK(qty>0), FOREIGN KEY(brand_id,branch_id) REFERENCES branches(brand_id,id), FOREIGN KEY(brand_id,item_id) REFERENCES items(brand_id,id), UNIQUE(buyer_id,branch_id,item_id));
CREATE TABLE reviews(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), buyer_id uuid NOT NULL REFERENCES users, item_id uuid REFERENCES items, branch_id uuid REFERENCES branches, rating integer NOT NULL CHECK(rating BETWEEN 1 AND 5), comment text, CHECK(num_nonnulls(item_id,branch_id)=1));
CREATE INDEX branches_brand_idx ON branches(brand_id);
CREATE INDEX items_brand_category_idx ON items(brand_id,category_id);
CREATE INDEX orders_branch_status_idx ON orders(branch_id,status);
CREATE INDEX orders_buyer_idx ON orders(buyer_id);
CREATE INDEX sales_branch_date_idx ON sales(branch_id,created_at);
CREATE INDEX stock_item_idx ON branch_stock(item_id);
-- Atomic stock change: branch_stock is the live balance; inventory_movements is its audit history.
CREATE FUNCTION change_stock(p_branch uuid,p_item uuid,p_delta integer,p_movement_type text,p_source_id uuid DEFAULT NULL,p_actor uuid DEFAULT NULL,p_note text DEFAULT NULL) RETURNS void LANGUAGE plpgsql SET search_path=businessos,pg_temp AS $$
DECLARE v_brand uuid; v_before integer; v_after integer;
BEGIN
 IF p_delta=0 THEN RAISE EXCEPTION 'Stock change cannot be zero'; END IF;
 SELECT brand_id,quantity INTO v_brand,v_before FROM branch_stock WHERE branch_id=p_branch AND item_id=p_item FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Missing stock row for item %',p_item; END IF;
 v_after:=v_before+p_delta;
 IF v_after<0 THEN RAISE EXCEPTION 'Insufficient stock for item %',p_item; END IF;
 UPDATE branch_stock SET quantity=v_after WHERE branch_id=p_branch AND item_id=p_item;
 INSERT INTO inventory_movements(brand_id,branch_id,item_id,movement_type,quantity_before,delta,quantity_after,actor_id,source_id,note)
 VALUES(v_brand,p_branch,p_item,p_movement_type,v_before,p_delta,v_after,p_actor,p_source_id,p_note);
END $$;
-- Lock parent when editing lines; prevent editing posted transactions.
CREATE FUNCTION guard_lines() RETURNS trigger LANGUAGE plpgsql SET search_path=businessos,pg_temp AS $$
DECLARE s text; pid uuid;
BEGIN
 IF TG_TABLE_NAME='order_items' THEN
  IF TG_OP='UPDATE' AND NEW.order_id<>OLD.order_id THEN RAISE EXCEPTION 'Cannot move line'; END IF;
  pid:=CASE WHEN TG_OP='DELETE' THEN OLD.order_id ELSE NEW.order_id END;
  SELECT status INTO s FROM orders WHERE id=pid FOR UPDATE;
 ELSE
  IF TG_OP='UPDATE' AND NEW.sale_id<>OLD.sale_id THEN RAISE EXCEPTION 'Cannot move line'; END IF;
  pid:=CASE WHEN TG_OP='DELETE' THEN OLD.sale_id ELSE NEW.sale_id END;
  SELECT status INTO s FROM sales WHERE id=pid FOR UPDATE;
 END IF;
 IF s IS DISTINCT FROM 'draft' THEN RAISE EXCEPTION 'Only draft lines may be edited'; END IF;
 IF TG_OP='DELETE' THEN RETURN OLD; END IF; RETURN NEW;
END $$;
CREATE TRIGGER order_line_guard BEFORE INSERT OR UPDATE OR DELETE ON order_items FOR EACH ROW EXECUTE FUNCTION guard_lines();
CREATE TRIGGER sale_line_guard BEFORE INSERT OR UPDATE OR DELETE ON sale_items FOR EACH ROW EXECUTE FUNCTION guard_lines();
CREATE FUNCTION post_transaction() RETURNS trigger LANGUAGE plpgsql SET search_path=businessos,pg_temp AS $$
DECLARE r record; n integer; subtotal numeric;
BEGIN
 IF TG_OP='INSERT' THEN IF NEW.status<>'draft' THEN RAISE EXCEPTION 'Create as draft first'; END IF; RETURN NEW; END IF;
 IF TG_OP='DELETE' THEN IF OLD.status<>'draft' THEN RAISE EXCEPTION 'Cannot delete posted transaction'; END IF; RETURN OLD; END IF;
 IF OLD.status<>'draft' THEN
  IF TG_TABLE_NAME='sales' AND OLD.status='completed' AND NEW.status='void' THEN
   IF (to_jsonb(NEW)-'status'-'voided_at'-'voided_by'-'void_reason') IS DISTINCT FROM
      (to_jsonb(OLD)-'status'-'voided_at'-'voided_by'-'void_reason') THEN RAISE EXCEPTION 'Posted transaction is immutable'; END IF;
  ELSIF (to_jsonb(NEW)-'status') IS DISTINCT FROM (to_jsonb(OLD)-'status') THEN RAISE EXCEPTION 'Posted transaction is immutable';
  END IF;
 END IF;
 IF NEW.status=OLD.status THEN RETURN NEW; END IF;
 IF TG_TABLE_NAME='orders' THEN
  IF OLD.status='draft' AND NEW.status='confirmed' THEN
   IF NOT EXISTS(SELECT 1 FROM users WHERE id=NEW.buyer_id AND role='customer') THEN RAISE EXCEPTION 'Invalid customer'; END IF;
   IF NOT EXISTS(SELECT 1 FROM brands WHERE id=NEW.brand_id AND status='approved' AND marketplace_enabled) THEN RAISE EXCEPTION 'Channel disabled'; END IF;
   SELECT count(*),coalesce(sum(total),0) INTO n,subtotal FROM order_items WHERE order_id=NEW.id;
   IF n=0 THEN RAISE EXCEPTION 'Empty order'; END IF;
    FOR r IN SELECT l.item_id,l.qty,i.is_active,i.marketplace_visible FROM order_items l JOIN items i ON i.id=l.item_id WHERE l.order_id=NEW.id ORDER BY l.item_id LOOP
    IF NOT r.is_active THEN RAISE EXCEPTION 'Inactive item'; END IF;
     IF NOT r.marketplace_visible THEN RAISE EXCEPTION 'Item is hidden from marketplace'; END IF;
    PERFORM change_stock(NEW.branch_id,r.item_id,-r.qty,'online_order',NEW.id,NEW.buyer_id,'Marketplace order confirmed');
   END LOOP; NEW.total:=subtotal;
  ELSIF OLD.status='confirmed' AND NEW.status='cancelled' THEN
   FOR r IN SELECT item_id,qty FROM order_items WHERE order_id=NEW.id ORDER BY item_id LOOP PERFORM change_stock(NEW.branch_id,r.item_id,r.qty,'order_cancel',NEW.id,NULL,'Marketplace order cancelled'); END LOOP;
  ELSIF (OLD.status='confirmed' AND NEW.status='fulfilled') OR (OLD.status='draft' AND NEW.status='cancelled') THEN NULL;
  ELSE RAISE EXCEPTION 'Invalid order transition'; END IF;
 ELSE
  IF OLD.status='draft' AND NEW.status='completed' THEN
   IF NOT EXISTS(SELECT 1 FROM users WHERE id=NEW.cashier_id AND role='cashier' AND brand_id=NEW.brand_id AND branch_id=NEW.branch_id) THEN RAISE EXCEPTION 'Invalid cashier'; END IF;
   SELECT count(*),coalesce(sum(total),0) INTO n,subtotal FROM sale_items WHERE sale_id=NEW.id;
   IF n=0 THEN RAISE EXCEPTION 'Empty sale'; END IF;
   NEW.subtotal:=subtotal;
   IF NEW.discount>NEW.subtotal THEN RAISE EXCEPTION 'Sale discount exceeds subtotal'; END IF;
   NEW.total:=NEW.subtotal-NEW.discount+NEW.tax;
   IF NEW.payment_method IS NULL OR NEW.amount_received IS NULL THEN RAISE EXCEPTION 'Payment details are required'; END IF;
   IF NEW.payment_method='cash' THEN
    IF NEW.amount_received<NEW.total THEN RAISE EXCEPTION 'Cash received is less than total'; END IF;
    NEW.change_amount:=NEW.amount_received-NEW.total;
   ELSE
    IF NEW.amount_received<>NEW.total THEN RAISE EXCEPTION 'Non-cash payment must equal total'; END IF;
    NEW.change_amount:=0;
   END IF;
   FOR r IN SELECT l.item_id,l.qty,i.is_active FROM sale_items l JOIN items i ON i.id=l.item_id WHERE l.sale_id=NEW.id ORDER BY l.item_id LOOP IF NOT r.is_active THEN RAISE EXCEPTION 'Inactive item'; END IF; PERFORM change_stock(NEW.branch_id,r.item_id,-r.qty,'pos_sale',NEW.id,NEW.cashier_id,'POS sale completed'); END LOOP;
   NEW.completed_at:=now();
  ELSIF OLD.status='completed' AND NEW.status='void' THEN
    IF NEW.voided_by IS NULL OR nullif(btrim(NEW.void_reason),'') IS NULL THEN RAISE EXCEPTION 'Void actor and reason are required'; END IF;
    IF NOT EXISTS(SELECT 1 FROM users WHERE id=NEW.voided_by AND is_active AND brand_id=NEW.brand_id AND
      (role='business_owner' OR (role IN ('branch_manager','cashier') AND branch_id=NEW.branch_id))) THEN RAISE EXCEPTION 'User cannot void this sale'; END IF;
    FOR r IN SELECT item_id,qty FROM sale_items WHERE sale_id=NEW.id ORDER BY item_id LOOP PERFORM change_stock(NEW.branch_id,r.item_id,r.qty,'pos_void',NEW.id,NEW.voided_by,NEW.void_reason); END LOOP;
    NEW.voided_at:=now();
  ELSE RAISE EXCEPTION 'Invalid sale transition'; END IF;
 END IF; RETURN NEW;
END $$;
CREATE TRIGGER orders_post BEFORE INSERT OR UPDATE OR DELETE ON orders FOR EACH ROW EXECUTE FUNCTION post_transaction();
CREATE TRIGGER sales_post BEFORE INSERT OR UPDATE OR DELETE ON sales FOR EACH ROW EXECUTE FUNCTION post_transaction();
-- Procurement: suppliers have no catalog or selling channel.
CREATE TABLE suppliers(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), name text NOT NULL, email text, phone text);
CREATE TABLE brand_suppliers(brand_id uuid REFERENCES brands, supplier_id uuid REFERENCES suppliers, active boolean NOT NULL DEFAULT true, PRIMARY KEY(brand_id,supplier_id));
CREATE TABLE supplier_users(user_id uuid PRIMARY KEY REFERENCES users, supplier_id uuid NOT NULL REFERENCES suppliers);
CREATE TABLE purchase_orders(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), brand_id uuid NOT NULL, branch_id uuid NOT NULL, supplier_id uuid NOT NULL, requested_by uuid NOT NULL REFERENCES users, status text NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','requested','accepted','rejected','processing','dispatched','delivered','received','cancelled')), requested_date date, created_at timestamptz NOT NULL DEFAULT now(), FOREIGN KEY(brand_id,branch_id) REFERENCES branches(brand_id,id), FOREIGN KEY(brand_id,supplier_id) REFERENCES brand_suppliers, UNIQUE(brand_id,id));
CREATE TABLE purchase_order_items(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), brand_id uuid NOT NULL, purchase_order_id uuid NOT NULL, item_id uuid NOT NULL, qty int NOT NULL CHECK(qty>0), unit_cost numeric(14,2) NOT NULL CHECK(unit_cost>=0), FOREIGN KEY(brand_id,purchase_order_id) REFERENCES purchase_orders(brand_id,id), FOREIGN KEY(brand_id,item_id) REFERENCES items(brand_id,id), UNIQUE(purchase_order_id,item_id));
CREATE TABLE purchase_status_history(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), purchase_order_id uuid NOT NULL REFERENCES purchase_orders, changed_by uuid NOT NULL REFERENCES users, status text NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE goods_receipts(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), purchase_order_id uuid NOT NULL UNIQUE REFERENCES purchase_orders, received_by uuid NOT NULL REFERENCES users, received_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE goods_receipt_items(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), receipt_id uuid NOT NULL REFERENCES goods_receipts, purchase_order_item_id uuid NOT NULL UNIQUE REFERENCES purchase_order_items, qty int NOT NULL CHECK(qty>0));
CREATE TABLE supplier_invoices(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), purchase_order_id uuid NOT NULL UNIQUE REFERENCES purchase_orders, invoice_no text NOT NULL, amount numeric(14,2) NOT NULL CHECK(amount>=0), due_date date);
CREATE TABLE supplier_payments(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), invoice_id uuid NOT NULL REFERENCES supplier_invoices, amount numeric(14,2) NOT NULL CHECK(amount>0), paid_at timestamptz NOT NULL DEFAULT now(), reference text);
CREATE INDEX purchase_supplier_status ON purchase_orders(supplier_id,status);
CREATE INDEX purchase_brand_branch ON purchase_orders(brand_id,branch_id);
CREATE INDEX supplier_payments_invoice ON supplier_payments(invoice_id);
CREATE VIEW supplier_balances AS SELECT p.brand_id,p.supplier_id,i.id AS invoice_id,i.amount,coalesce(sum(t.amount),0) AS paid,i.amount-coalesce(sum(t.amount),0) AS outstanding FROM supplier_invoices i JOIN purchase_orders p ON p.id=i.purchase_order_id LEFT JOIN supplier_payments t ON t.invoice_id=i.id GROUP BY p.brand_id,p.supplier_id,i.id,i.amount;
-- Actor IDs must come from authenticated backend sessions, never request bodies.
CREATE FUNCTION update_purchase_status(p_order uuid,p_actor uuid,p_status text) RETURNS void LANGUAGE plpgsql SET search_path=businessos,pg_temp AS $$
DECLARE o purchase_orders%ROWTYPE; supplier_ok boolean; staff_ok boolean;
BEGIN
 SELECT * INTO STRICT o FROM purchase_orders WHERE id=p_order FOR UPDATE;
 SELECT EXISTS(SELECT 1 FROM supplier_users su JOIN users u ON u.id=su.user_id WHERE su.user_id=p_actor AND su.supplier_id=o.supplier_id AND u.role='supplier') INTO supplier_ok;
 SELECT EXISTS(SELECT 1 FROM users WHERE id=p_actor AND brand_id=o.brand_id AND
  (role='business_owner' OR (role IN ('branch_manager','operations_staff') AND branch_id=o.branch_id))) INTO staff_ok;
 IF NOT ((staff_ok AND ((o.status='draft' AND p_status='requested') OR (o.status IN ('draft','requested') AND p_status='cancelled'))) OR (supplier_ok AND ((o.status='requested' AND p_status IN ('accepted','rejected')) OR (o.status='accepted' AND p_status='processing') OR (o.status='processing' AND p_status='dispatched') OR (o.status='dispatched' AND p_status='delivered')))) THEN RAISE EXCEPTION 'Unauthorized or invalid status transition'; END IF;
 IF p_status='requested' AND (NOT EXISTS(SELECT 1 FROM purchase_order_items WHERE purchase_order_id=p_order) OR NOT EXISTS(SELECT 1 FROM brand_suppliers WHERE brand_id=o.brand_id AND supplier_id=o.supplier_id AND active)) THEN RAISE EXCEPTION 'Empty request or inactive supplier'; END IF;
 UPDATE purchase_orders SET status=p_status WHERE id=p_order;
 INSERT INTO purchase_status_history(purchase_order_id,changed_by,status) VALUES(p_order,p_actor,p_status);
END $$;
-- Prototype: one complete receipt per order; retailer confirms, supplier cannot post stock.
CREATE FUNCTION receive_purchase(p_order uuid,p_actor uuid) RETURNS uuid LANGUAGE plpgsql SET search_path=businessos,pg_temp AS $$
DECLARE o purchase_orders%ROWTYPE; r record; receipt uuid;
BEGIN
 SELECT * INTO STRICT o FROM purchase_orders WHERE id=p_order FOR UPDATE;
 IF o.status<>'delivered' OR NOT EXISTS(SELECT 1 FROM users WHERE id=p_actor AND brand_id=o.brand_id AND
  (role='business_owner' OR (role IN ('branch_manager','operations_staff') AND branch_id=o.branch_id))) THEN RAISE EXCEPTION 'Receipt not allowed'; END IF;
 INSERT INTO goods_receipts(purchase_order_id,received_by) VALUES(p_order,p_actor) RETURNING id INTO receipt;
 FOR r IN SELECT * FROM purchase_order_items WHERE purchase_order_id=p_order ORDER BY item_id LOOP
 INSERT INTO branch_stock(brand_id,branch_id,item_id,quantity) VALUES(o.brand_id,o.branch_id,r.item_id,0) ON CONFLICT(branch_id,item_id) DO NOTHING;
 PERFORM change_stock(o.branch_id,r.item_id,r.qty,'purchase_receipt',receipt,p_actor,'Supplier goods received');
 INSERT INTO goods_receipt_items(receipt_id,purchase_order_item_id,qty) VALUES(receipt,r.id,r.qty);
 END LOOP;
 UPDATE purchase_orders SET status='received' WHERE id=p_order;
 INSERT INTO purchase_status_history(purchase_order_id,changed_by,status) VALUES(p_order,p_actor,'received'); RETURN receipt;
END $$;
CREATE FUNCTION guard_purchase_lines() RETURNS trigger LANGUAGE plpgsql SET search_path=businessos,pg_temp AS $$ DECLARE s text; BEGIN IF TG_OP='UPDATE' AND NEW.purchase_order_id<>OLD.purchase_order_id THEN RAISE EXCEPTION 'Cannot move line'; END IF; SELECT status INTO s FROM purchase_orders WHERE id=CASE WHEN TG_OP='DELETE' THEN OLD.purchase_order_id ELSE NEW.purchase_order_id END FOR UPDATE; IF s IS DISTINCT FROM 'draft' THEN RAISE EXCEPTION 'Request lines locked'; END IF; IF TG_OP='DELETE' THEN RETURN OLD; END IF; RETURN NEW; END $$;
CREATE TRIGGER purchase_lines_guard BEFORE INSERT OR UPDATE OR DELETE ON purchase_order_items FOR EACH ROW EXECUTE FUNCTION guard_purchase_lines();
CREATE FUNCTION guard_payment() RETURNS trigger LANGUAGE plpgsql SET search_path=businessos,pg_temp AS $$ DECLARE cap numeric; paid numeric; BEGIN IF TG_OP<>'INSERT' THEN RAISE EXCEPTION 'Payments are append-only'; END IF; SELECT amount INTO STRICT cap FROM supplier_invoices WHERE id=NEW.invoice_id FOR UPDATE; SELECT coalesce(sum(amount),0) INTO paid FROM supplier_payments WHERE invoice_id=NEW.invoice_id; IF paid+NEW.amount>cap THEN RAISE EXCEPTION 'Payment exceeds balance'; END IF; RETURN NEW; END $$;
CREATE TRIGGER payment_guard BEFORE INSERT OR UPDATE OR DELETE ON supplier_payments FOR EACH ROW EXECUTE FUNCTION guard_payment();
REVOKE ALL ON ALL TABLES IN SCHEMA businessos FROM PUBLIC;
REVOKE EXECUTE ON ALL FUNCTIONS IN SCHEMA businessos FROM PUBLIC;
COMMIT;
