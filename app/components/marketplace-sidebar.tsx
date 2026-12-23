"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { MarketplaceIcon, type MarketplaceIconName } from "./marketplace-icons";
import styles from "./marketplace-sidebar.module.css";

export type SidebarIconName = Extract<
  MarketplaceIconName,
  "home" | "grid" | "store" | "pin" | "tag" | "truck" | "close"
>;

export interface SidebarNavItem {
  id: string;
  label: string;
  href: string;
  icon: SidebarIconName;
  badge?: string;
  hasChevron?: boolean;
}

export interface MarketplaceSidebarProps {
  /** Active nav item id. When omitted, auto-highlights by matching pathname. */
  activeId?: string;
  /** Optional callback fired when a navigation link is clicked. */
  onNavigate?: (itemId: string) => void;
  /** Controls visibility of the mobile slide-over drawer. */
  mobileOpen?: boolean;
  /** Called when the mobile drawer should close (backdrop, button, Escape, link click). */
  onMobileClose?: () => void;
  /** Primary navigation items (defaults to marketplace links). */
  navItems?: SidebarNavItem[];
  /** Secondary navigation items under the divider (defaults to business links). */
  businessItems?: SidebarNavItem[];
  /** Heading displayed on the divider between nav groups. */
  businessSectionLabel?: string;
  /** Whether to show the bottom Retail OS promo card. */
  showPromo?: boolean;
  /** Brand href destination (defaults to "/marketplace"). */
  brandHref?: string;
  /** Subtitle beneath the BusinessOS AI wordmark. */
  brandCaption?: string;
}

export const DEFAULT_MARKETPLACE_NAV: SidebarNavItem[] = [
  { id: "home", label: "Home", href: "/marketplace", icon: "home" },
  {
    id: "categories",
    label: "Explore Categories",
    href: "/marketplace#categories",
    icon: "grid",
    hasChevron: true,
  },
  { id: "stores", label: "All Stores", href: "/marketplace#stores", icon: "store" },
  { id: "nearby", label: "Nearby Stores", href: "/marketplace#stores", icon: "pin" },
  {
    id: "deals",
    label: "Deals & Offers",
    href: "/marketplace#products",
    icon: "tag",
    badge: "Hot",
  },
];

export const DEFAULT_BUSINESS_NAV: SidebarNavItem[] = [
  { id: "run-store", label: "Run Your Store", href: "/register/business", icon: "store" },
  {
    id: "supplier-portal",
    label: "Supplier Portal",
    href: "/marketplace#supplier-portal",
    icon: "truck",
  },
];

function SidebarIcon({ name }: { name: SidebarIconName }) {
  return <MarketplaceIcon name={name} className={styles.icon} />;
}

export function MarketplaceBrandLogo({
  href = "/marketplace",
  caption = "Marketplace & Retail OS",
  onClick,
}: {
  href?: string;
  caption?: string;
  onClick?: () => void;
}) {
  return (
    <Link href={href} className={styles.brandLogo} onClick={onClick}>
      <span className={styles.logoMark}>
        <svg viewBox="0 0 40 40" fill="none" aria-hidden="true">
          <path
            d="M17 9.5h-4.25A3.25 3.25 0 0 0 9.5 12.75V17M23 30.5h4.25a3.25 3.25 0 0 0 3.25-3.25V23M30.5 17v-4.25a3.25 3.25 0 0 0-3.25-3.25H23M9.5 23v4.25a3.25 3.25 0 0 0 3.25 3.25H17"
            stroke="white"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path d="m20 13.4 6.6 6.6-6.6 6.6-6.6-6.6 6.6-6.6Z" fill="white" />
          <path
            d="m20 17.35 2.65 2.65L20 22.65 17.35 20 20 17.35Z"
            fill="#7135E8"
          />
        </svg>
      </span>
      <span>
        <strong>
          BusinessOS <em>AI</em>
        </strong>
        <small>{caption}</small>
      </span>
    </Link>
  );
}

