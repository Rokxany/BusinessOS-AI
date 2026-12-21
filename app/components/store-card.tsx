"use client";

import Image from "next/image";
import Link from "next/link";
import { MarketplaceIcon } from "./marketplace-icons";
import styles from "./store-card.module.css";

export interface MarketplaceStore {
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
  tags: readonly string[];
}

export interface StoreCardProps {
  store: MarketplaceStore;
  saved?: boolean;
  onToggleSave?: (store: MarketplaceStore) => void;
  href?: string;
  onViewStore?: (store: MarketplaceStore) => void;
}

export function StoreCard({
  store,
  saved = false,
  onToggleSave,
  href = "#products",
  onViewStore,
}: StoreCardProps) {
  return (
    <article className={styles.storeCard}>
      <div className={styles.storeStage}>
        <Image
          src={`/marketplace/store-${store.image}.png`}
          alt={`${store.name} storefront`}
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
          aria-label={saved ? `Remove ${store.name} from saved` : `Save ${store.name}`}
          aria-pressed={saved}
          onClick={() => onToggleSave?.(store)}
        >
          <MarketplaceIcon name="heart" filled={saved} className={styles.heartIcon} />
        </button>
      </div>

      <div className={styles.storeBody}>
        <div className={styles.storeHeader}>
          <div className={`${styles.storeAvatar} ${styles[store.tone]}`}>
            {store.initials}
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
            onClick={() => onViewStore?.(store)}
          >
            View Store →
          </Link>
        </div>
      </div>
    </article>
  );
}
