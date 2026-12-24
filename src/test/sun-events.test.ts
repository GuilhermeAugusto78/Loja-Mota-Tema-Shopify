import { describe, expect, it } from "vitest";
import { getCartSunTip, getProductSunTips } from "@/lib/sun-events";
import type { ShopifyProduct } from "@/lib/shopify";
const product = (title: string, tags: string[] = [], quantityAvailable?: number): ShopifyProduct => ({ node: {
  id: title, title, handle: title, description: "", productType: "Refrigerante", tags,
  priceRange: { minVariantPrice: { amount: "7.90", currencyCode: "BRL" } }, images: { edges: [] }, options: [],
  variants: { edges: [{ node: { id: title, title: "Default", availableForSale: true, price: { amount: "7.90", currencyCode: "BRL" }, compareAtPrice: null, selectedOptions: [], ...(quantityAvailable === undefined ? {} : { quantityAvailable }) } }] },
} });
describe("Approved Sol interactions", () => {
  it("combines glass and caju lines", () => {
    expect(getProductSunTips(product("Mota Caju Garrafa de Vidro"))).toContain("Esse é o meu favorito, não conta pra ninguém 🤫");
    expect(getProductSunTips(product("Mota Caju Garrafa de Vidro"))).toContain("Vidro gela mais e deixa o gás mais vivo. Pode confiar em mim, entendo de calor! ☀️");
  });
  it("recognizes accented flavors", () => { expect(getProductSunTips(product("Mota Limão Lata"))).toContain("Azedinho na medida pra dia de 40 graus."); });
  it("recognizes two liters", () => { expect(getProductSunTips(product("Mota Uva Garrafa 2 Litros"))).toContain("Vai ter gente? Essa aqui rende pra turma toda."); });
  it("prioritizes an actual offer", () => { expect(getProductSunTips(product("Mota Caju", ["promo"]))).toContain("Psiu! Esse tá com preço de verão, corre!"); });
  it("only announces scarcity with actual positive low inventory", () => {
    expect(getProductSunTips(product("Mota Caju", [], 3))).toContain("Restam poucas unidades, hein! Tô só avisando…");
    for (const stock of [undefined, 0, 20]) expect(getProductSunTips(product("Mota Caju", [], stock))).not.toContain("Restam poucas unidades, hein! Tô só avisando…");
  });
  it("celebrates the second unit", () => { expect(getCartSunTip(1, 2, 7.9, 15.8)).toBe("Dois é sempre melhor que um, né?"); });
  it("uses real shipping remainder", () => { expect(getCartSunTip(4, 5, 60, 80)).toBe("Faltam só R$ 19,90 pro frete grátis. Bora completar?"); });
  it("announces crossing the shipping threshold", () => { expect(getCartSunTip(5, 6, 90, 99.9)).toBe("Frete grátis desbloqueado! Eu brilhei, você economizou ✨"); });
  it("uses standard add speech otherwise", () => { expect(getCartSunTip(0, 1, 0, 7.9)).toBe("Boa escolha! Já tô gelando pra você 🧊"); });
});
