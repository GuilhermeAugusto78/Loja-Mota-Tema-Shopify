import { describe, expect, it } from "vitest";
import { ECOMMERCE_EVENTS, toGa4Item } from "@/lib/analytics";
import { getProductJsonLd, serializeJsonLd } from "@/lib/product-schema";
import type { ShopifyProduct } from "@/lib/shopify";

const product = {
  node: {
    id: "product-1",
    title: "Mota Caju — Garrafa de Vidro 290ml",
    description: "Refri de caju",
    handle: "mota-caju",
    productType: "Garrafa de vidro",
    tags: ["favoritos"],
    priceRange: { minVariantPrice: { amount: "7.90", currencyCode: "BRL" } },
    images: { edges: [{ node: { url: "https://cdn.example/caju.png", altText: "Caju" } }] },
    variants: { edges: [{ node: { id: "variant-1", title: "290ml", price: { amount: "7.90", currencyCode: "BRL" }, compareAtPrice: null, availableForSale: true, selectedOptions: [] } }] },
    options: [],
  },
} satisfies ShopifyProduct;

describe("SEO de produto", () => {
  it("expõe preço, moeda, disponibilidade e avaliação no JSON-LD", () => {
    const schema = getProductJsonLd(product);
    expect(schema.offers).toMatchObject({ price: "7.90", priceCurrency: "BRL", availability: "https://schema.org/InStock" });
    expect(schema.aggregateRating).toMatchObject({ ratingValue: "4.9", reviewCount: "127" });
  });

  it("neutraliza tags no JSON-LD", () => {
    expect(serializeJsonLd({ name: "</script>" })).not.toContain("</script>");
  });
});

describe("eventos de e-commerce", () => {
  it("cobre o funil definido na Sprint 4", () => {
    expect(ECOMMERCE_EVENTS).toEqual(["view_item", "add_to_cart", "view_cart", "begin_checkout", "purchase"]);
  });

  it("usa o ID da variante e o valor real do produto", () => {
    expect(toGa4Item(product, product.node.variants.edges[0]!.node, 2)).toMatchObject({ item_id: "variant-1", price: 7.9, quantity: 2, item_brand: "Mota" });
  });
});
