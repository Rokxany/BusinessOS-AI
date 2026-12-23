"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { MarketplaceIcon } from "./marketplace-icons";
import { DELIVERY_AREAS } from "@/app/marketplace/location-data";
import styles from "./marketplace-header.module.css";

export const DEFAULT_LOCATIONS = DELIVERY_AREAS;

function normalizeLocation(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function LocationOptions({ locations, selectedLocation, onChoose }: {
  locations: readonly string[];
  selectedLocation?: string | null;
  onChoose: (location: string) => void;
}) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const terms = normalizeLocation(query).split(" ").filter(Boolean);
  const results = locations.filter((location) => terms.every((term) => normalizeLocation(location).includes(term)));

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  return (
    <form className={styles.locationOptions} onSubmit={(event) => { event.preventDefault(); if (results.length === 1) onChoose(results[0]); }}>
      <div className={styles.locationSearch}>
        <MarketplaceIcon name="search" />
        <input ref={inputRef} value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search area or neighborhood" aria-label="Search delivery locations" autoComplete="off" />
        {query && <button type="button" onClick={() => { setQuery(""); inputRef.current?.focus(); }} aria-label="Clear location search"><MarketplaceIcon name="close" /></button>}
      </div>
      <ul className={styles.locationResults} aria-label="Available delivery areas">
        {results.map((location) => (
          <li key={location}>
            <button type="button" className={location === selectedLocation ? styles.activeLocation : ""} onClick={() => onChoose(location)} aria-pressed={location === selectedLocation}>
              <MarketplaceIcon name="pin" className={styles.icon} />
              <span>{location}</span>
              {location === selectedLocation && <MarketplaceIcon name="check" className={styles.icon} />}
            </button>
          </li>
        ))}
      </ul>
      {!results.length && <p className={styles.noLocations} role="status">No matching areas. Try a nearby neighborhood.</p>}
    </form>
  );
}

function FirstLocationDialog({ locations, onSelect }: { locations: readonly string[]; onSelect: (location: string) => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog ref={dialogRef} className={styles.firstLocationDialog} aria-labelledby="first-location-title" onCancel={(event) => event.preventDefault()}>
      <span className={styles.locationDialogIcon}><MarketplaceIcon name="pin" /></span>
      <h2 id="first-location-title">Where should we deliver?</h2>
      <p>Choose your area to discover nearby stores and products available for delivery. You can shop as a guest.</p>
      <LocationOptions locations={locations} onChoose={onSelect} />
      <p className={styles.locationDialogNote}><MarketplaceIcon name="check" /> Your delivery area is remembered on this device.</p>
    </dialog>
  );
}

export interface MarketplaceHeaderProps {
  /** Opens the mobile navigation drawer. */
  onOpenMenu?: () => void;
  /** Currently selected delivery location. */
  selectedLocation?: string | null;
  /** Available delivery areas for the location dropdown. */
  locations?: readonly string[];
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
  ordersHref,
  onOrdersClick,
  onNotificationsClick,
  hasNotifications = false,
  userName,
  userInitials = "G",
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
          aria-haspopup="dialog"
          aria-label={selectedLocation ? `Change delivery area, ${selectedLocation}` : "Select delivery area"}
        >
          <MarketplaceIcon name="pin" className={styles.icon} />
          <span className={styles.locationText}>
            <span className={styles.locationLabel}>Deliver to:</span>{" "}
            <b>{selectedLocation ?? "Select location"}</b>
          </span>
          <small aria-hidden="true">⌄</small>
        </button>

        {locationMenuOpen && selectedLocation !== null ? (
          <div className={styles.locationDropdown} role="dialog" aria-label="Select delivery area">
            <LocationOptions locations={locations} selectedLocation={selectedLocation} onChoose={(location) => { setLocationMenuOpen(false); onSelectLocation(location); }} />
          </div>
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
        <Link href={ordersHref ?? (userName ? "/marketplace#products" : "/login")} onClick={() => onOrdersClick?.()}>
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
        {userName && <button
          type="button"
          className={styles.iconActionButton}
          aria-label="Notifications"
          onClick={() => onNotificationsClick?.()}
        >
          <MarketplaceIcon name="bell" className={styles.icon} />
          {hasNotifications ? <i aria-hidden="true" /> : null}
        </button>}
        <span className={styles.actionDivider} aria-hidden="true" />
        {userName ? <button
          className={styles.userButton}
          type="button"
          onClick={() => onUserClick?.()}
        >
          <span className={styles.userAvatar}>{userInitials}</span>
          <b>Hi, {userName}</b>
          <small aria-hidden="true">⌄</small>
        </button> : <Link href="/login" className={styles.userButton} aria-label="Sign in as a guest"><span className={styles.userAvatar}><MarketplaceIcon name="user" /></span><b>Sign in</b></Link>}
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
      {!userName && <Link href="/login" className={styles.mobileAccountButton} aria-label="Sign in"><MarketplaceIcon name="user" /></Link>}
      {selectedLocation === null && <FirstLocationDialog locations={locations} onSelect={onSelectLocation} />}
    </header>
  );
}
