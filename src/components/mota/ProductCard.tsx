import { useRef, useEffect } from "react";
import { Link } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { formatPrice, type ShopifyProduct } from "@/lib/shopify";
import { sendSunTip, hideSunHover, getProductSunTips } from "@/lib/sun-events";
import { toGa4Item, trackEcommerce } from "@/lib/analytics";
import { useCartStore } from "@/stores/cartStore";

export function ProductCard({ product }: { product: ShopifyProduct }) {
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastTip = useRef(-1);
  function stopHover() { if (hoverTimer.current) clearTimeout(hoverTimer.current); hideSunHover(); }
  useEffect(() => () => { if (hoverTimer.current) clearTimeout(hoverTimer.current); }, []);
  function startHover() {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (hoverTimer.current) clearTimeout(hoverTimer.current);
    hoverTimer.current = setTimeout(() => {
      const tips = getProductSunTips(product);
      const choices = tips.map((_, i) => i).filter(i => i !== lastTip.current);
      const index = choices[Math.floor(Math.random() * choices.length)] ?? 0;
      lastTip.current = index;
      sendSunTip(tips[index]!, "point", "hover");
    }, 600);
  }
  const addItem = useCartStore((s) => s.addItem);
  const isLoading = useCartStore((s) => s.isLoading);
  const setOpen = useCartStore((s) => s.setOpen);
  const p = product.node;
  const variant = p.variants.edges[0]?.node;
  const img = p.images.edges[0]?.node;
  const cmp = Number(variant?.compareAtPrice?.amount ?? 0);
  const off = cmp > 0 ? Math.round((1 - Number(variant!.price.amount) / cmp) * 100) : 0;

  const add = async () => {
    if (!variant) return;
    const ok = await addItem({ product, variantId: variant.id, variantTitle: variant.title, price: variant.price, quantity: 1, selectedOptions: variant.selectedOptions });
    if (ok) {
      toast.success("Foi pra geladeira! 🧊", { description: p.title, position: "top-center" });
      trackEcommerce("add_to_cart", { currency: variant.price.currencyCode, value: Number(variant.price.amount), items: [toGa4Item(product, variant)] });
      setOpen(true);
    } else toast.error("Não rolou adicionar agora. Tenta de novo?", { position: "top-center" });
  };

  return (
    <article onMouseEnter={startHover} onMouseLeave={stopHover} onFocus={startHover} onBlur={stopHover} className="group relative flex flex-col overflow-hidden rounded-2xl border-2 border-foreground/30 bg-card transition hover:-translate-y-1 hover:border-foreground hover:shadow-pop">
      {(p.tags.includes("favoritos") || p.tags.includes("novidade") || p.tags.includes("atacado")) && (
        <span className="absolute right-3 top-3 z-10 rotate-6 rounded-md border-2 border-foreground bg-secondary px-2 py-1 font-display text-xs uppercase text-secondary-foreground shadow-pop-sm">
          {p.tags.includes("atacado") ? "Atacado" : p.tags.includes("novidade") ? "Novo" : "+ pedido"}
        </span>
      )}
      <Link to="/product/$handle" params={{ handle: p.handle }} className="relative block aspect-square overflow-hidden bg-muted/60">
        {img && <img src={img.url} alt={img.altText ?? p.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />}
        {off > 0 && (
          <span className="absolute left-3 top-3 -rotate-6 rounded-md border-2 border-foreground bg-primary px-2.5 py-1 font-display text-sm text-primary-foreground shadow-pop-sm">-{off}%</span>
        )}
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <Link to="/product/$handle" params={{ handle: p.handle }}>
          <h3 className="text-lg leading-tight">{p.title}</h3>
        </Link>
        <p className="line-clamp-2 text-sm text-muted-foreground">{p.description}</p>
        <div className="mt-auto flex flex-col gap-3 pt-2">
          <div>
            {variant?.compareAtPrice && <p className="text-sm text-muted-foreground line-through">{formatPrice(variant.compareAtPrice)}</p>}
            <p className="font-display text-2xl font-bold text-primary">{formatPrice(variant?.price ?? p.priceRange.minVariantPrice)}</p>
          </div>
          <Button onClick={add} disabled={isLoading || !variant?.availableForSale} className="w-full rounded-full font-display text-base">
            {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : variant?.availableForSale === false ? "Esgotou" : "Quero uma"}
          </Button>
        </div>
      </div>
    </article>
  );
}
