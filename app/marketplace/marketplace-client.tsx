"use client";

import { CartDrawer } from "@/app/components/cart-drawer";
import {
  DEFAULT_LOCATIONS,
  MarketplaceHeader,
} from "@/app/components/marketplace-header";
import { MarketplaceIcon } from "@/app/components/marketplace-icons";
import { MarketplaceSidebar } from "@/app/components/marketplace-sidebar";
import {
  ProductCard,
  type MarketplaceProduct,
} from "@/app/components/product-card";
import {
  StoreCard,
  type MarketplaceStore,
} from "@/app/components/store-card";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import styles from "./marketplace.module.css";

const heroSlides = [
  {
    eyebrow: "Find. Compare. Buy Local.",
    titleLine1: "Your City’s",
    titleAccent: "Multi-Store Marketplace",
    description:
      "Shop from leading brands and nearby stores with live stock, fast delivery, or self-pickup.",
    dealTitle: "Great Deals",
    dealSub: "Across Local Stores",
    ctaLabel: "Shop Now",
    ctaTarget: "#products",
    image: "/marketplace/hero-appliances.png",
    imageAlt: "Home appliances, electronics and accessories",
  },
  {
    eyebrow: "Same-Day Express Delivery",
    titleLine1: "Fresh Essentials",
    titleAccent: "At Your Doorstep",
    description:
      "Order groceries, pantry staples, and daily household needs directly from verified neighborhood marts.",
    dealTitle: "20–40 min",
    dealSub: "Local Dispatch",
    ctaLabel: "Browse Grocery",
    ctaTarget: "#products",
    image: "/marketplace/store-grocery.png",
    imageAlt: "Neighborhood grocery storefront",
  },
  {
    eyebrow: "Verified Brand Showrooms",
    titleLine1: "Upgrade Your Home",
    titleAccent: "With Smart Appliances",
    description:
      "Compare inverter ACs, refrigerators, and microwaves across official stores with transparent warranties.",
    dealTitle: "Up to 10% Off",
    dealSub: "Limited Offers",
    ctaLabel: "Explore Deals",
    ctaTarget: "#products",
    image: "/marketplace/store-electronics.png",
    imageAlt: "Modern electronics showroom storefront",
  },
];

type ProductFilter =
  | "All"
  | "ACs"
  | "Refrigerators"
  | "Mobiles"
  | "Groceries"
  | "Appliances";

const filterPills: ProductFilter[] = [
  "All",
  "ACs",
  "Refrigerators",
  "Mobiles",
  "Groceries",
  "Appliances",
];

const categories = [
  { id: "electronics", image: "electronics", label: "Electronics & Appliances", tone: "lavender", filter: "All" as ProductFilter },
  { id: "mobiles", image: "mobiles", label: "Mobiles & Accessories", tone: "pink", filter: "Mobiles" as ProductFilter },
  { id: "grocery", image: "grocery", label: "Grocery & Essentials", tone: "mint", filter: "Groceries" as ProductFilter },
  { id: "home", image: "home", label: "Home & Living", tone: "sand", filter: "All" as ProductFilter },
  { id: "fashion", image: "fashion", label: "Fashion", tone: "rose", filter: "All" as ProductFilter },
  { id: "beauty", image: "beauty", label: "Health & Beauty", tone: "blue", filter: "All" as ProductFilter },
  { id: "sports", image: "sports", label: "Sports & Outdoor", tone: "violet", filter: "All" as ProductFilter },
  { id: "automotive", image: "automotive", label: "Automotive", tone: "gray", filter: "All" as ProductFilter },
] as const;

