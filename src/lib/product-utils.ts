import { FREE_SHIPPING_THRESHOLD } from "./cart-utils";
import type { ShopifyProduct } from "./shopify";

export const PIX_DISCOUNT_RATE = 0.05;
export const INSTALLMENT_COUNT = 3;

function normalize(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

export function getShippingQuote(cep: string, subtotal: number) {
  const digits = cep.replace(/\D/g, "");
  if (!/^\d{8}$/.test(digits)) return null;
  const zone = Number(digits[0]);
  const minDays = zone <= 3 ? 2 : zone <= 6 ? 3 : 4;
  return {
    minDays,
    maxDays: minDays + 3,
    price: subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : zone <= 3 ? 12.9 : 16.9,
  };
}

export function getPixTotal(unitPrice: number, quantity = 1) {
  return Math.max(0, unitPrice * quantity) * (1 - PIX_DISCOUNT_RATE);
}

export function getProductFlavor(product: ShopifyProduct) {
  const title = normalize(product.node.title);
  if (title.includes("tonica")) return "tonica de caju";
  if (title.includes("zero")) return "caju zero";
  for (const flavor of ["maracuja", "guarana", "laranja", "limao", "caju", "uva"]) {
    if (title.includes(flavor)) return flavor;
  }
  return null;
}

export type ProductFormat = "290ml" | "2L" | "Lata";

export function getProductFormat(product: ShopifyProduct): ProductFormat | null {
  const title = normalize(product.node.title);
  if (normalize(product.node.productType) === "atacado" || normalize(product.node.productType) === "kit") return null;
  if (title.includes("garrafa de vidro") || title.includes("tonica de caju")) return "290ml";
  if (title.includes("garrafa 2 litros")) return "2L";
  if (title.startsWith("latinha mota")) return "Lata";
  return null;
}

export function getSizeOptions(product: ShopifyProduct, catalog: ShopifyProduct[]) {
  const flavor = getProductFlavor(product);
  const format = getProductFormat(product);
  if (!flavor || !format) return [];
  return catalog
    .filter((candidate) => getProductFlavor(candidate) === flavor && getProductFormat(candidate))
    .sort((a, b) => {
      const order: Record<ProductFormat, number> = { "290ml": 0, Lata: 1, "2L": 2 };
      const aFormat = getProductFormat(a);
      const bFormat = getProductFormat(b);
      return (aFormat ? order[aFormat] : 99) - (bFormat ? order[bFormat] : 99);
    });
}

export function getRelatedProducts(product: ShopifyProduct, catalog: ShopifyProduct[], limit = 4) {
  const flavor = getProductFlavor(product);
  const prioritized = catalog.filter((candidate) => {
    if (candidate.node.id === product.node.id) return false;
    return normalize(candidate.node.productType) === "kit" || (flavor !== null && getProductFlavor(candidate) === flavor);
  });
  const others = catalog.filter(
    (candidate) => candidate.node.id !== product.node.id && !prioritized.some((item) => item.node.id === candidate.node.id),
  );
  return [...prioritized, ...others].slice(0, limit);
}
