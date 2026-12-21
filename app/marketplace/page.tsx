import type { Metadata } from "next";
import MarketplaceClient from "./marketplace-client";

export const metadata: Metadata = {
  title: "Marketplace | BusinessOS AI",
  description:
    "Discover local stores, compare live prices, and shop electronics, groceries, and daily essentials across your city.",
};

export default function MarketplacePage() {
  return <MarketplaceClient />;
}
