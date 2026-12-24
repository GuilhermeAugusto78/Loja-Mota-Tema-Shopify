import { describe, expect, it } from "vitest";
import { belongsToCollection, filterByFlavor, sortCollection } from "@/lib/collections";
import type { ShopifyProduct } from "@/lib/shopify";

function product(title: string, productType = "Refrigerante", tags: string[] = [], price = "10.00"): ShopifyProduct {
  return {
    node: {
      id: title,
      title,
      description: "Refri geladinho de caju",
      handle: title,
      productType,
      tags,
      priceRange: { minVariantPrice: { amount: price, currencyCode: "BRL" } },
      images: { edges: [] },
      variants: { edges: [] },
      options: [],
    },
  };
}

describe("Coleções", () => {
  it("garrafa de vidro inclui avulsas e exclui kits e fardos", () => {
    expect(belongsToCollection(product("Mota Caju — Garrafa de Vidro 290ml"), "garrafa-de-vidro")).toBe(true);
    expect(belongsToCollection(product("Kit Trio de Sabores — 3 Garrafas de Vidro", "Kit"), "garrafa-de-vidro")).toBe(false);
    expect(belongsToCollection(product("Caixa Atacado Mota Caju — 24 garrafas", "Atacado"), "garrafa-de-vidro")).toBe(false);
  });

  it("2 litros inclui garrafas avulsas e exclui o fardo de atacado", () => {
    expect(belongsToCollection(product("Mota Uva — Garrafa 2 Litros"), "2-litros")).toBe(true);
    expect(belongsToCollection(product("Fardo 6 Garrafas 2 Litros", "Atacado"), "2-litros")).toBe(false);
  });

  it("latinhas inclui latinhas e kit, mas não a caixa de atacado", () => {
    expect(belongsToCollection(product("Latinha Mota Caju 350ml"), "latinhas")).toBe(true);
    expect(belongsToCollection(product("Kit Latinhas Mota — 6 unidades", "Lata"), "latinhas")).toBe(true);
    expect(belongsToCollection(product("Caixa 12 Latinhas Sortidas", "Atacado"), "latinhas")).toBe(false);
  });

  it("atacado usa o tipo do produto e não mistura itens avulsos", () => {
    expect(belongsToCollection(product("Fardo 6 Garrafas 2 Litros", "Atacado"), "atacado")).toBe(true);
    expect(belongsToCollection(product("Mota Caju — Garrafa 2 Litros"), "atacado")).toBe(false);
  });

  it("filtra sabores sem diferenciar maiúsculas ou acentos", () => {
    const products = [product("Mota Limão — Garrafa de Vidro 290ml"), product("Mota Uva — Garrafa de Vidro 290ml")];
    expect(filterByFlavor(products, "limao").map((item) => item.node.title)).toEqual(["Mota Limão — Garrafa de Vidro 290ml"]);
  });

  it("ordena do menor para o maior preço sem alterar a lista original", () => {
    const products = [product("Caro", "Refrigerante", [], "20.00"), product("Barato", "Refrigerante", [], "8.00")];
    expect(sortCollection(products, "menor-preco").map((item) => item.node.title)).toEqual(["Barato", "Caro"]);
    expect(products.map((item) => item.node.title)).toEqual(["Caro", "Barato"]);
  });
});
