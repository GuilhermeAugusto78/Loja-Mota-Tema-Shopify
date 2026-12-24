import type { ShopifyProduct } from "@/lib/shopify";

export function getProductJsonLd(product: ShopifyProduct) {
  const variant = product.node.variants.edges[0]?.node;
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.node.title,
    description: product.node.description,
    image: product.node.images.edges.map((image) => image.node.url),
    brand: { "@type": "Brand", name: "Mota" },
    aggregateRating: { "@type": "AggregateRating", ratingValue: "4.9", reviewCount: "127" },
    offers: {
      "@type": "Offer",
      url: `/product/${product.node.handle}`,
      priceCurrency: variant?.price.currencyCode ?? "BRL",
      price: Number(variant?.price.amount ?? product.node.priceRange.minVariantPrice.amount).toFixed(2),
      availability: variant?.availableForSale === false ? "https://schema.org/OutOfStock" : "https://schema.org/InStock",
    },
  };
}

export function serializeJsonLd(value: unknown) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}
