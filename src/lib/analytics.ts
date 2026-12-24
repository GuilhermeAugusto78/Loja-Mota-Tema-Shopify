import type { ShopifyProduct, ShopifyVariant } from "@/lib/shopify";

export const ECOMMERCE_EVENTS = ["view_item", "add_to_cart", "view_cart", "begin_checkout", "purchase"] as const;
export type EcommerceEvent = typeof ECOMMERCE_EVENTS[number];

export interface Ga4Item {
  item_id: string;
  item_name: string;
  item_brand: string;
  item_category: string;
  price: number;
  quantity: number;
}

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export function toGa4Item(product: ShopifyProduct, variant: Pick<ShopifyVariant, "id" | "price">, quantity = 1): Ga4Item {
  return {
    item_id: variant.id,
    item_name: product.node.title,
    item_brand: "Mota",
    item_category: product.node.productType,
    price: Number(variant.price.amount),
    quantity,
  };
}

export function trackEcommerce(event: EcommerceEvent, params: Record<string, unknown>) {
  if (typeof window === "undefined") return;
  const payload = { event, ...params };
  window.dataLayer = window.dataLayer ?? [];
  window.dataLayer.push(payload);
  window.gtag?.("event", event, params);
  window.dispatchEvent(new CustomEvent("mota:analytics", { detail: payload }));
}

export function installGoogleAnalytics() {
  if (typeof window === "undefined") return false;
  const measurementId = import.meta.env["VITE_GA4_MEASUREMENT_ID"] as string | undefined;
  if (!measurementId) return false;
  if (document.querySelector(`script[data-ga4="${measurementId}"]`)) return true;

  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
  script.dataset["ga4"] = measurementId;
  document.head.appendChild(script);
  window.dataLayer = window.dataLayer ?? [];
  // eslint-disable-next-line prefer-rest-params
  window.gtag = function () { window.dataLayer?.push(arguments); };
  window.gtag("js", new Date());
  window.gtag("config", measurementId);
  return true;
}
