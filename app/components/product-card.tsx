"use client";

import Image from "next/image";
import Link from "next/link";
import { MarketplaceIcon, formatMarketplacePrice } from "./marketplace-icons";
import styles from "./product-card.module.css";

export interface MarketplaceProduct {
  id: string;
  kind: string;
  category: string;
  badge?: string;
  name: string;
  store: string;
  rating: string;
  reviews: string;
  price: number;
  oldPrice?: number;
}

export interface ProductCardProps {
  product: MarketplaceProduct;
  href?: string;
  sellerBranch?: string;
  saved?: boolean;
  quantity?: number;
  added?: boolean;
  onToggleSave?: (product: MarketplaceProduct) => void;
  onChangeQuantity?: (productId: string, delta: number) => void;
  onAddToCart?: (product: MarketplaceProduct) => void;
}

export function ProductCard({
  product,
  href = `/marketplace/product/${product.id}`,
  sellerBranch,
  saved = false,
  quantity = 1,
  added = false,
  onToggleSave,
  onChangeQuantity,
  onAddToCart,
}: ProductCardProps) {
  return (
    <article className={styles.productCard}>
      {product.badge ? (
        <span
          className={
            product.badge.includes("Off") ? styles.saleBadge : styles.productBadge
          }
        >
          {product.badge}
        </span>
      ) : null}

      <button
        className={`${styles.productHeart} ${saved ? styles.heartSaved : ""}`}
        type="button"
        aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name}`}
        aria-pressed={saved}
        onClick={() => onToggleSave?.(product)}
      >
        <MarketplaceIcon name="heart" filled={saved} className={styles.heartIcon} />
      </button>

      <Link className={styles.productArtworkLink} href={href} aria-label={`View ${product.name}`}>
        <div className={styles.productArtwork}>
          <Image
            className={styles.generatedProduct}
            src={`/marketplace/product-${product.kind}.png`}
            alt={product.name}
            fill
            sizes="(max-width: 600px) 240px, (max-width: 960px) 45vw, (max-width: 1260px) 30vw, 22vw"
          />
        </div>
      </Link>

      <div className={styles.productInfo}>
        <h3><Link className={styles.productTitleLink} href={href}>{product.name}</Link></h3>
        <p className={styles.productStore}>
          {product.store}{sellerBranch ? ` · ${sellerBranch}` : ""}
        </p>

        <div className={styles.ratingLine}>
          <span className={styles.ratingValue}>
            <span className={styles.starGlyph} aria-hidden="true">
              ★
            </span>{" "}
            <b>{product.rating}</b>
          </span>
          <span className={styles.reviewCount}>({product.reviews})</span>
          <i className={styles.stockBadge}>In Stock</i>
        </div>

        <div className={styles.priceLine}>
          <strong>{formatMarketplacePrice(product.price)}</strong>
          {product.oldPrice ? <del>{formatMarketplacePrice(product.oldPrice)}</del> : null}
        </div>

        <div className={styles.productActions}>
          <div className={styles.qtyStepper} aria-label={`Quantity for ${product.name}`}>
            <button
              type="button"
              aria-label="Decrease quantity"
              onClick={() => onChangeQuantity?.(product.id, -1)}
              disabled={quantity <= 1}
            >
              −
            </button>
            <span>{quantity}</span>
            <button
              type="button"
              aria-label="Increase quantity"
              onClick={() => onChangeQuantity?.(product.id, 1)}
              disabled={quantity >= 10}
            >
              +
            </button>
          </div>
          <button
            type="button"
            className={`${styles.addCartBtn} ${added ? styles.addedBtn : ""}`}
            onClick={() => onAddToCart?.(product)}
          >
            <MarketplaceIcon name={added ? "check" : "cart"} className={styles.actionIcon} />
            <span>{added ? "Added" : "Add to Cart"}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
