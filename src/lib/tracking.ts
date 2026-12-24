// Demo order tracking for the portfolio store: Shopify order status needs a
// customer account, so this derives a stable, fictitious status from the order number.
export const TRACKING_STEPS = ["Pedido recebido", "Gelando na fábrica", "Saiu pra entrega", "Entregue"] as const;

export function lookupOrder(orderNumber: string): { order: string; step: number } | null {
  const clean = orderNumber.replace(/\D/g, "");
  if (clean.length < 4) return null;
  const sum = [...clean].reduce((s, d) => s + Number(d), 0);
  return { order: `#${clean}`, step: sum % TRACKING_STEPS.length };
}
