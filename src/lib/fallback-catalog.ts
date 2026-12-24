import type { ShopifyProduct } from "./shopify";

function makeProduct(opts: {
  id: string;
  title: string;
  handle: string;
  description: string;
  productType: string;
  tags: string[];
  price: string;
  compareAtPrice?: string;
  image: string;
}): ShopifyProduct {
  const variantId = `gid://shopify/ProductVariant/${opts.id}-1`;
  return {
    node: {
      id: `gid://shopify/Product/${opts.id}`,
      title: opts.title,
      description: opts.description,
      handle: opts.handle,
      productType: opts.productType,
      tags: opts.tags,
      priceRange: {
        minVariantPrice: { amount: opts.price, currencyCode: "BRL" },
      },
      images: {
        edges: [{ node: { url: opts.image, altText: opts.title } }],
      },
      variants: {
        edges: [
          {
            node: {
              id: variantId,
              title: "Unidade",
              price: { amount: opts.price, currencyCode: "BRL" },
              compareAtPrice: opts.compareAtPrice
                ? { amount: opts.compareAtPrice, currencyCode: "BRL" }
                : null,
              availableForSale: true,
              quantityAvailable: 24,
              selectedOptions: [{ name: "Formato", value: opts.productType }],
            },
          },
        ],
      },
      options: [{ name: "Formato", values: [opts.productType] }],
    },
  };
}

function makeMultiFlavorAtacado(opts: {
  id: string;
  title: string;
  handle: string;
  description: string;
  price: string;
  compareAtPrice?: string;
  image: string;
}): ShopifyProduct {
  const flavors = ["Caju", "Uva", "Laranja", "Limão", "Maracujá", "Guaraná"];
  return {
    node: {
      id: `gid://shopify/Product/${opts.id}`,
      title: opts.title,
      description: opts.description,
      handle: opts.handle,
      productType: "Atacado",
      tags: opts.compareAtPrice ? ["atacado", "promo"] : ["atacado"],
      priceRange: {
        minVariantPrice: { amount: opts.price, currencyCode: "BRL" },
      },
      images: {
        edges: [{ node: { url: opts.image, altText: opts.title } }],
      },
      variants: {
        edges: flavors.map((flavor) => ({
          node: {
            id: `gid://shopify/ProductVariant/${opts.id}-${flavor.toLowerCase()}`,
            title: flavor,
            price: { amount: opts.price, currencyCode: "BRL" },
            compareAtPrice: opts.compareAtPrice
              ? { amount: opts.compareAtPrice, currencyCode: "BRL" }
              : null,
            availableForSale: true,
            quantityAvailable: 24,
            selectedOptions: [{ name: "Sabor", value: flavor }],
          },
        })),
      },
      options: [{ name: "Sabor", values: flavors }],
    },
  };
}

