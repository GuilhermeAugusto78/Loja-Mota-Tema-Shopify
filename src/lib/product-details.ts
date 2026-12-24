import type { ShopifyProduct } from "@/lib/shopify";

export interface ProductNutrition {
  energy: string;
  carbs: string;
  sugars: string;
  sodium: string;
}

export function getProductVolume(title: string) {
  const normalized = title.toLowerCase();
  if (normalized.includes("caixa atacado")) return "24 × 290 ml";
  if (normalized.includes("fardo")) return "6 × 2 L";
  if (normalized.includes("kit latinhas") || normalized.includes("caixa de latinhas")) return normalized.includes("caixa") ? "12 × 350 ml" : "6 × 350 ml";
  if (normalized.includes("mini mota")) return "6 × 200 ml";
  if (normalized.includes("2 litros")) return "2 L";
  if (normalized.includes("350ml")) return "350 ml";
  return "290 ml";
}

export function getProductNutrition(product: ShopifyProduct): ProductNutrition {
  return product.node.title.toLowerCase().includes("zero")
    ? { energy: "0 kcal", carbs: "0 g", sugars: "0 g", sodium: "8 mg" }
    : { energy: "85 kcal", carbs: "21 g", sugars: "20 g", sodium: "8 mg" };
}

export function getProductIngredients(product: ShopifyProduct) {
  const title = product.node.title.toLowerCase();
  const base = ["Água gaseificada", "açúcar", "acidulante ácido cítrico", "aroma natural"];
  if (title.includes("zero")) base[1] = "edulcorantes naturais";
  if (title.includes("tônica")) return `${base.join(", ")}, quinino e aroma de caju.`;
  if (title.includes("guaraná")) return `${base.join(", ")} e extrato natural de guaraná.`;
  return `${base.join(", ")} e suco concentrado da fruta.`;
}
