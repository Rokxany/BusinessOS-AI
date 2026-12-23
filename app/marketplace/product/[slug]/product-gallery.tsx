"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type PointerEvent, type RefObject } from "react";
import { MarketplaceIcon } from "@/app/components/marketplace-icons";
import type { MarketplaceProductDetail } from "../../product-data";
import styles from "./product-details.module.css";

const MAGNIFICATION = 2.5;

interface ZoomArea {
  x: number;
  y: number;
  lensWidth: number;
  lensHeight: number;
  artworkWidth: number;
  artworkHeight: number;
  previewWidth: number;
  previewLeft: number;
  previewTop: number;
  scale: number;
}

interface ProductGalleryProps {
  product: MarketplaceProductDetail;
  saved: boolean;
  onToggleSaved: () => void;
  summaryRef: RefObject<HTMLDivElement | null>;
}

export function ProductGallery({ product, saved, onToggleSaved, summaryRef }: ProductGalleryProps) {
  const galleryRef = useRef<HTMLDivElement>(null);
  const [activeView, setActiveView] = useState(0);
  const [zoom, setZoom] = useState<ZoomArea | null>(null);
  const [inlineZoom, setInlineZoom] = useState(false);
  const [origin, setOrigin] = useState({ x: 50, y: 50 });
  const activeImage = product.galleryImages[activeView];

  useEffect(() => {
    function resetHoverZoom() {
      setZoom(null);
    }
    window.addEventListener("resize", resetHoverZoom);
    return () => window.removeEventListener("resize", resetHoverZoom);
  }, []);

  function moveZoom(event: PointerEvent<HTMLDivElement>) {
    const artwork = event.currentTarget.getBoundingClientRect();
    const pointerX = Math.max(0, Math.min(artwork.width, event.clientX - artwork.left));
    const pointerY = Math.max(0, Math.min(artwork.height, event.clientY - artwork.top));

    if ((event.target as HTMLElement).closest("button")) {
      setZoom(null);
      return;
    }

    if (inlineZoom) {
      setOrigin({ x: pointerX / artwork.width * 100, y: pointerY / artwork.height * 100 });
      return;
    }

    if (event.pointerType === "touch") {
      setZoom(null);
      return;
    }

    const gallery = galleryRef.current?.getBoundingClientRect();
    const summary = summaryRef.current?.getBoundingClientRect();
    // The side preview overlays the adjacent summary only when it sits beside the gallery.
    if (!gallery || !summary || summary.left < gallery.right) {
      setZoom(null);
      return;
    }

    const scale = Math.max(MAGNIFICATION, summary.width / artwork.width);
    const lensWidth = summary.width / scale;
    const lensHeight = artwork.height / scale;
    setZoom({
      x: Math.max(0, Math.min(artwork.width - lensWidth, pointerX - lensWidth / 2)),
      y: Math.max(0, Math.min(artwork.height - lensHeight, pointerY - lensHeight / 2)),
      lensWidth,
      lensHeight,
      artworkWidth: artwork.width,
      artworkHeight: artwork.height,
      previewWidth: summary.width,
      previewLeft: summary.left - gallery.left,
      previewTop: artwork.top - gallery.top,
      scale,
    });
  }

  function toggleInlineZoom() {
    setZoom(null);
    setOrigin({ x: 50, y: 50 });
    setInlineZoom((current) => !current);
  }

  return (
    <div className={styles.gallery} ref={galleryRef}>
      <div className={styles.thumbnailRail}>
        {product.galleryImages.map((image, index) => (
          <button
            className={activeView === index ? styles.activeThumbnail : ""}
            type="button"
            key={image.src}
            aria-label={image.label}
            title={image.label}
            aria-pressed={activeView === index}
            onClick={() => { setActiveView(index); setZoom(null); setInlineZoom(false); }}
          >
            <Image src={image.src} alt="" fill sizes="76px" />
          </button>
        ))}
      </div>

      <div
        className={`${styles.mainArtwork} ${inlineZoom ? styles.inlineZoomActive : ""}`}
        onPointerEnter={moveZoom}
        onPointerMove={moveZoom}
        onPointerLeave={() => setZoom(null)}
        onPointerCancel={() => setZoom(null)}
        onPointerDown={(event) => {
          if (inlineZoom && !(event.target as HTMLElement).closest("button")) {
            event.currentTarget.setPointerCapture(event.pointerId);
            moveZoom(event);
          }
        }}
      >
        {product.badge && <span className={product.badge.includes("Off") ? styles.saleBadge : styles.productBadge}>{product.badge}</span>}
        <button className={`${styles.galleryHeart} ${saved ? styles.savedHeart : ""}`} type="button" aria-label={saved ? "Remove from wishlist" : "Add to wishlist"} aria-pressed={saved} onClick={onToggleSaved}>
          <MarketplaceIcon name="heart" filled={saved} />
        </button>
        <div className={styles.imageLayer} style={inlineZoom ? { transform: `scale(${MAGNIFICATION})`, transformOrigin: `${origin.x}% ${origin.y}%` } : undefined}>
          <Image className={styles.mainProductImage} src={activeImage.src} alt={`${product.name} — ${activeImage.label}`} fill loading="eager" fetchPriority="high" unoptimized={inlineZoom} sizes="(max-width: 700px) 90vw, (max-width: 1100px) 48vw, 38vw" />
        </div>
        {zoom && <span className={styles.zoomLens} aria-hidden="true" style={{ left: zoom.x, top: zoom.y, width: zoom.lensWidth, height: zoom.lensHeight }} />}
        <button className={styles.galleryHint} type="button" onClick={toggleInlineZoom} aria-pressed={inlineZoom} aria-label={inlineZoom ? "Exit product zoom" : "Zoom product image"}>
          <MarketplaceIcon name={inlineZoom ? "close" : "zoomIn"} />
          {inlineZoom ? "Exit zoom" : <><span className={styles.hoverZoomHint}>Hover to zoom product</span><span className={styles.tapZoomHint}>Tap to zoom product</span></>}
        </button>
      </div>

      {zoom && (
        <div className={styles.zoomPreview} aria-hidden="true" style={{ left: zoom.previewLeft, top: zoom.previewTop, width: zoom.previewWidth, height: zoom.artworkHeight }}>
          <div
            className={styles.zoomCanvas}
            style={{
              width: zoom.artworkWidth,
              height: zoom.artworkHeight,
              transform: `translate(${-zoom.x * zoom.scale}px, ${-zoom.y * zoom.scale}px) scale(${zoom.scale})`,
            }}
          >
            <Image className={styles.mainProductImage} src={activeImage.src} alt="" fill unoptimized loading="eager" />
          </div>
        </div>
      )}
    </div>
  );
}
