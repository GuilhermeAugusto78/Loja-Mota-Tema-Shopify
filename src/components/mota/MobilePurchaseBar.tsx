import { Loader2, Snowflake } from "lucide-react";
import { Button } from "@/components/ui/button";
import { price } from "@/lib/shopify";
import { useCartStore } from "@/stores/cartStore";

interface MobilePurchaseBarProps {
  total: number;
  available: boolean;
  loading: boolean;
  onAdd: () => void;
}

export function MobilePurchaseBar({ total, available, loading, onAdd }: MobilePurchaseBarProps) {
  const isCartOpen = useCartStore((state) => state.isOpen);
  if (isCartOpen) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-3 border-t-2 border-foreground bg-background p-3 shadow-pop md:hidden" aria-label="Compra rápida">
      <div className="min-w-0 flex-1"><p className="text-[10px] font-black uppercase tracking-wider text-muted-foreground">Total neste formato</p><p className="font-display text-2xl text-primary">{price(total)}</p></div>
      <Button size="lg" onClick={onAdd} disabled={!available || loading} aria-label="Quero uma pela barra fixa" className="rounded-full border-2 border-foreground font-display shadow-pop-sm">
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Snowflake className="h-4 w-4" />}
        {available ? "Quero uma" : "Esgotou"}
      </Button>
    </div>
  );
}