export const FALLBACK_PRODUCTS: ShopifyProduct[] = [
  makeProduct({
    id: "mota-caju-vidro",
    title: "Mota Caju — Garrafa de Vidro 290ml",
    handle: "mota-caju-vidro",
    description: "O clássico da Mota com caju de verdade, gás na medida e garrafinha que gela rápido.",
    productType: "Garrafa de vidro",
    tags: ["favoritos", "promo"],
    price: "7.90",
    compareAtPrice: "9.50",
    image: "/assets/products/mota-caju-vidro.jpg",
  }),
  makeProduct({
    id: "mota-uva-vidro",
    title: "Mota Uva — Garrafa de Vidro 290ml",
    handle: "mota-uva-vidro",
    description: "Sabor intenso de uva roxa com aquele barulhinho clássico ao abrir a tampinha.",
    productType: "Garrafa de vidro",
    tags: ["favoritos"],
    price: "7.90",
    image: "/assets/products/mota-uva-vidro.jpg",
  }),
  makeProduct({
    id: "mota-laranja-vidro",
    title: "Mota Laranja — Garrafa de Vidro 290ml",
    handle: "mota-laranja-vidro",
    description: "Laranja doce e cítrica pra acompanhar o rolê no sol ou o lanche da tarde.",
    productType: "Garrafa de vidro",
    tags: ["favoritos"],
    price: "7.90",
    image: "/assets/products/mota-laranja-vidro.jpg",
  }),
  makeProduct({
    id: "mota-limao-vidro",
    title: "Mota Limão — Garrafa de Vidro 290ml",
    handle: "mota-limao-vidro",
    description: "Limão azedinho e refrescante em garrafa de vidro que gela rápido.",
    productType: "Garrafa de vidro",
    tags: [],
    price: "7.90",
    image: "/assets/products/mota-limao-vidro.jpg",
  }),
  makeProduct({
    id: "mota-maracuja-vidro",
    title: "Mota Maracujá — Garrafa de Vidro 290ml",
    handle: "mota-maracuja-vidro",
    description: "Sabor tropical de maracujá com gás na medida em garrafinha de 290ml.",
    productType: "Garrafa de vidro",
    tags: ["novidade"],
    price: "8.20",
    image: "/assets/products/mota-maracuja-vidro.jpg",
  }),
  makeProduct({
    id: "mota-guarana-vidro",
    title: "Mota Guaraná — Garrafa de Vidro 290ml",
    handle: "mota-guarana-vidro",
    description: "Guaraná clássico brasileiro em garrafa de vidro 290ml bem gelada.",
    productType: "Garrafa de vidro",
    tags: [],
    price: "7.90",
    image: "/assets/products/mota-guarana-vidro.jpg",
  }),
  makeProduct({
    id: "mota-tonica-caju",
    title: "Tônica de Caju Mota — 290ml",
    handle: "tonica-de-caju-mota",
    description: "Amargor leve de quinino com toque tropical de caju. Ótima pura com gelo ou em drinks.",
    productType: "Garrafa de vidro",
    tags: ["novidade", "favoritos"],
    price: "8.90",
    image: "/assets/products/mota-tonica-caju.jpg",
  }),
  makeProduct({
    id: "latinha-mota-caju",
    title: "Latinha Mota Caju — 350ml",
    handle: "latinha-mota-caju",
    description: "Prática pra levar na mochila pro skate, praia ou churrasco.",
    productType: "Latinha",
    tags: ["favoritos", "promo"],
    price: "5.90",
    compareAtPrice: "6.90",
    image: "/assets/products/latinha-mota-caju.jpg",
  }),
  makeProduct({
    id: "latinha-mota-limao",
    title: "Latinha Mota Limão — 350ml",
    handle: "latinha-mota-limao",
    description: "Azedinho refrescante na medida pra espantar qualquer calor.",
    productType: "Latinha",
    tags: ["novidade"],
    price: "5.90",
    image: "/assets/products/latinha-mota-limao.jpg",
  }),
  makeProduct({
    id: "latinha-mota-guarana",
    title: "Latinha Mota Guaraná — 350ml",
    handle: "latinha-mota-guarana",
    description: "Energia de domingo à tarde em latinha gelada.",
    productType: "Latinha",
    tags: ["novidade"],
    price: "5.90",
    image: "/assets/products/latinha-mota-guarana.jpg",
  }),
  makeProduct({
    id: "latinha-mota-uva",
    title: "Latinha Mota Uva — 350ml",
    handle: "latinha-mota-uva",
    description: "Sabor intenso de uva roxa na latinha prática de 350ml.",
    productType: "Latinha",
    tags: [],
    price: "5.90",
    image: "/assets/products/latinha-mota-uva.jpg",
  }),
  makeProduct({
    id: "latinha-mota-laranja",
    title: "Latinha Mota Laranja — 350ml",
    handle: "latinha-mota-laranja",
    description: "Laranja cítrica e doce em latinha de 350ml pra qualquer rolê.",
    productType: "Latinha",
    tags: [],
    price: "5.90",
    image: "/assets/products/latinha-mota-laranja.jpg",
  }),
  makeProduct({
    id: "latinha-mota-maracuja",
    title: "Latinha Mota Maracujá — 350ml",
    handle: "latinha-mota-maracuja",
    description: "Maracujá gelado em latinha de 350ml pra levar na mochila.",
    productType: "Latinha",
    tags: ["novidade"],
    price: "6.20",
    image: "/assets/products/latinha-mota-maracuja.jpg",
  }),
  makeProduct({
    id: "kit-latinhas-role",
    title: "Kit Latinhas Mota — 6x 350ml",
    handle: "kit-latinhas-mota",
    description: "Combo misto com Caju, Uva, Laranja, Limão, Maracujá e Guaraná.",
    productType: "Kit",
    tags: ["favoritos", "promo"],
    price: "31.90",
    compareAtPrice: "35.40",
    image: "/assets/products/latinha-mota-uva.jpg",
  }),
  makeProduct({
    id: "mota-caju-2l",
    title: "Mota Caju — Garrafa 2 Litros",
    handle: "mota-caju-2-litros",
    description: "Dois litros de caju gelado pra dividir com a turma toda.",
    productType: "2 Litros",
    tags: ["favoritos"],
    price: "11.90",
    image: "/assets/products/mota-caju-2l.jpg",
  }),
  makeProduct({
    id: "mota-uva-2l",
    title: "Mota Uva — Garrafa 2 Litros",
    handle: "mota-uva-2-litros",
    description: "Garrafa de 2 litros do sabor uva mais pedido do rolê.",
    productType: "2 Litros",
    tags: [],
    price: "11.90",
    image: "/assets/products/mota-uva-2l.jpg",
  }),
  makeProduct({
    id: "mota-maracuja-2l",
    title: "Mota Maracujá — Garrafa 2 Litros",
    handle: "mota-maracuja-2-litros",
    description: "Lançamento tropical de maracujá em embalagem família de 2 litros.",
    productType: "2 Litros",
    tags: ["novidade"],
    price: "12.50",
    image: "/assets/products/mota-maracuja-2l.jpg",
  }),
  makeProduct({
    id: "mota-laranja-2l",
    title: "Mota Laranja — Garrafa 2 Litros",
    handle: "mota-laranja-2-litros",
    description: "Garrafa de 2 litros de laranja doce pra dividir no almoço ou churrasco.",
    productType: "2 Litros",
    tags: [],
    price: "11.90",
    image: "/assets/products/mota-laranja-2l.jpg",
  }),
  makeProduct({
    id: "mota-limao-2l",
    title: "Mota Limão — Garrafa 2 Litros",
    handle: "mota-limao-2-litros",
    description: "Dois litros de limão refrescante pra turma toda matar a sede.",
    productType: "2 Litros",
    tags: [],
    price: "11.90",
    image: "/assets/products/mota-limao-2l.jpg",
  }),
  makeProduct({
    id: "mota-guarana-2l",
    title: "Mota Guaraná — Garrafa 2 Litros",
    handle: "mota-guarana-2-litros",
    description: "Guaraná Mota em garrafa de 2 litros pra geladeira nunca ficar vazia.",
    productType: "2 Litros",
    tags: [],
    price: "11.90",
    image: "/assets/products/mota-guarana-2l.jpg",
  }),
  makeMultiFlavorAtacado({
    id: "caixa-atacado-vidro",
    title: "Caixa Atacado — 24x Garrafa de Vidro 290ml",
    handle: "caixa-atacado-mota-vidro",
    description: "Caixa fechada com 24 garrafas de vidro (Caju, Uva, Laranja, Limão, Maracujá ou Guaraná) para bares, eventos e campeonatos.",
    price: "149.90",
    compareAtPrice: "189.60",
    image: "/assets/products/mota-caju-vidro.jpg",
  }),
  makeMultiFlavorAtacado({
    id: "caixa-atacado-latinhas",
    title: "Caixa de Latinhas Atacado — 12x 350ml",
    handle: "caixa-de-latinhas-mota-12",
    description: "Doze latinhas geladas (Caju, Uva, Laranja, Limão, Maracujá ou Guaraná) com desconto de caixa fechada.",
    price: "58.90",
    compareAtPrice: "70.80",
    image: "/assets/products/latinha-mota-caju.jpg",
  }),
  makeMultiFlavorAtacado({
    id: "fardo-atacado-2l",
    title: "Fardo Atacado — 6x Garrafa 2 Litros",
    handle: "fardo-atacado-mota-2-litros",
    description: "Fardo fechado com 6 garrafas de 2L (Caju, Uva, Laranja, Limão, Maracujá ou Guaraná) para abastecer o rolê.",
    price: "59.90",
    image: "/assets/products/mota-caju-2l.jpg",
  }),
];

export function getFallbackProducts(query?: string): ShopifyProduct[] {
  if (!query) return FALLBACK_PRODUCTS;
  const term = query.toLowerCase();
  return FALLBACK_PRODUCTS.filter((p) =>
    `${p.node.title} ${p.node.description} ${p.node.tags.join(" ")}`.toLowerCase().includes(term),
  );
}

export function getFallbackProductByHandle(handle: string): ShopifyProduct | null {
  return FALLBACK_PRODUCTS.find((p) => p.node.handle === handle) ?? null;
}
