export const FREE_SHIPPING_THRESHOLD = 99.9;
export const GELADINHO_DISCOUNT_RATE = 0.1;

export function getFreeShippingProgress(subtotal: number) {
  const safeSubtotal = Math.max(0, subtotal);
  return {
    remaining: Math.max(0, FREE_SHIPPING_THRESHOLD - safeSubtotal),
    percent: Math.min(100, (safeSubtotal / FREE_SHIPPING_THRESHOLD) * 100),
    unlocked: safeSubtotal >= FREE_SHIPPING_THRESHOLD,
  };
}

export function getGeladinhoDiscount(subtotal: number, applicable: boolean) {
  return applicable ? Math.max(0, subtotal) * GELADINHO_DISCOUNT_RATE : 0;
}