export function MarketplaceSidebar({
  activeId,
  onNavigate,
  mobileOpen = false,
  onMobileClose,
  navItems = DEFAULT_MARKETPLACE_NAV,
  businessItems = DEFAULT_BUSINESS_NAV,
  businessSectionLabel = "For Businesses",
  showPromo = true,
  brandHref = "/marketplace",
  brandCaption = "Marketplace & Retail OS",
}: MarketplaceSidebarProps) {
  const pathname = usePathname();

  useEffect(() => {
    if (!mobileOpen || !onMobileClose) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onMobileClose?.();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileOpen, onMobileClose]);

  function isItemActive(item: SidebarNavItem) {
    if (activeId !== undefined) return activeId === item.id;
    const baseHref = item.href.split("#")[0];
    return baseHref === pathname && !item.href.includes("#");
  }

  function handleItemClick(item: SidebarNavItem) {
    onNavigate?.(item.id);
    onMobileClose?.();
  }

  const content = (
    <>
      <div className={styles.sidebarHeader}>
        <MarketplaceBrandLogo
          href={brandHref}
          caption={brandCaption}
          onClick={() => onMobileClose?.()}
        />
        <button
          type="button"
          className={styles.drawerCloseButton}
          onClick={() => onMobileClose?.()}
          aria-label="Close navigation menu"
        >
          <SidebarIcon name="close" />
        </button>
      </div>

      <nav className={styles.sideNav} aria-label="Marketplace navigation">
        {navItems.map((item) => (
          <Link
            key={item.id}
            href={item.href}
            className={isItemActive(item) ? styles.activeNav : undefined}
            aria-current={isItemActive(item) ? "page" : undefined}
            onClick={() => handleItemClick(item)}
          >
            <SidebarIcon name={item.icon} />
            <span>{item.label}</span>
            {item.hasChevron ? (
              <span className={styles.navChevron} aria-hidden="true">
                ›
              </span>
            ) : null}
            {item.badge ? <b>{item.badge}</b> : null}
          </Link>
        ))}
      </nav>

      {businessItems.length > 0 ? (
        <>
          <div className={styles.navDivider}>
            <span>{businessSectionLabel}</span>
          </div>
          <nav className={styles.sideNav} aria-label="Business navigation">
            {businessItems.map((item) => (
              <Link
                key={item.id}
                href={item.href}
                className={isItemActive(item) ? styles.activeNav : undefined}
                aria-current={isItemActive(item) ? "page" : undefined}
                onClick={() => handleItemClick(item)}
              >
                <SidebarIcon name={item.icon} />
                <span>{item.label}</span>
                {item.badge ? <b>{item.badge}</b> : null}
              </Link>
            ))}
          </nav>
        </>
      ) : null}

      {showPromo ? (
        <div className={styles.sidebarPromo}>
          <div className={styles.promoDevice}>
            <Image
              src="/marketplace/retail-pos.png"
              alt="Retail point of sale equipment"
              fill
              loading="eager"
              sizes="180px"
            />
          </div>
          <h3>Complete Retail OS</h3>
          <ul>
            <li>POS &amp; Billing</li>
            <li>Inventory Sync</li>
            <li>Online Storefront</li>
            <li>Reports &amp; AI Insights</li>
          </ul>
          <Link href="/register/business" onClick={() => onMobileClose?.()}>
            Get Started <span aria-hidden="true">→</span>
          </Link>
        </div>
      ) : null}
    </>
  );

  return (
    <div className={styles.sidebarRoot}>
      <aside className={styles.sidebar}>{content}</aside>

      {mobileOpen ? (
        <div
          className={styles.drawerOverlay}
          onClick={() => onMobileClose?.()}
          aria-hidden="true"
        />
      ) : null}
      <aside
        className={`${styles.mobileDrawer} ${mobileOpen ? styles.drawerOpen : ""}`}
        aria-label="Mobile navigation"
        aria-hidden={!mobileOpen}
        inert={!mobileOpen}
      >
        {content}
      </aside>
    </div>
  );
}
