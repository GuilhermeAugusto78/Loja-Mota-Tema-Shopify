import { sendSunTip } from "@/lib/sun-events";
import { useState } from "react";
import { Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FREE_SHIPPING_THRESHOLD } from "@/lib/cart-utils";
import { getShippingQuote } from "@/lib/product-utils";
import { price } from "@/lib/shopify";

export function ShippingCalculator({ subtotal }: { subtotal: number }) {
  const [cep, setCep] = useState("");
  const [error, setError] = useState("");
  const [quote, setQuote] = useState<ReturnType<typeof getShippingQuote>>(null);

  function calculate(event: React.FormEvent) {
    event.preventDefault();
    sendSunTip("Deixa eu ver até onde meus raios chegam…");
    const result = getShippingQuote(cep, subtotal);
    setQuote(result);
    setError(result ? "" : "Digite um CEP com 8 números.");
  }

  return (
    <div className="rounded-2xl border-2 border-foreground/15 bg-muted/60 p-4">
      <div className="mb-3 flex items-center gap-2 font-display text-lg">
        <Truck className="h-5 w-5 text-primary" /> Recebe geladinho em casa
      </div>
      <form onSubmit={calculate} className="flex gap-2">
        <Input
          value={cep}
          onChange={(event) => {
            const digits = event.target.value.replace(/\D/g, "").slice(0, 8);
            setCep(digits.replace(/(\d{5})(\d)/, "$1-$2"));
            setError("");
          }}
          placeholder="Digite seu CEP"
          inputMode="numeric"
          aria-label="CEP para calcular entrega"
          className="bg-background"
        />
        <Button type="submit" variant="outline" className="shrink-0">Calcular</Button>
      </form>
      {error && <p role="alert" className="mt-2 text-sm font-semibold text-destructive">{error}</p>}
      {quote && (
        <div className="mt-3 text-sm" aria-live="polite">
          <p className="font-bold text-primary">
            {quote.price === 0 ? "Frete grátis" : `${price(quote.price)} de frete`} · {quote.minDays} a {quote.maxDays} dias úteis
          </p>
          {subtotal < FREE_SHIPPING_THRESHOLD && (
            <p className="mt-1 text-muted-foreground">
              Faltam {price(FREE_SHIPPING_THRESHOLD - subtotal)} neste item pro frete grátis.
            </p>
          )}
        </div>
      )}
      <p className="mt-2 text-xs text-muted-foreground">Prazos e valores estimados para demonstração.</p>
    </div>
  );
}
