import { describe, expect, it } from "vitest";
import { getPixTotal, getProductFormat, getShippingQuote, getSizeOptions } from "@/lib/product-utils";
import type { ShopifyProduct } from "@/lib/shopify";

function product(title: string, productType = "Refrigerante"): ShopifyProduct {
  return {
    node: {
      id: title,
      title,
      description: title,
      handle: title,
      productType,
      tags: [],
      priceRange: { minVariantPrice: { amount: "7.90", currencyCode: "BRL" } },
      images: { edges: [] },
      variants: { edges: [] },
      options: [],
    },
  };
}

describe("Frete e pagamento", () => {
  it("calcula frete de R$ 12,90 e prazo de 2 a 5 dias para CEP da região 0", () => {
    expect(getShippingQuote("01310-100", 50)).toEqual({ minDays: 2, maxDays: 5, price: 12.9 });
  });

  it("mantém o frete grátis a partir de R$ 99,90", () => {
    expect(getShippingQuote("60000-000", 99.9)).toEqual({ minDays: 3, maxDays: 6, price: 0 });
  });

  it("rejeita CEP sem oito dígitos", () => {
    expect(getShippingQuote("123", 50)).toBeNull();
  });

  it("aplica 5% de desconto no total via Pix", () => {
    expect(getPixTotal(7.9, 2)).toBeCloseTo(15.01);
  });
});

describe("Formatos do mesmo sabor", () => {
  const catalog = [
    product("Mota Caju — Garrafa de Vidro 290ml", "Garrafa de vidro"),
    product("Latinha Mota Caju 350ml"),
    product("Mota Caju — Garrafa 2 Litros", "Garrafa 2L"),
    product("Mota Uva — Garrafa de Vidro 290ml", "Garrafa de vidro"),
  ];

  it("agrupa 290ml, lata e 2 litros do mesmo sabor", () => {
    const options = getSizeOptions(catalog[0]!, catalog);
    expect(options.map((item) => getProductFormat(item))).toEqual(["290ml", "Lata", "2L"]);
  });

  it("não mistura sabores diferentes", () => {
    const options = getSizeOptions(catalog[0]!, catalog);
    expect(options.some((item) => item.node.title.includes("Uva"))).toBe(false);
  });
});
