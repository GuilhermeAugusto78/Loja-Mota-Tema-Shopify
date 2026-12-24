import { sendSunTip } from "@/lib/sun-events";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { Check, Package, Snowflake, Truck, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { TRACKING_STEPS, lookupOrder } from "@/lib/tracking";

export const Route = createFileRoute("/rastreio")({
  validateSearch: z.object({ codigo: z.string().optional().catch(undefined) }),
  head: () => ({
    meta: [
      { title: "A caminho! — Rastreie seu pedido | Mota" },
      { name: "description", content: "Acompanhe onde está o seu refri Mota. Digite o número do pedido e veja o status da entrega." },
      { property: "og:title", content: "A caminho! — Rastreio Mota" },
      { property: "og:description", content: "Acompanhe a entrega do seu refri Mota." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Rastreio,
});

const icons = [Package, Snowflake, Truck, Home];

function Rastreio() {
  const { codigo } = Route.useSearch();
  const [num, setNum] = useState(codigo ?? "");
  const [result, setResult] = useState<ReturnType<typeof lookupOrder> | undefined>(codigo ? lookupOrder(codigo) : undefined);

  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="text-6xl">A caminho!</h1>
      <p className="mt-3 text-lg text-muted-foreground">Bota o número do pedido aí que o Sol te conta onde tá seu refri.</p>
      <form
        onSubmit={(e) => { e.preventDefault(); const order = lookupOrder(num); setResult(order); if (order) sendSunTip("Seu pedido tá a caminho, mais rápido que o pôr do sol 🚚"); }}
        className="mt-8 flex flex-col gap-3 rounded-3xl border-4 border-foreground bg-card p-6 shadow-pop sm:flex-row sm:items-end"
      >
        <div className="flex-1">
          <Label htmlFor="pedido">Número do pedido</Label>
          <Input id="pedido" value={num} onChange={(e) => setNum(e.target.value)} placeholder="Ex.: 1024" className="mt-2 border-2" />
        </div>
        <Button type="submit" size="lg" className="rounded-full border-2 border-foreground font-display text-lg shadow-pop-sm">Rastrear</Button>
      </form>

      {result === null && <p className="mt-6 text-accent">Hmm, não achei esse pedido. Confere o número (mínimo 4 dígitos)?</p>}
      {result && (
        <div className="mt-10 rounded-3xl border-4 border-foreground bg-secondary p-6 text-secondary-foreground shadow-pop">
          <p className="font-display text-2xl">Pedido {result.order}</p>
          <ol className="mt-6 space-y-4">
            {TRACKING_STEPS.map((s, i) => {
              const Icon = icons[i] ?? Package;
              const done = i <= result.step;
              return (
                <li key={s} className="flex items-center gap-4">
                  <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-foreground ${done ? "bg-primary text-primary-foreground" : "bg-background"}`}>
                    {done && i < result.step ? <Check className="h-5 w-5" /> : <Icon className="h-5 w-5" />}
                  </span>
                  <span className={`font-display text-lg ${done ? "" : "opacity-50"}`}>{s}</span>
                </li>
              );
            })}
          </ol>
          <p className="mt-6 text-xs opacity-70">Rastreio de demonstração (projeto de portfólio).</p>
        </div>
      )}
    </div>
  );
}
