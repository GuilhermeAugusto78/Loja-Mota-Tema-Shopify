import { describe, expect, it } from "vitest";
import { getProductNutrition, getProductVolume } from "@/lib/product-details";
import type { ShopifyProduct } from "@/lib/shopify";

const product = (title: string) => ({ node: { title } }) as ShopifyProduct;

describe("informações demonstrativas dos produtos", () => {
  it("informa o volume correto de uma garrafa de vidro", () => {
    expect(getProductVolume("Mota Caju — Garrafa de Vidro 290ml")).toBe("290 ml");
  });

  it("informa o conteúdo total de uma caixa de latinhas", () => {
    expect(getProductVolume("Caixa de Latinhas Mota — 12×350ml")).toBe("12 × 350 ml");
  });

  it("zera calorias e açúcares somente na versão zero", () => {
    expect(getProductNutrition(product("Mota Caju Zero"))).toMatchObject({ energy: "0 kcal", sugars: "0 g" });
    expect(getProductNutrition(product("Mota Caju"))).toMatchObject({ energy: "85 kcal", sugars: "20 g" });
  });
});
