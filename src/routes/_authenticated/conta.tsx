import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, LogOut, PackagePlus, Pencil, Truck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { accountQuery } from "@/lib/account-query";
import { createDemoOrder, updateCustomerName } from "@/lib/account.functions";
import { price } from "@/lib/shopify";
import { useCartStore } from "@/stores/cartStore";
import { supabase } from "@/integrations/supabase/client";
import { toGa4Item, trackEcommerce } from "@/lib/analytics";

export const Route = createFileRoute("/_authenticated/conta")({
  loader: ({ context }) => context.queryClient.ensureQueryData(accountQuery()),
  head: () => ({ meta: [
    { title: "Minha conta | Mota" },
    { name: "description", content: "Gerencie seu nome e acompanhe seus pedidos demonstrativos Mota." },
    { name: "robots", content: "noindex,nofollow" },
    { property: "og:title", content: "Minha conta | Mota" },
    { property: "og:description", content: "A área do cliente Mota." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: AccountPage,
});

function AccountPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data } = useSuspenseQuery(accountQuery());
  const cartItems = useCartStore((state) => state.items);
  const clearCart = useCartStore((state) => state.clearCart);
  const saveName = useServerFn(updateCustomerName);
  const createOrder = useServerFn(createDemoOrder);
  const [fullName, setFullName] = useState(data.fullName);
  const [savingName, setSavingName] = useState(false);
  const [creatingOrder, setCreatingOrder] = useState(false);
  const cartTotal = cartItems.reduce((sum, item) => sum + Number(item.price.amount) * item.quantity, 0);

  async function submitName(event: FormEvent) {
    event.preventDefault();
    setSavingName(true);
    try {
      await saveName({ data: { fullName } });
      await queryClient.invalidateQueries({ queryKey: ["customer-account"] });
      toast.success("Nome atualizado, sem frescura!");
    } catch (error) { toast.error(error instanceof Error ? error.message : "Não rolou salvar"); }
    finally { setSavingName(false); }
  }

  async function submitDemoOrder() {
    setCreatingOrder(true);
    try {
      const result = await createOrder({ data: { items: cartItems.map((item) => ({ productId: item.product.node.id, title: item.product.node.title, quantity: item.quantity, price: Number(item.price.amount) })) } });
      trackEcommerce("purchase", { transaction_id: result.order.orderCode, currency: "BRL", value: cartTotal, demo: true, items: cartItems.map((item) => toGa4Item(item.product, { id: item.variantId, price: item.price }, item.quantity)) });
      clearCart();
      await queryClient.invalidateQueries({ queryKey: ["customer-account"] });
      toast.success(`Pedido demo ${result.order.orderCode} criado!`);
    } catch (error) { toast.error(error instanceof Error ? error.message : "Não rolou criar o pedido"); }
    finally { setCreatingOrder(false); }
  }

  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    await navigate({ to: "/auth", replace: true, search: {} });
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 md:py-14">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div><p className="font-display text-primary">A tua geladeira particular</p><h1 className="mt-1 text-4xl md:text-5xl">Oi, {data.fullName}! 👋</h1><p className="mt-2 text-muted-foreground">Por aqui tu cuida do perfil e acompanha os pedidos do rolê.</p></div>
        <Button variant="outline" onClick={signOut} className="rounded-full border-2 border-foreground"><LogOut className="h-4 w-4" /> Sair da conta</Button>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_2fr]">
        <div className="space-y-6">
          <section className="rounded-3xl border-2 border-foreground bg-card p-5 shadow-pop-sm" aria-labelledby="profile-title">
            <h2 id="profile-title" className="flex items-center gap-2 text-2xl"><Pencil className="h-5 w-5 text-primary" /> Teu perfil</h2>
            <form onSubmit={submitName} className="mt-4 space-y-3"><Label htmlFor="account-name">Nome ou apelido</Label><Input id="account-name" minLength={2} maxLength={80} value={fullName} onChange={(event) => setFullName(event.target.value)} className="border-2" /><Button type="submit" disabled={savingName || fullName.trim() === data.fullName} className="rounded-full">{savingName ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Salvar nome</Button></form>
          </section>
          <section className="rounded-3xl border-2 border-foreground bg-secondary p-5 text-secondary-foreground shadow-pop-sm" aria-labelledby="demo-order-title">
            <h2 id="demo-order-title" className="text-2xl">Simula o rolê completo</h2>
            <p className="mt-2 text-sm">Cria um pedido demonstrativo com os {cartItems.length} itens da geladeira, total de <strong>{price(cartTotal)}</strong>. Não há cobrança nem entrega real.</p>
            <Button onClick={submitDemoOrder} disabled={creatingOrder || cartItems.length === 0} className="mt-4 w-full rounded-full border-2 border-foreground shadow-pop-sm">{creatingOrder ? <Loader2 className="h-4 w-4 animate-spin" /> : <PackagePlus className="h-4 w-4" />} Criar pedido demo</Button>
            {cartItems.length === 0 && <Link to="/" hash="favoritos" className="mt-3 block text-center text-sm font-bold underline">Escolher refris primeiro</Link>}
          </section>
        </div>

        <section aria-labelledby="orders-title">
          <h2 id="orders-title" className="text-3xl">Meus pedidos demo</h2>
          {data.orders.length === 0 ? <div className="mt-5 rounded-3xl border-4 border-dashed border-foreground/30 p-10 text-center"><p className="font-display text-xl">Nenhum pedido por aqui ainda</p><p className="mt-2 text-sm text-muted-foreground">Enche a geladeira e usa o simulador pra testar o acompanhamento.</p></div> : (
            <div className="mt-5 space-y-4">{data.orders.map((order) => (
              <article key={order.id} className="rounded-3xl border-2 border-foreground bg-card p-5 shadow-pop-sm">
                <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="font-display text-xl">Pedido #{order.orderCode}</p><p className="text-xs text-muted-foreground">{new Date(order.createdAt).toLocaleDateString("pt-BR")} · demonstrativo</p></div><div className="text-right"><p className="font-display text-xl text-primary">{price(order.total)}</p><p className="text-xs font-bold uppercase">{order.status}</p></div></div>
                <ul className="mt-4 space-y-1 text-sm text-muted-foreground">{order.items.map((item) => <li key={item.productId}>{item.quantity}× {item.title}</li>)}</ul>
                <Link to="/rastreio" search={{ codigo: order.orderCode }} className="mt-4 inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 font-display text-sm text-primary-foreground"><Truck className="h-4 w-4" /> Acompanhar pedido</Link>
              </article>
            ))}</div>
          )}
        </section>
      </div>
    </div>
  );
}
