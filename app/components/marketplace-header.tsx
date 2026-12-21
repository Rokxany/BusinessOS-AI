"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { MarketplaceIcon } from "./marketplace-icons";
import styles from "./marketplace-header.module.css";

export const DEFAULT_LOCATIONS = [
  "DHA, Karachi",
  "Clifton, Karachi",
  "Gulshan-e-Iqbal, Karachi",
  "PECHS, Karachi",
];

export interface MarketplaceHeaderProps {
  /** Opens the mobile navigation drawer. */
  onOpenMenu?: () => void;
  /** Currently selected delivery location. */
  selectedLocation: string;
  /** Available delivery areas for the location dropdown. */
  locations?: string[];
  /** Called when the user selects a delivery location. */
  onSelectLocation: (location: string) => void;
  /** Controlled search query string. */
  searchQuery: string;
  /** Called when the search input value changes. */
  onSearchChange: (value: string) => void;
  /** Called when the search form is submitted. */
  onSearchSubmit?: () => void;
  /** Optional custom placeholder text for the search input. */
  searchPlaceholder?: string;
  /** Total item count displayed on the cart badge. */
  cartCount: number;
  /** Bumps animation key to pulse the cart badge when items are added. */
  cartPulseKey?: number;
  /** Opens the shopping cart drawer. */
  onOpenCart: () => void;
  /** Destination for the Orders link. */
  ordersHref?: string;
  /** Optional click callback for the Orders link. */
  onOrdersClick?: () => void;
  /** Optional click callback for the Notifications icon button. */
  onNotificationsClick?: () => void;
  /** Whether to show the unread dot on the Notifications button. */
  hasNotifications?: boolean;
  /** Display name for the signed-in user. */
  userName?: string;
  /** Avatar initials for the signed-in user. */
  userInitials?: string;
  /** Optional click callback for the user profile button. */
  onUserClick?: () => void;
}

export function MarketplaceHeader({
  onOpenMenu,
  selectedLocation,
  locations = DEFAULT_LOCATIONS,
  onSelectLocation,
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  searchPlaceholder = "Search products, brands or stores (e.g., AC, rice, Samsung...)",
  cartCount,
  cartPulseKey = 0,
  onOpenCart,
  ordersHref = "/marketplace#products",
  onOrdersClick,
  onNotificationsClick,
  hasNotifications = true,
  userName = "Ahmed",
  userInitials = "AH",
  onUserClick,
}: MarketplaceHeaderProps) {
  const [locationMenuOpen, setLocationMenuOpen] = useState(false);
  const locationRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!locationMenuOpen) return;

    function handleOutsideClick(event: MouseEvent) {
      if (locationRef.current && !locationRef.current.contains(event.target as Node)) {
        setLocationMenuOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setLocationMenuOpen(false);
    }

    document.addEventListener("mousedown", handleOutsideClick);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [locationMenuOpen]);

  return (
    <header className={styles.topbar}>
      <button
        className={styles.mobileBrand}
        type="button"
        aria-label="Open menu"
        onClick={() => onOpenMenu?.()}
      >
        <span className={styles.menuGlyph}>☰</span>
        <strong>BusinessOS</strong>
      </button>

      <div className={styles.locationWrap} ref={locationRef}>
        <button
          className={styles.locationButton}
          type="button"
          onClick={() => setLocationMenuOpen((open) => !open)}
          aria-expanded={locationMenuOpen}
          aria-haspopup="listbox"
        >
          <MarketplaceIcon name="pin" className={styles.icon} />
          <span className={styles.locationText}>
            <span className={styles.locationLabel}>Deliver to:</span>{" "}
            <b>{selectedLocation}</b>
          </span>
          <small aria-hidden="true">⌄</small>
        </button>

        {locationMenuOpen ? (
          <ul
            className={styles.locationDropdown}
            role="listbox"
            aria-label="Select delivery area"
          >
            {locations.map((loc) => (
              <li key={loc}>
                <button
                  type="button"
                  className={loc === selectedLocation ? styles.activeLocation : ""}
                  onClick={() => {
                    onSelectLocation(loc);
                    setLocationMenuOpen(false);
                  }}
                >
                  <MarketplaceIcon name="pin" className={styles.icon} />
                  <span>{loc}</span>
                  {loc === selectedLocation ? (
                    <MarketplaceIcon name="check" className={styles.icon} />
                  ) : null}
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      <form
        className={styles.searchBar}
        onSubmit={(event) => {
          event.preventDefault();
          onSearchSubmit?.();
        }}
      >
        <MarketplaceIcon name="search" className={styles.icon} />
        <input
          aria-label="Search marketplace"
          placeholder={searchPlaceholder}
          value={searchQuery}
          onChange={(event) => onSearchChange(event.target.value)}
        />
        {searchQuery ? (
          <button
            type="button"
            className={styles.clearSearchButton}
            aria-label="Clear search"
            onClick={() => onSearchChange("")}
          >
            <MarketplaceIcon name="close" className={styles.icon} />
          </button>
        ) : null}
        <button
          type="submit"
          className={styles.searchSubmitButton}
          aria-label="Search"
        >
          <MarketplaceIcon name="search" className={styles.icon} />
        </button>
      </form>

      <nav className={styles.topActions} aria-label="Account actions">
        <Link href={ordersHref} onClick={() => onOrdersClick?.()}>
          <MarketplaceIcon name="bag" className={styles.icon} />
          <span>Orders</span>
        </Link>
        <button
          type="button"
          className={styles.cartAction}
          onClick={onOpenCart}
          aria-label={`Open cart, ${cartCount} items`}
        >
          <MarketplaceIcon name="cart" className={styles.icon} />
          <span>Cart</span>
          <b key={cartPulseKey} className={cartPulseKey > 0 ? styles.badgePulse : undefined}>
            {cartCount}
          </b>
        </button>
        <button
          type="button"
          className={styles.iconActionButton}
          aria-label="Notifications"
          onClick={() => onNotificationsClick?.()}
        >
          <MarketplaceIcon name="bell" className={styles.icon} />
          {hasNotifications ? <i aria-hidden="true" /> : null}
        </button>
        <span className={styles.actionDivider} aria-hidden="true" />
        <button
          className={styles.userButton}
          type="button"
          onClick={() => onUserClick?.()}
        >
          <span className={styles.userAvatar}>{userInitials}</span>
          <b>Hi, {userName}</b>
          <small aria-hidden="true">⌄</small>
        </button>
      </nav>

      <button
        type="button"
        className={styles.mobileCartButton}
        onClick={onOpenCart}
        aria-label={`Open cart, ${cartCount} items`}
      >
        <MarketplaceIcon name="cart" className={styles.icon} />
        <b key={`m-${cartPulseKey}`}>{cartCount}</b>
      </button>
    </header>
  );
}
