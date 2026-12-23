import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getMarketplaceProduct, marketplaceProducts } from "../../product-data";
import ProductDetailsClient from "./product-details-client";

export function generateStaticParams() {
  return marketplaceProducts.map((product) => ({ slug: product.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = getMarketplaceProduct(slug);

  if (!product) return { title: "Product not found | BusinessOS AI" };

  return {
    title: `${product.name} | BusinessOS AI Marketplace`,
    description: product.subtitle,
  };
}

export default async function ProductDetailsPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = getMarketplaceProduct(slug);

  if (!product) notFound();

  const relatedProducts = marketplaceProducts.filter((item) => item.id !== product.id).slice(0, 4);

  return <ProductDetailsClient product={product} relatedProducts={relatedProducts} catalog={marketplaceProducts} />;
}
