"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type MouseEvent } from "react";
import { CartDrawer } from "@/app/components/cart-drawer";
import { MarketplaceHeader, DEFAULT_LOCATIONS } from "@/app/components/marketplace-header";
import { MarketplaceIcon, formatMarketplacePrice } from "@/app/components/marketplace-icons";
import { MarketplaceSidebar } from "@/app/components/marketplace-sidebar";
import { ProductCard } from "@/app/components/product-card";
import { GuestSignInReminder } from "@/app/components/guest-sign-in-reminder";
import { useDeliveryArea, useGuestCart, useRequestedBranch } from "../../guest-store";
import { getLocalProductOffer } from "../../branch-data";
import type { MarketplaceProductDetail } from "../../product-data";
import { ProductQuestions, ProductReviews } from "./product-feedback";
import { ProductGallery } from "./product-gallery";
import styles from "./product-details.module.css";

interface ProductDetailsClientProps {
  product: MarketplaceProductDetail;
  relatedProducts: MarketplaceProductDetail[];
  catalog: MarketplaceProductDetail[];
}

export default function ProductDetailsClient({ product, relatedProducts, catalog }: ProductDetailsClientProps) {
  const router = useRouter();
  const { area: selectedLocation, selectArea: setSelectedLocation } = useDeliveryArea();
  const requestedBranch = useRequestedBranch();
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [savedProducts, setSavedProducts] = useState<string[]>([]);
  const [selectedVariant, setSelectedVariant] = useState(product.selectedVariant);
  const [cartPulseKey, setCartPulseKey] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const [quantities, setQuantities] = useState<Record<string, number>>(() =>
    Object.fromEntries(catalog.map((item) => [item.id, 1]))
  );
  const [cart, setCart] = useGuestCart();
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const summaryRef = useRef<HTMLDivElement>(null);
  const highlightFrame = useRef<number | null>(null);
  const highlightAnimation = useRef<Animation | null>(null);

  useEffect(() => {
    return () => {
      if (highlightFrame.current !== null) cancelAnimationFrame(highlightFrame.current);
      highlightAnimation.current?.cancel();
    };
  }, []);

  const cartItems = useMemo(
    () => Object.entries(cart).flatMap(([id, qty]) => {
      const item = catalog.find((candidate) => candidate.id === id);
      return item ? [{ product: item, qty, unavailable: !getLocalProductOffer(selectedLocation, id) }] : [];
    }),
    [cart, catalog, selectedLocation]
  );

  const cartCount = cartItems.reduce((total, item) => total + item.qty, 0);
  const quantity = quantities[product.id] ?? 1;
  const saved = savedProducts.includes(product.id);
  const isListedVariant = selectedVariant === product.selectedVariant;
  const localOffer = getLocalProductOffer(selectedLocation, product.id, requestedBranch);
  const quantityLimit = localOffer ? Math.min(10, product.stock) : 0;
  const availableRelatedProducts = relatedProducts.filter((item) => getLocalProductOffer(selectedLocation, item.id));
  const discount = product.oldPrice ? Math.round((1 - product.price / product.oldPrice) * 100) : 0;

  function showToast(message: string) {
    setToast(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2600);
  }

  function changeQuantity(productId: string, delta: number) {
    const stock = catalog.find((item) => item.id === productId)?.stock ?? 10;
    setQuantities((current) => ({
      ...current,
      [productId]: Math.min(10, stock, Math.max(1, (current[productId] ?? 1) + delta)),
    }));
  }

  function addToCart(item: MarketplaceProductDetail, amount = quantities[item.id] ?? 1) {
    if (!getLocalProductOffer(selectedLocation, item.id)) {
      showToast("This product is unavailable in your delivery area");
      return;
    }
    const available = Math.min(10, item.stock) - (cart[item.id] ?? 0);
    const added = Math.min(available, amount);
    if (added <= 0) {
      showToast("The available quantity is already in your cart");
      return;
    }
    setCart((current) => ({ ...current, [item.id]: Math.min(Math.min(10, item.stock), (current[item.id] ?? 0) + added) }));
    setCartPulseKey((key) => key + 1);
    showToast(`${added} × ${item.name} added to cart`);
  }

  function updateCartQuantity(productId: string, delta: number) {
    if (delta > 0 && !getLocalProductOffer(selectedLocation, productId)) return;
    const stock = catalog.find((item) => item.id === productId)?.stock ?? 10;
    setCart((current) => {
      const next = { ...current };
      const nextQuantity = (next[productId] ?? 0) + delta;
      if (nextQuantity <= 0) delete next[productId];
      else next[productId] = Math.min(nextQuantity, stock, 10);
      return next;
    });
  }

  function toggleSaved(itemId: string) {
    setSavedProducts((current) => current.includes(itemId) ? current.filter((id) => id !== itemId) : [...current, itemId]);
  }

  async function shareProduct() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      showToast("Product link copied");
    } catch {
      showToast("You can share this product using its page URL");
    }
  }

  function scrollToProductSection(event: MouseEvent<HTMLDivElement>) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    const link = (event.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
    const hash = link?.getAttribute("href");
    if (!hash || hash === "#") return;

    const section = document.getElementById(hash.slice(1));
    if (!section || !event.currentTarget.contains(section)) return;

    event.preventDefault();
    if (window.location.hash !== hash) window.history.pushState(null, "", hash);

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    section.focus({ preventScroll: true });
    section.scrollIntoView({
      behavior: reducedMotion ? "auto" : "smooth",
      block: "start",
    });

    highlightSectionOnArrival(section, reducedMotion);
  }

  function highlightSectionOnArrival(section: HTMLElement, reducedMotion: boolean) {
    if (highlightFrame.current !== null) cancelAnimationFrame(highlightFrame.current);
    highlightAnimation.current?.cancel();

    const started = performance.now();

    function waitForArrival() {
      highlightFrame.current = null;
      if (!section.isConnected) return;

      const scroller = document.scrollingElement;
      if (!scroller) return;

      const scrollMargin = parseFloat(getComputedStyle(section).scrollMarginTop) || 0;
      const destination = Math.max(0, Math.min(
        scroller.scrollHeight - scroller.clientHeight,
        scroller.scrollTop + section.getBoundingClientRect().top - scrollMargin,
      ));

      if (Math.abs(scroller.scrollTop - destination) > 3) {
        if (performance.now() - started < 1500) {
          highlightFrame.current = requestAnimationFrame(waitForArrival);
        }
        return;
      }

      const backgroundColor = getComputedStyle(section).backgroundColor;
      const normal = { backgroundColor, outline: "2px solid transparent", outlineOffset: "-2px" };
      const highlighted = { backgroundColor: "#f3edff", outline: "2px solid #b79af4", outlineOffset: "-2px" };

      highlightAnimation.current = section.animate(
        reducedMotion
          ? [highlighted, highlighted]
          : [normal, { ...highlighted, offset: 0.16 }, { ...highlighted, offset: 0.48 }, normal],
        { duration: reducedMotion ? 650 : 1300, easing: "ease-out" },
      );
    }

    highlightFrame.current = requestAnimationFrame(waitForArrival);
  }

  const storeImage = localOffer?.image;

  return (
    <main className={styles.detailRoot}>
      <MarketplaceSidebar activeId="home" mobileOpen={mobileMenuOpen} onMobileClose={() => setMobileMenuOpen(false)} />

      <section className={styles.pageArea}>
        <MarketplaceHeader
          onOpenMenu={() => setMobileMenuOpen(true)}
          selectedLocation={selectedLocation}
          onSelectLocation={setSelectedLocation}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onSearchSubmit={() => router.push(`/marketplace${searchQuery ? `?search=${encodeURIComponent(searchQuery)}` : ""}#products`)}
          cartCount={cartCount}
          cartPulseKey={cartPulseKey}
          onOpenCart={() => setCartOpen(true)}
        />

        <div className={styles.content} onClick={scrollToProductSection}>
          <nav className={styles.breadcrumbs} aria-label="Breadcrumb">
            <Link href="/marketplace">Marketplace</Link><span>›</span>
            <Link href="/marketplace#categories">{product.category}</Link><span>›</span>
            <b>{product.name}</b>
          </nav>

          <section className={styles.productPanel}>
            <div className={styles.visualColumn}>
            <ProductGallery key={product.id} product={product} saved={saved} onToggleSaved={() => toggleSaved(product.id)} summaryRef={summaryRef} />
            <section className={styles.deliveryOptions}>
              <h2>Delivery &amp; payment</h2>
              <div className={styles.deliveryCard}>
                <span><MarketplaceIcon name="pin" /></span>
                <label><small>Delivery location</small><select aria-label="Change delivery location" value={selectedLocation ?? ""} onChange={(event) => setSelectedLocation(event.target.value)}><option value="" disabled>Select your area</option>{DEFAULT_LOCATIONS.map((location) => <option key={location}>{location}</option>)}</select></label>
              </div>
              <div className={styles.fulfillmentRows}>
                <div><MarketplaceIcon name="truck" /><span><strong>Local delivery</strong><small>{localOffer ? `Estimated ${localOffer.delivery}` : "Unavailable in this area"}</small></span>{localOffer && <b>Free</b>}</div>
                <div><MarketplaceIcon name="store" /><span><strong>Store pickup</strong><small>{localOffer ? `Collect from ${localOffer.branch} after confirmation` : "No nearby branch available"}</small></span>{localOffer && <b>Free</b>}</div>
                <div><MarketplaceIcon name="wallet" /><span><strong>Payment options</strong><small>Cash on delivery or online payment at checkout</small></span></div>
              </div>
            </section>
            </div>

            <div className={styles.productSummary} ref={summaryRef}>
              <div className={styles.summaryTopline}><Link href="/marketplace#products">{product.category}</Link><span>SKU: {product.sku}</span></div>
              <h1>{product.name}</h1>
              <p className={styles.subtitle}>{product.subtitle}</p>

              <div className={styles.ratingRow}>
                <span className={styles.ratingBadge}>★ {product.rating}</span>
                <a href="#reviews">{product.reviews} ratings</a>
                <a href="#questions">Questions &amp; answers</a>
                <span className={styles.separator} />
                {localOffer ? <span className={styles.inStock}><i /> In stock · {product.stock} available</span> : <span className={styles.unavailableStock}>{selectedLocation ? "Unavailable in your area" : "Select delivery area"}</span>}
                <button className={styles.shareButton} type="button" onClick={shareProduct} aria-label="Copy product link"><MarketplaceIcon name="share" /> Share</button>
              </div>
              <div className={styles.brandLine}>Brand <strong>{product.brand}</strong><span className={styles.separator} /><span>{product.unitsSold.toLocaleString("en-PK")} sold</span></div>

              <article className={styles.storeCard}>
                <div className={styles.storeImage}>{storeImage ? <Image src={`/marketplace/store-${storeImage}.png`} alt="" fill sizes="92px" /> : <MarketplaceIcon name="store" />}</div>
                <div><small>Sold by verified store</small><strong>{product.store}</strong><p><MarketplaceIcon name="pin" /> {localOffer ? `${localOffer.branch} · ${localOffer.distanceKm.toFixed(1)} km` : "No nearby branch available"}</p></div>
                <Link href="/marketplace#stores">View Store <MarketplaceIcon name="chevronRight" /></Link>
              </article>

              <div className={styles.priceBlock}>
                <div><strong>{formatMarketplacePrice(product.price)}</strong>{product.oldPrice ? <del>{formatMarketplacePrice(product.oldPrice)}</del> : null}</div>
                {discount ? <span>Save {discount}% · {formatMarketplacePrice((product.oldPrice ?? 0) - product.price)}</span> : <span className={styles.pricePromise}>Best local price</span>}
                <small>Inclusive of applicable taxes</small>
              </div>

              <div className={styles.variantSection}>
                <div><strong>Select option</strong><span>Selected: {selectedVariant}</span></div>
                <div className={styles.variantList}>{product.variants.map((variant) => <button className={selectedVariant === variant ? styles.activeVariant : ""} type="button" aria-pressed={selectedVariant === variant} onClick={() => setSelectedVariant(variant)} key={variant}>{variant}</button>)}</div>
                {!isListedVariant && <p className={styles.variantNotice}>Price and stock above are for {product.selectedVariant}. <a href="#questions">Ask the seller</a> about {selectedVariant} availability.</p>}
              </div>

              <div className={styles.quantityLabel}><strong>Quantity</strong><span>{localOffer ? `${quantityLimit} per order max` : "Unavailable in this area"}</span></div>
              <div className={styles.purchaseActions}>
                <div className={styles.quantityStepper}><button type="button" aria-label="Decrease quantity" disabled={quantity <= 1} onClick={() => changeQuantity(product.id, -1)}>−</button><span>{quantity}</span><button type="button" aria-label="Increase quantity" disabled={quantity >= quantityLimit} onClick={() => changeQuantity(product.id, 1)}>+</button></div>
                <button className={styles.addButton} type="button" disabled={!isListedVariant || quantityLimit === 0} onClick={() => addToCart(product)}><MarketplaceIcon name="cart" /> Add to Cart</button>
                <button className={styles.buyButton} type="button" disabled={!isListedVariant || quantityLimit === 0} onClick={() => { addToCart(product); setCartOpen(true); }}>Buy Now</button>
              </div>

              <div className={styles.purchaseBenefits}>
                <span><MarketplaceIcon name="shield" /><b>Warranty / guarantee</b><small>{product.warranty}</small></span>
                <span><MarketplaceIcon name="bag" /><b>Returns</b><small>{product.returnPolicy}</small></span>
              </div>
              <section className={styles.sellerPerformance}>
                <div className={styles.sellerPerformanceHeader}>
                  <div><h2>Seller performance</h2><p>{product.store} · Sample store metrics</p></div>
                  <a className={styles.secondaryAction} href="#questions"><MarketplaceIcon name="message" /> Ask seller</a>
                </div>
                <div className={styles.sellerMetrics}>
                  <div><strong>{product.sellerPerformance.positive}%</strong><span>Positive feedback</span></div>
                  <div><strong>{product.sellerPerformance.onTime}%</strong><span>On-time fulfillment</span></div>
                  <div><strong>{product.sellerPerformance.responseRate}%</strong><span>Seller response rate</span></div>
                </div>
              </section>
            </div>
          </section>

          <section className={styles.detailsSection}>
            <nav className={styles.informationNav} aria-label="Product information">
              <a href="#overview">Overview</a><a href="#specifications">Specifications</a><a href="#reviews">Reviews ({product.reviews})</a><a href="#questions">Questions &amp; answers</a>
            </nav>
              <div id="overview" className={styles.overviewGrid} tabIndex={-1}>
                <article><h2>Product overview</h2><p>{product.description}</p><h3>Why you’ll like it</h3><ul>{product.features.map((feature) => <li key={feature}><MarketplaceIcon name="check" />{feature}</li>)}</ul></article>
                <aside><span><MarketplaceIcon name="bag" /></span><h3>What’s in the box</h3><ul className={styles.packageList}>{product.packageContents.map((item) => <li key={item}><MarketplaceIcon name="check" />{item}</li>)}</ul></aside>
              </div>
              <div id="specifications" className={styles.specifications} tabIndex={-1}><h2>Product specifications</h2><div>{[["Brand", product.brand], ["SKU", product.sku], ...product.specifications].map(([label, value]) => <p key={label}><span>{label}</span><strong>{value}</strong></p>)}</div></div>
          </section>

          <ProductReviews key={`reviews-${product.id}`} product={product} />
          <ProductQuestions key={`questions-${product.id}`} product={product} />

          {availableRelatedProducts.length > 0 && <section className={styles.relatedSection}>
            <div className={styles.sectionHeading}><div><span>More to explore</span><h2>You may also like</h2></div><Link href="/marketplace#products">View all products →</Link></div>
            <div className={styles.relatedGrid}>{availableRelatedProducts.map((item) => <ProductCard key={item.id} product={item} saved={savedProducts.includes(item.id)} quantity={quantities[item.id] ?? 1} onToggleSave={() => toggleSaved(item.id)} onChangeQuantity={changeQuantity} onAddToCart={() => addToCart(item)} />)}</div>
          </section>}
        </div>
      </section>

      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} items={cartItems} locationLabel={selectedLocation ?? undefined} onUpdateQty={updateCartQuantity} onRemoveItem={(id) => setCart((current) => { const next = { ...current }; delete next[id]; return next; })} onCheckout={() => showToast("Checkout flow is the next marketplace screen")} />
      <GuestSignInReminder visible={Boolean(selectedLocation) && !cartOpen} />
      {toast ? <div className={styles.toast} role="status"><MarketplaceIcon name="check" />{toast}</div> : null}
    </main>
  );
}