const stores: MarketplaceStore[] = [
  {
    id: "haier",
    initials: "H",
    name: "Haier Official Store",
    branch: "3 Branches",
    delivery: "30–60 min",
    rating: "4.8",
    reviews: "1.2k",
    distance: "2.1 km",
    tone: "blue",
    image: "electronics",
    tags: ["electronics", "acs", "refrigerators"],
  },
  {
    id: "ahmed",
    initials: "AE",
    name: "Ahmed Electronics",
    branch: "DHA Branch",
    delivery: "30–45 min",
    rating: "4.6",
    reviews: "856",
    distance: "1.8 km",
    tone: "red",
    image: "electronics",
    tags: ["electronics", "refrigerators", "mobiles"],
  },
  {
    id: "kifayat",
    initials: "K",
    name: "Kifayat Grocery",
    branch: "2 Branches",
    delivery: "20–40 min",
    rating: "4.7",
    reviews: "2.3k",
    distance: "2.5 km",
    tone: "green",
    image: "grocery",
    tags: ["groceries", "grocery", "essentials"],
  },
  {
    id: "alfatah",
    initials: "AF",
    name: "Al-Fatah Appliances",
    branch: "Clifton Branch",
    delivery: "30–60 min",
    rating: "4.5",
    reviews: "643",
    distance: "4.9 km",
    tone: "orange",
    image: "electronics",
    tags: ["electronics", "appliances", "home"],
  },
];

const products: MarketplaceProduct[] = [
  {
    id: "haier-ac",
    kind: "ac",
    category: "ACs",
    badge: "Bestseller",
    name: "Haier 1.5 Ton Inverter AC",
    store: "Haier Official Store",
    rating: "4.8",
    reviews: "220",
    price: 144999,
  },
  {
    id: "dawlance-fridge",
    kind: "fridge",
    category: "Refrigerators",
    badge: "10% Off",
    name: "Dawlance Refrigerator 14 Cu Ft",
    store: "Ahmed Electronics",
    rating: "4.6",
    reviews: "189",
    price: 109000,
    oldPrice: 121000,
  },
  {
    id: "samsung-a16",
    kind: "phone",
    category: "Mobiles",
    name: "Samsung Galaxy A16",
    store: "Mobile World",
    rating: "4.7",
    reviews: "450",
    price: 46999,
  },
  {
    id: "falak-rice",
    kind: "rice",
    category: "Groceries",
    name: "Falak Basmati Rice 5kg",
    store: "Kifayat Grocery",
    rating: "4.6",
    reviews: "310",
    price: 2450,
  },
  {
    id: "orient-microwave",
    kind: "microwave",
    category: "Appliances",
    badge: "10% Off",
    name: "Orient Microwave Oven 20L",
    store: "Al-Fatah Appliances",
    rating: "4.5",
    reviews: "139",
    price: 21500,
    oldPrice: 23900,
  },
];

