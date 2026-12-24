import type { ShopifyProduct } from "./shopify";

export const collectionDefinitions = {
  "garrafa-de-vidro": {
    title: "Garrafa de vidro",
    eyebrow: "Gela rápido, faz barulhinho e some primeiro",
    description: "Refrigerante Mota em garrafa de vidro: caju, uva, laranja e outros sabores pra tomar bem gelado.",
    seoText: "Nossa seleção de refrigerante de caju, uva e laranja em garrafa de vidro de 290 ml reúne formatos individuais, kits e sabores especiais. A embalagem ajuda a gelar rápido e combina com o lanche, o churrasco ou aquele intervalo no skate.",
  },
  "2-litros": {
    title: "2 litros",
    eyebrow: "Pra dividir — ou fingir que vai dividir",
    description: "Garrafas Mota de 2 litros nos sabores favoritos da galera. Perfeitas pro almoço, pro rolê e pra geladeira cheia.",
    seoText: "As garrafas de 2 litros são feitas para dividir: caju, uva e laranja em embalagens generosas para almoço em família, festas e encontros. Compare sabores e escolha o formato que rende mais para o seu rolê.",
  },
  latinhas: {
    title: "Latinhas",
    eyebrow: "Uma pra agora, outra pra depois",
    description: "Refrigerante Mota em latinhas de 350ml e kits pra levar vários sabores de uma vez.",
    seoText: "Práticas e fáceis de gelar, as latinhas Mota de 350 ml chegam em sabores individuais e kits mistos. São a opção certa para levar na mochila, montar um estoque em casa ou provar mais de um sabor de uma vez.",
  },
  novidades: {
    title: "Novidades no rolê",
    eyebrow: "Acabou de sair da fábrica e já tá gelando",
    description: "Os lançamentos e sabores mais recentes da Mota, escolhidos pela curadoria da nossa loja fictícia.",
    seoText: "Esta prateleira reúne os lançamentos fictícios mais recentes da Mota, com novos sabores, embalagens e combinações. É o ponto de partida para quem já conhece os clássicos e quer experimentar algo diferente.",
  },
  atacado: {
    title: "Pra abastecer o rolê",
    eyebrow: "Caixa fechada, preço camarada",
    description: "Fardos e caixas Mota pra bar, evento, campeonato de skate ou aquela resenha que reúne todo mundo.",
    seoText: "Para bares, eventos e equipes, os fardos e caixas fechadas Mota oferecem mais unidades por compra. Encontre packs de garrafas, latinhas e garrafas de 2 litros para abastecer qualquer rolê.",
  },
} as const;

export type CollectionSlug = keyof typeof collectionDefinitions;

export function isCollectionSlug(value: string): value is CollectionSlug {
  return value in collectionDefinitions;
}

function normalize(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

export function belongsToCollection(product: ShopifyProduct, slug: CollectionSlug) {
  const title = normalize(product.node.title);
  const type = normalize(product.node.productType);

  switch (slug) {
    case "garrafa-de-vidro":
      return title.includes("garrafa de vidro") || title.includes("tonica de caju");
    case "2-litros":
      return title.includes("garrafa 2 litros");
    case "latinhas":
      return title.startsWith("latinha mota") || title.startsWith("kit latinhas");
    case "novidades":
      return product.node.tags.includes("novidade");
    case "atacado":
      return type === "atacado";
  }
}

export function filterByFlavor(products: ShopifyProduct[], flavor: string) {
  const term = normalize(flavor.trim());
  if (!term) return products;
  return products.filter((product) =>
    normalize(`${product.node.title} ${product.node.description}`).includes(term),
  );
}

export function sortCollection(products: ShopifyProduct[], sort: string) {
  const sorted = [...products];
  if (sort === "menor-preco") {
    return sorted.sort(
      (a, b) => Number(a.node.priceRange.minVariantPrice.amount) - Number(b.node.priceRange.minVariantPrice.amount),
    );
  }
  if (sort === "maior-preco") {
    return sorted.sort(
      (a, b) => Number(b.node.priceRange.minVariantPrice.amount) - Number(a.node.priceRange.minVariantPrice.amount),
    );
  }
  return sorted.sort(
    (a, b) => Number(b.node.tags.includes("favoritos")) - Number(a.node.tags.includes("favoritos")),
  );
}
