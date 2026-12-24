import { price, type ShopifyProduct } from "@/lib/shopify";
import { FREE_SHIPPING_THRESHOLD } from "@/lib/cart-utils";

export type SunPose = "default" | "celebrate" | "point" | "sleep";
export const SUN_TIP_EVENT = "mota:sun-tip";
export const SUN_HIDE_EVENT = "mota:sun-hide";
export type SunTipDetail = { message: string; pose: SunPose; source: "click" | "hover"; duration: number };
export function sendSunTip(message: string, pose: SunPose = "celebrate", source: "click" | "hover" = "click") {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent<SunTipDetail>(SUN_TIP_EVENT, { detail: { message, pose, source, duration: source === "hover" ? 0 : 3000 } }));
}
export function hideSunHover() {
  if (typeof window !== "undefined") window.dispatchEvent(new Event(SUN_HIDE_EVENT));
}
const lines = {
  glass: ["Vidro gela mais e deixa o gás mais vivo. Pode confiar em mim, entendo de calor! ☀️", "Garrafinha de vidro e gelo: dupla de respeito!", "No vidro, cada gole tem seu charme ☀️"],
  caju: ["Esse é o meu favorito, não conta pra ninguém 🤫", "Caju é a cara da Mota. E a minha também!", "Se tem caju, eu já tô no rolê ☀️"],
  laranja: ["Laranja com sol? A gente combina demais!", "Laranja pra deixar o dia mais alegre ☀️", "Esse sabor tem a energia do verão!"],
  guarana: ["Energia de domingo à tarde em garrafinha.", "Guaraná e boa companhia: fechou o rolê!", "Esse tem gosto de tarde com a turma ☀️"],
  limao: ["Azedinho na medida pra dia de 40 graus.", "Limão pra dar aquela virada no calor!", "Um toque azedinho, um gole de bom humor ☀️"],
  cola: ["O clássico que nunca sai de moda, igual óculos escuros 😎", "Clássico no copo, estilo no rolê 😎", "Cola com a turma que é sucesso!"],
  large: ["Vai ter gente? Essa aqui rende pra turma toda.", "Dois litros de bom humor pra dividir!", "Chama a galera e separa os copos ☀️"],
  can: ["Prática pra levar na bolsa, na praia, aonde for!", "Latinha na mão, bora pro rolê!", "Pequena no tamanho, gigante no bom humor ☀️"],
  promo: ["Psiu! Esse tá com preço de verão, corre!", "Preço camarada pra refrescar o rolê!", "Essa oferta tá brilhando por aqui ☀️"],
  low: ["Restam poucas unidades, hein! Tô só avisando…", "O estoque desse tá no finzinho!", "Pouquinhas unidades desse sabor por aqui ☀️"],
  other: ["Esse combina com um rolê de sol ☀️", "Já pensou nesse bem geladinho?", "Escolhe teu sabor e vem pro rolê 😎"],
};
export function getProductSunTips(product: ShopifyProduct): string[] {
  const p = product.node;
  const title = `${p.title} ${p.productType}`.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const stock = p.variants.edges[0]?.node.quantityAvailable;
  if (stock != null && stock > 0 && stock <= 5) return lines.low;
  if (p.tags.includes("promo")) return lines.promo;
  const flavor = (["caju", "laranja", "guarana", "limao", "cola"] as const).find(f => title.includes(f));
  const format = /2\s*l|2 litros/.test(title) ? lines.large : /lata|latinha/.test(title) ? lines.can : /vidro|290/.test(title) ? lines.glass : lines.other;
  return flavor ? [lines[flavor][0]!, format[0]!, lines[flavor][1]!] : format;
}
export function getCartSunTip(beforeCount: number, count: number, beforeSubtotal: number, subtotal: number): string {
  if (beforeSubtotal < FREE_SHIPPING_THRESHOLD && subtotal >= FREE_SHIPPING_THRESHOLD) return "Frete grátis desbloqueado! Eu brilhei, você economizou ✨";
  if (count === 2 && beforeCount < 2) return "Dois é sempre melhor que um, né?";
  if (subtotal < FREE_SHIPPING_THRESHOLD && FREE_SHIPPING_THRESHOLD - subtotal <= 30) return `Faltam só ${price(FREE_SHIPPING_THRESHOLD - subtotal)} pro frete grátis. Bora completar?`;
  return "Boa escolha! Já tô gelando pra você 🧊";
}
