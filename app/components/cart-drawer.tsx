"use client";

import Image from "next/image";
import { useEffect } from "react";
import { MarketplaceIcon, formatMarketplacePrice } from "./marketplace-icons";
import type { MarketplaceProduct } from "./product-card";
import styles from "./cart-drawer.module.css";

export interface CartItemEntry {
  product: MarketplaceProduct;
  qty: number;
  unavailable?: boolean;
}

export interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  items: CartItemEntry[];
  locationLabel?: string;
  onUpdateQty: (productId: string, delta: number) => void;
  onRemoveItem: (productId: string) => void;
  onCheckout?: () => void;
}

export function CartDrawer({
  open,
  onClose,
  items,
  locationLabel,
  onUpdateQty,
  onRemoveItem,
  onCheckout,
}: CartDrawerProps) {
  useEffect(() => {
    if (!open) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  const totalCount = items.reduce((sum, item) => sum + item.qty, 0);
  const hasUnavailableItems = items.some((item) => item.unavailable);
  const subtotal = items.reduce(
    (sum, item) => sum + item.product.price * item.qty,
    0
  );

  return (
    <>
      {open ? (
        <div
          className={styles.overlay}
          onClick={onClose}
          aria-hidden="true"
        />
      ) : null}
      <aside
        className={`${styles.cartDrawer} ${open ? styles.cartDrawerOpen : ""}`}
        aria-label="Shopping cart"
        aria-hidden={!open}
        inert={!open}
      >
        <div className={styles.cartHeader}>
          <div>
            <h2>Your Cart</h2>
            <p>
              {totalCount} {totalCount === 1 ? "item" : "items"}
              {locationLabel ? ` · Delivering to ${locationLabel}` : ""}
            </p>
          </div>
          <button
            type="button"
            className={styles.cartCloseBtn}
            onClick={onClose}
            aria-label="Close cart"
          >
            <MarketplaceIcon name="close" />
          </button>
        </div>

        <div className={styles.cartItems}>
          {items.length === 0 ? (
            <div className={styles.cartEmpty}>
              <MarketplaceIcon name="cart" className={styles.emptyIcon} />
              <h3>Your cart is empty</h3>
              <p>Explore local stores and add items to get started.</p>
              <button type="button" onClick={onClose}>
                Continue Shopping
              </button>
            </div>
          ) : (
            items.map(({ product, qty, unavailable }) => (
              <div className={styles.cartItem} key={product.id}>
                <div className={styles.cartThumb}>
                  <Image
                    src={`/marketplace/product-${product.kind}.png`}
                    alt={product.name}
                    fill
                    sizes="72px"
                  />
                </div>
                <div className={styles.cartItemBody}>
                  <h4>{product.name}</h4>
                  <p>{product.store}</p>
                  {unavailable && <p className={styles.unavailableItem}>Unavailable in your delivery area</p>}
                  <div className={styles.cartItemControls}>
                    <strong>{formatMarketplacePrice(product.price * qty)}</strong>
                    <div className={styles.cartQty}>
                      <button
                        type="button"
                        aria-label={`Decrease ${product.name}`}
                        onClick={() => onUpdateQty(product.id, -1)}
                      >
                        −
                      </button>
                      <span>{qty}</span>
                      <button
                        type="button"
                        aria-label={`Increase ${product.name}`}
                        onClick={() => onUpdateQty(product.id, 1)}
                        disabled={unavailable}
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  className={styles.cartRemoveBtn}
                  aria-label={`Remove ${product.name}`}
                  onClick={() => onRemoveItem(product.id)}
                >
                  <MarketplaceIcon name="trash" className={styles.removeIcon} />
                </button>
              </div>
            ))
          )}
        </div>

        {items.length > 0 ? (
          <div className={styles.cartFooter}>
            <div className={styles.cartSummaryRow}>
              <span>Subtotal</span>
              <strong>{formatMarketplacePrice(subtotal)}</strong>
            </div>
            <div className={styles.cartSummaryRow}>
              <span>Estimated Delivery</span>
              <span className={styles.freeDelivery}>Free</span>
            </div>
            <button
              type="button"
              className={styles.checkoutBtn}
              onClick={() => onCheckout?.()}
              disabled={hasUnavailableItems}
            >
              Proceed to Checkout →
            </button>
            {hasUnavailableItems && <p className={styles.cartAreaNotice}>Change your area or remove unavailable items to continue.</p>}
          </div>
        ) : null}
      </aside>
    </>
  );
}
