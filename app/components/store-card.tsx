"use client";

import Image from "next/image";
import Link from "next/link";
import { MarketplaceIcon } from "./marketplace-icons";
import styles from "./store-card.module.css";

export interface MarketplaceStore {
  /** Unique physical branch identifier. */
  id: string;
  initials: string;
  name: string;
  branch: string;
  delivery: string;
  rating: string;
  reviews: string;
  distance: string;
  tone: "blue" | "red" | "green" | "orange";
  image: string;
  logo: string;
  tags: readonly string[];
  productIds: readonly string[];
}

export interface StoreCardProps {
  store: MarketplaceStore;
  saved?: boolean;
  selected?: boolean;
  onToggleSave?: (store: MarketplaceStore) => void;
  href?: string;
  onViewStore?: (store: MarketplaceStore) => void;
}

export function StoreCard({
  store,
  saved = false,
  selected = false,
  onToggleSave,
  href = "#products",
  onViewStore,
}: StoreCardProps) {
  return (
    <article className={`${styles.storeCard} ${selected ? styles.selectedStoreCard : ""}`} data-branch-id={store.id}>
      <div className={styles.storeStage}>
        <Image
          src={`/marketplace/store-${store.image}.png`}
          alt={`${store.name}, ${store.branch} storefront`}
          fill
          sizes="(max-width: 680px) 280px, (max-width: 1380px) 45vw, 24vw"
        />
        <span className={styles.deliveryBadge}>
          <MarketplaceIcon name="truck" className={styles.deliveryIcon} />
          {store.delivery}
        </span>
        <button
          type="button"
          className={`${styles.heartButton} ${saved ? styles.heartSaved : ""}`}
          aria-label={saved ? `Remove ${store.name}, ${store.branch} from saved` : `Save ${store.name}, ${store.branch}`}
          aria-pressed={saved}
          onClick={() => onToggleSave?.(store)}
        >
          <MarketplaceIcon name="heart" filled={saved} className={styles.heartIcon} />
        </button>
      </div>

      <div className={styles.storeBody}>
        <div className={styles.storeHeader}>
          <div className={`${styles.storeAvatar} ${styles.logoAvatar}`}>
            <Image
              src={`/marketplace/logo-${store.logo}.svg`}
              alt={`${store.name} logo`}
              width={40}
              height={40}
              className={store.logo === "haier" ? styles.haierLogo : styles.storeLogo}
            />
          </div>
          <div className={styles.storeTitle}>
            <h3>{store.name}</h3>
            <p>
              {store.branch}{" "}
              <span className={styles.metaDot} aria-hidden="true">
                •
              </span>{" "}
              {store.distance}
            </p>
          </div>
        </div>

        <div className={styles.storeFooter}>
          <div className={styles.storeMeta}>
            <span className={styles.ratingValue}>
              <span className={styles.starGlyph} aria-hidden="true">
                ★
              </span>{" "}
              <b>{store.rating}</b> ({store.reviews})
            </span>
          </div>
          <Link
            href={href}
            className={styles.viewStoreLink}
            aria-label={`View ${store.name}, ${store.branch}`}
            aria-current={selected ? "true" : undefined}
            onClick={() => onViewStore?.(store)}
          >
            View Store →
          </Link>
        </div>
      </div>
    </article>
  );
}