export default function MarketplaceClient() {
  const [activeNav, setActiveNav] = useState("home");
  const [activeCategory, setActiveCategory] = useState("electronics");
  const [activeFilter, setActiveFilter] = useState<ProductFilter>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLocation, setSelectedLocation] = useState(DEFAULT_LOCATIONS[0]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [heroIndex, setHeroIndex] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);

  const [savedStores, setSavedStores] = useState<string[]>([]);
  const [savedProducts, setSavedProducts] = useState<string[]>([]);
  const [quantities, setQuantities] = useState<Record<string, number>>(() =>
    Object.fromEntries(products.map((p) => [p.id, 1]))
  );
  const [cart, setCart] = useState<Record<string, number>>({
    "haier-ac": 1,
    "falak-rice": 2,
  });
  const [recentlyAdded, setRecentlyAdded] = useState<string | null>(null);
  const [cartPulseKey, setCartPulseKey] = useState(0);
  const [toast, setToast] = useState<string | null>(null);

  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const addedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (heroPaused) return;
    const id = setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % heroSlides.length);
    }, 6500);
    return () => clearInterval(id);
  }, [heroPaused]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      if (addedTimerRef.current) clearTimeout(addedTimerRef.current);
    };
  }, []);

  function showToast(message: string) {
    setToast(message);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 2600);
  }

  function handleSidebarNavigate(itemId: string) {
    setActiveNav(itemId);
    if (itemId === "home") {
      setActiveFilter("All");
      setSearchQuery("");
    }
  }

  function toggleSavedStore(store: MarketplaceStore) {
    setSavedStores((prev) => {
      const exists = prev.includes(store.id);
      showToast(
        exists ? `Removed ${store.name} from saved stores` : `Saved ${store.name}`
      );
      return exists ? prev.filter((item) => item !== store.id) : [...prev, store.id];
    });
  }

  function toggleSavedProduct(product: MarketplaceProduct) {
    setSavedProducts((prev) => {
      const exists = prev.includes(product.id);
      showToast(
        exists
          ? `Removed ${product.name} from wishlist`
          : `Added ${product.name} to wishlist`
      );
      return exists
        ? prev.filter((item) => item !== product.id)
        : [...prev, product.id];
    });
  }

  function changeProductQty(id: string, delta: number) {
    setQuantities((prev) => ({
      ...prev,
      [id]: Math.min(10, Math.max(1, (prev[id] ?? 1) + delta)),
    }));
  }

  function addToCart(product: MarketplaceProduct) {
    const qty = quantities[product.id] ?? 1;
    setCart((prev) => ({
      ...prev,
      [product.id]: (prev[product.id] ?? 0) + qty,
    }));
    setRecentlyAdded(product.id);
    setCartPulseKey((key) => key + 1);
    showToast(`Added ${qty} × ${product.name} to cart`);

    if (addedTimerRef.current) clearTimeout(addedTimerRef.current);
    addedTimerRef.current = setTimeout(() => {
      setRecentlyAdded((current) => (current === product.id ? null : current));
    }, 1500);
  }

  function updateCartQty(id: string, delta: number) {
    setCart((prev) => {
      const next = (prev[id] ?? 0) + delta;
      if (next <= 0) {
        const rest = { ...prev };
        delete rest[id];
        return rest;
      }
      return { ...prev, [id]: next };
    });
  }

  function removeFromCart(id: string) {
    setCart((prev) => {
      const rest = { ...prev };
      delete rest[id];
      return rest;
    });
  }

  function handleCategoryClick(catId: string, mappedFilter: ProductFilter) {
    setActiveCategory(catId);
    setActiveFilter(mappedFilter);
    setActiveNav("categories");
    document
      .getElementById("products")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredStores = useMemo(() => {
    if (!normalizedQuery) return stores;
    return stores.filter(
      (store) =>
        store.name.toLowerCase().includes(normalizedQuery) ||
        store.branch.toLowerCase().includes(normalizedQuery) ||
        store.tags.some((tag) => tag.includes(normalizedQuery))
    );
  }, [normalizedQuery]);

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesFilter = activeFilter === "All" || product.category === activeFilter;
      const matchesSearch =
        !normalizedQuery ||
        product.name.toLowerCase().includes(normalizedQuery) ||
        product.store.toLowerCase().includes(normalizedQuery) ||
        product.category.toLowerCase().includes(normalizedQuery);
      return matchesFilter && matchesSearch;
    });
  }, [activeFilter, normalizedQuery]);

  const cartItems = useMemo(() => {
    return Object.entries(cart)
      .map(([id, qty]) => {
        const product = products.find((p) => p.id === id);
        return product ? { product, qty } : null;
      })
      .filter((entry): entry is { product: MarketplaceProduct; qty: number } => entry !== null);
  }, [cart]);

  const totalCartCount = cartItems.reduce((sum, item) => sum + item.qty, 0);
  const currentSlide = heroSlides[heroIndex];

  return (
    <main className={styles.marketplace}>
      <MarketplaceSidebar
        activeId={activeNav}
        onNavigate={handleSidebarNavigate}
        mobileOpen={mobileMenuOpen}
        onMobileClose={() => setMobileMenuOpen(false)}
      />

      <section className={styles.pageArea}>
        <MarketplaceHeader
          onOpenMenu={() => setMobileMenuOpen(true)}
          selectedLocation={selectedLocation}
          onSelectLocation={(loc) => {
            setSelectedLocation(loc);
            showToast(`Delivery area set to ${loc}`);
          }}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onSearchSubmit={() =>
            document.getElementById("products")?.scrollIntoView({ behavior: "smooth" })
          }
          cartCount={totalCartCount}
          cartPulseKey={cartPulseKey}
          onOpenCart={() => setCartOpen(true)}
          onOrdersClick={() => showToast("Showing your recent orders view")}
          onNotificationsClick={() =>
            showToast("You’re all caught up on notifications")
          }
          onUserClick={() => showToast("Signed in as Ahmed")}
        />

        <div className={styles.content}>
          {/* Hero + Portals */}
          <section className={styles.heroGrid}>
            <div
              className={styles.heroBanner}
              onMouseEnter={() => setHeroPaused(true)}
              onMouseLeave={() => setHeroPaused(false)}
            >
              <div className={styles.heroCopy} key={`copy-${heroIndex}`}>
                <span className={styles.heroEyebrow}>{currentSlide.eyebrow}</span>
                <h1>
                  {currentSlide.titleLine1}
                  <br />
                  <strong>{currentSlide.titleAccent}</strong>
                </h1>
                <p>{currentSlide.description}</p>
                <div className={styles.heroButtons}>
                  <a href={currentSlide.ctaTarget} className={styles.heroPrimaryBtn}>
                    {currentSlide.ctaLabel} <b aria-hidden="true">→</b>
                  </a>
                  <a href="#stores" className={styles.outlineButton}>
                    <MarketplaceIcon name="store" className={styles.icon} />
                    Explore Stores
                  </a>
                </div>
              </div>

              <div className={styles.dealPill}>
                <span className={styles.dealBolt} aria-hidden="true">
                  ⚡
                </span>
                <span>
                  <b>{currentSlide.dealTitle}</b>
                  <small>{currentSlide.dealSub}</small>
                </span>
              </div>

              <div className={styles.heroAppliances} key={`img-${heroIndex}`}>
                <Image
                  className={styles.heroGeneratedImage}
                  src={currentSlide.image}
                  alt={currentSlide.imageAlt}
                  fill
                  priority
                  sizes="(max-width: 960px) 100vw, 55vw"
                />
              </div>

              <div className={styles.heroControls}>
                <button
                  type="button"
                  className={styles.heroArrow}
                  aria-label="Previous slide"
                  onClick={() =>
                    setHeroIndex(
                      (prev) => (prev - 1 + heroSlides.length) % heroSlides.length
                    )
                  }
                >
                  <MarketplaceIcon name="chevronLeft" className={styles.icon} />
                </button>
                <div className={styles.heroDots} role="tablist" aria-label="Featured offers">
                  {heroSlides.map((slide, idx) => (
                    <button
                      key={slide.eyebrow}
                      type="button"
                      role="tab"
                      aria-selected={idx === heroIndex}
                      aria-label={`Slide ${idx + 1}: ${slide.titleAccent}`}
                      className={idx === heroIndex ? styles.activeDot : ""}
                      onClick={() => setHeroIndex(idx)}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  className={styles.heroArrow}
                  aria-label="Next slide"
                  onClick={() => setHeroIndex((prev) => (prev + 1) % heroSlides.length)}
                >
                  <MarketplaceIcon name="chevronRight" className={styles.icon} />
                </button>
              </div>
            </div>

            <div className={styles.portalCards} id="supplier-portal">
              <article className={styles.retailerCard}>
                <span className={styles.portalIcon}>
                  <MarketplaceIcon name="store" className={styles.icon} />
                </span>
                <div className={styles.portalCopy}>
                  <h3>For Retailers</h3>
                  <p>
                    Run your store, POS, inventory and online sales in one connected system.
                  </p>
                  <Link href="/register/business">Register Your Business →</Link>
                </div>
              </article>
              <article className={styles.supplierCard}>
                <span className={styles.portalIcon}>
                  <MarketplaceIcon name="truck" className={styles.icon} />
                </span>
                <div className={styles.portalCopy}>
                  <h3>For Suppliers</h3>
                  <p>
                    Manage supply requests, fleet deliveries and merchant payments effortlessly.
                  </p>
                  <Link href="/register/business">Supplier Portal →</Link>
                </div>
              </article>
            </div>
          </section>

          {/* Categories */}
          <section className={styles.marketSection} id="categories">
            <div className={styles.sectionHeading}>
              <h2>Shop by Category</h2>
              <button
                type="button"
                className={styles.headingLink}
                onClick={() => {
                  setActiveFilter("All");
                  setActiveCategory("electronics");
                  setSearchQuery("");
                  document
                    .getElementById("products")
                    ?.scrollIntoView({ behavior: "smooth" });
                }}
              >
                View All Categories <span aria-hidden="true">→</span>
              </button>
            </div>
            <div className={styles.categoryGrid}>
              {categories.map((category) => (
                <button
                  type="button"
                  className={`${styles.categoryCard} ${styles[category.tone]}`}
                  key={category.id}
                  data-active={activeCategory === category.id}
                  onClick={() => handleCategoryClick(category.id, category.filter)}
                >
                  <span className={styles.categoryImage}>
                    <Image
                      src={`/marketplace/category-${category.image}.png`}
                      alt=""
                      fill
                      sizes="(max-width: 600px) 120px, 100px"
                    />
                  </span>
                  <strong>{category.label}</strong>
                </button>
              ))}
            </div>
          </section>

          {/* Stores */}
          <section className={styles.marketSection} id="stores">
            <div className={styles.sectionHeading}>
              <h2>
                Popular Stores Near You{" "}
                <small>
                  <MarketplaceIcon name="pin" className={styles.icon} />
                  {selectedLocation}
                </small>
              </h2>
              <Link href="#stores" className={styles.headingLink}>
                View All Stores <span aria-hidden="true">→</span>
              </Link>
            </div>

            {filteredStores.length === 0 ? (
              <div className={styles.emptyState}>
                <p>No stores match &ldquo;{searchQuery}&rdquo; right now.</p>
                <button type="button" onClick={() => setSearchQuery("")}>
                  Reset Search
                </button>
              </div>
            ) : (
              <div className={styles.storeGrid}>
                {filteredStores.map((store) => (
                  <StoreCard
                    key={store.id}
                    store={store}
                    saved={savedStores.includes(store.id)}
                    onToggleSave={toggleSavedStore}
                    onViewStore={(selected) => {
                      setSearchQuery(selected.name.split(" ")[0]);
                      showToast(`Viewing products from ${selected.name}`);
                    }}
                  />
                ))}
              </div>
            )}
          </section>

          {/* Products */}
          <section className={styles.marketSection} id="products">
            <div className={styles.productsHeading}>
              <div className={styles.productsTitleWrap}>
                <h2>Recommended for You</h2>
                <span className={styles.resultCount}>
                  {filteredProducts.length}{" "}
                  {filteredProducts.length === 1 ? "item" : "items"}
                </span>
              </div>
              <div className={styles.filterPills} role="tablist" aria-label="Filter products">
                {filterPills.map((pill) => (
                  <button
                    key={pill}
                    type="button"
                    role="tab"
                    aria-selected={activeFilter === pill}
                    className={activeFilter === pill ? styles.activeFilter : ""}
                    onClick={() => setActiveFilter(pill)}
                  >
                    {pill}
                  </button>
                ))}
              </div>
              <button
                type="button"
                className={styles.headingLink}
                onClick={() => {
                  setActiveFilter("All");
                  setSearchQuery("");
                }}
              >
                View All <span aria-hidden="true">→</span>
              </button>
            </div>

            {filteredProducts.length === 0 ? (
              <div className={styles.emptyState}>
                <p>
                  No products found for{" "}
                  <strong>
                    {searchQuery ? `“${searchQuery}”` : activeFilter}
                  </strong>
                  .
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setActiveFilter("All");
                    setSearchQuery("");
                  }}
                >
                  Show All Products
                </button>
              </div>
            ) : (
              <div className={styles.productGrid} key={`${activeFilter}-${normalizedQuery}`}>
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    saved={savedProducts.includes(product.id)}
                    quantity={quantities[product.id] ?? 1}
                    added={recentlyAdded === product.id}
                    onToggleSave={toggleSavedProduct}
                    onChangeQuantity={changeProductQty}
                    onAddToCart={addToCart}
                  />
                ))}
              </div>
            )}
          </section>
        </div>
      </section>

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        items={cartItems}
        locationLabel={selectedLocation}
        onUpdateQty={updateCartQty}
        onRemoveItem={removeFromCart}
        onCheckout={() => {
          setCartOpen(false);
          showToast("Order flow ready — connect checkout to complete purchase");
        }}
      />

      <div
        className={`${styles.toast} ${toast ? styles.toastVisible : ""}`}
        role="status"
        aria-live="polite"
      >
        <span className={styles.toastIcon} aria-hidden="true">
          <MarketplaceIcon name="check" className={styles.icon} />
        </span>
        <span>{toast}</span>
      </div>
    </main>
  );
}
