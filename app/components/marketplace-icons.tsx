export type MarketplaceIconName =
  | "home"
  | "grid"
  | "store"
  | "pin"
  | "tag"
  | "truck"
  | "search"
  | "zoomIn"
  | "share"
  | "like"
  | "wallet"
  | "shield"
  | "message"
  | "user"
  | "bag"
  | "cart"
  | "bell"
  | "heart"
  | "star"
  | "close"
  | "check"
  | "chevronLeft"
  | "chevronRight"
  | "trash";

export interface MarketplaceIconProps {
  name: MarketplaceIconName;
  filled?: boolean;
  className?: string;
}

export function MarketplaceIcon({
  name,
  filled = false,
  className,
}: MarketplaceIconProps) {
  const paths: Record<MarketplaceIconName, React.ReactNode> = {
    home: (
      <>
        <path d="m3 10 9-7 9 7" />
        <path d="M5 9v11h14V9M9 20v-6h6v6" />
      </>
    ),
    grid: (
      <>
        <rect x="4" y="4" width="6" height="6" rx="1" />
        <rect x="14" y="4" width="6" height="6" rx="1" />
        <rect x="4" y="14" width="6" height="6" rx="1" />
        <rect x="14" y="14" width="6" height="6" rx="1" />
      </>
    ),
    store: (
      <>
        <path d="M4 10h16l-2-5H6l-2 5Z" />
        <path d="M5 10v9h14v-9M9 19v-5h6v5" />
        <path d="M4 10c0 2 4 2 4 0 0 2 4 2 4 0 0 2 4 2 4 0 0 2 4 2 4 0" />
      </>
    ),
    pin: (
      <>
        <path d="M12 21s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12Z" />
        <circle cx="12" cy="9" r="2.5" />
      </>
    ),
    tag: (
      <>
        <path d="m4 4 7 .2 9 9-7 7-9-9V4Z" />
        <circle cx="8" cy="8" r="1.2" />
      </>
    ),
    truck: (
      <>
        <path d="M3 6h11v10H3zM14 10h4l3 3v3h-7z" />
        <circle cx="7" cy="18" r="2" />
        <circle cx="18" cy="18" r="2" />
      </>
    ),
    search: (
      <>
        <circle cx="10.5" cy="10.5" r="6" />
        <path d="m15 15 5 5" />
      </>
    ),
    zoomIn: (
      <>
        <circle cx="10.5" cy="10.5" r="6" />
        <path d="M10.5 7.5v6M7.5 10.5h6M15 15l5 5" />
      </>
    ),
    share: (
      <>
        <circle cx="18" cy="5" r="2.5" />
        <circle cx="5.5" cy="12" r="2.5" />
        <circle cx="18" cy="19" r="2.5" />
        <path d="m8 10.7 7.5-4.3M8 13.3l7.5 4.3" />
      </>
    ),
    like: (
      <>
        <path d="M7 10v10H3V10h4Zm0 1 5-8 2 1v6h5a2 2 0 0 1 2 2l-2 6a2 2 0 0 1-2 2H7" />
      </>
    ),
    wallet: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="3" />
        <path d="M3 9h18M7 15h4" />
      </>
    ),
    shield: <path d="m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6l8-3Zm-4 8 3 3 5-5" />,
    message: <path d="M4 5h16v12H9l-5 4V5Zm4 4h8m-8 4h5" />,
    user: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21v-2a8 8 0 0 1 16 0v2" />
      </>
    ),
    bag: (
      <>
        <path d="M5 8h14l-1 12H6L5 8Z" />
        <path d="M9 9V7a3 3 0 0 1 6 0v2" />
      </>
    ),
    cart: (
      <>
        <path d="M3 5h2l2 10h10l3-7H6" />
        <circle cx="9" cy="19" r="1.5" />
        <circle cx="17" cy="19" r="1.5" />
      </>
    ),
    bell: (
      <>
        <path d="M6 17h12l-1.5-2V10a4.5 4.5 0 0 0-9 0v5L6 17Z" />
        <path d="M10 20h4" />
      </>
    ),
    heart: (
      <path d="M20 8.5c0 5-8 10-8 10s-8-5-8-10A4.5 4.5 0 0 1 12 5.7 4.5 4.5 0 0 1 20 8.5Z" />
    ),
    star: (
      <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9L12 3Z" />
    ),
    close: (
      <>
        <path d="m6 6 12 12" />
        <path d="M18 6 6 18" />
      </>
    ),
    check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
    chevronLeft: <path d="m14.5 6-6 6 6 6" />,
    chevronRight: <path d="m9.5 6 6 6-6 6" />,
    trash: (
      <>
        <path d="M4 7h16" />
        <path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
        <path d="M6 7l1 13a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-13" />
      </>
    ),
  };

  return (
    <svg
      className={className}
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}

export function formatMarketplacePrice(amount: number) {
  return `Rs. ${amount.toLocaleString("en-PK")}`;
}
