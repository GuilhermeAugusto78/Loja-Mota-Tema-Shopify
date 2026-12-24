import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Loader2, Minus, Plus, Refrigerator, Tag, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { FREE_SHIPPING_THRESHOLD, getFreeShippingProgress, getGeladinhoDiscount } from "@/lib/cart-utils";
import { belongsToCollection } from "@/lib/collections";
import { productsQuery } from "@/lib/products-query";
import { formatPrice } from "@/lib/shopify";
import { sendSunTip, hideSunHover } from "@/lib/sun-events";
import { toGa4Item, trackEcommerce } from "@/lib/analytics";
import { useCartStore } from "@/stores/cartStore";

export function CartDrawer() {
  const {
    items,
    discountCode,
    isLoading,
    isSyncing,
    updateQuantity,
    removeItem,
    addItem,
    applyDiscountCode,
    getCheckoutUrl,
    syncCart,
    isOpen,
    setOpen,
  } = useCartStore();
  const [coupon, setCoupon] = useState("");
  const [couponError, setCouponError] = useState("");
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + parseFloat(item.price.amount) * item.quantity, 0);
  const currency = items[0]?.price.currencyCode ?? "BRL";
  const shipping = getFreeShippingProgress(subtotal);
  const discount = getGeladinhoDiscount(subtotal, discountCode === "GELADINHO");
  const total = subtotal - discount;
  const { data: catalog = [] } = useQuery(productsQuery());
  const suggestions = catalog
    .filter((product) =>
      belongsToCollection(product, "latinhas") &&
      !items.some((item) => item.product.node.id === product.node.id) &&
      product.node.variants.edges[0]?.node.availableForSale,
    )
    .slice(0, 3);

  useEffect(() => {
    if (isOpen) {
      syncCart();
      trackEcommerce("view_cart", { currency, value: subtotal, items: items.map((item) => toGa4Item(item.product, { id: item.variantId, price: item.price }, item.quantity)) });
    }
  }, [isOpen, syncCart]);

  const handleCheckout = () => {
    const url = getCheckoutUrl();
    if (url) {
      trackEcommerce("begin_checkout", { currency, value: total, items: items.map((item) => toGa4Item(item.product, { id: item.variantId, price: item.price }, item.quantity)) });
      sendSunTip("Agora é só pagar e esperar o geladinho chegar!");
      window.location.assign(url);
    }
  };

  const handleCoupon = async (event: React.FormEvent) => {
    event.preventDefault();
    setCouponError("");
    const applied = await applyDiscountCode(coupon);
    if (applied) {
      setCoupon("");
      sendSunTip("Cupom aceito! Ficou mais geladinho no bolso também.");
      toast.success("GELADINHO aplicado: 10% de desconto! 🧊");
    } else {
      sendSunTip("Hmm, esse cupom tá nublado… confere aí?");
      setCouponError("Esse cupom não rolou. Confere o código e tenta de novo.");
    }
  };

  return (
    <Sheet open={isOpen} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button className="relative rounded-full border-2 border-foreground bg-secondary text-secondary-foreground shadow-pop-sm hover:bg-secondary/80" aria-label="Abrir Minha geladeira">
          <Refrigerator className="h-5 w-5" />
          <span className="hidden font-display sm:inline">Minha geladeira</span>
          {totalItems > 0 && (
            <span className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full border-2 border-foreground bg-accent text-xs font-bold text-accent-foreground">
              {totalItems}
            </span>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent className="flex h-full w-full flex-col border-l-4 border-foreground sm:max-w-lg">
        <SheetHeader className="shrink-0">
          <SheetTitle className="font-display text-3xl">Minha geladeira</SheetTitle>
          <SheetDescription>
            {totalItems === 0 ? "Tá vazia... bora encher?" : `${totalItems} ${totalItems === 1 ? "item gelando" : "itens gelando"}`}
          </SheetDescription>
          <div id="cart-mascot-slot" className="min-h-20 pt-2" />
        </SheetHeader>

        {items.length > 0 && (
          <div className="shrink-0 px-4 pt-2">
            <p className="mb-2 text-sm font-semibold">
              {shipping.unlocked
                ? "Frete grátis desbloqueado! 🧊"
                : <>Faltam <span className="text-primary">{formatPrice({ amount: String(shipping.remaining), currencyCode: currency })}</span> pro frete grátis</>}
            </p>
            <div
              className="h-3 overflow-hidden rounded-full border-2 border-foreground bg-muted"
              role="progressbar"
              aria-label="Progresso para o frete grátis"
              aria-valuemin={0}
              aria-valuemax={FREE_SHIPPING_THRESHOLD}
              aria-valuenow={Math.min(subtotal, FREE_SHIPPING_THRESHOLD)}
            >
              <div className="h-full rounded-full bg-secondary transition-[width] duration-500" style={{ width: `${shipping.percent}%` }} />
            </div>
          </div>
        )}

        <div className="flex min-h-0 flex-1 flex-col pt-4">
          {items.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center text-center text-muted-foreground">
              <Refrigerator className="mb-4 h-14 w-14" />
              <p>Nada aqui ainda. O Sol tá esperando você escolher um sabor!</p>
            </div>
          ) : (
            <>
              <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4">
                {items.map((item) => {
                  const img = item.product.node.images.edges[0]?.node;
                  return (
                    <div key={item.variantId} className="flex gap-3 rounded-2xl border-2 border-foreground bg-card p-2">
                      <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-muted">
                        {img && <img src={img.url} alt={item.product.node.title} className="h-full w-full object-cover" />}
                      </div>
                      <div className="min-w-0 flex-1">
                        <h4 className="truncate text-sm font-semibold">{item.product.node.title}</h4>
                        <p className="font-display font-bold">{formatPrice(item.price)}</p>
                      </div>
                      <div className="flex shrink-0 flex-col items-end gap-2">
                        <Button variant="ghost" size="icon" className="h-7 w-7" disabled={isLoading || isSyncing} onClick={() => removeItem(item.variantId)} aria-label="Remover">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                        <div className="flex items-center gap-1">
                          <Button variant="outline" size="icon" className="h-7 w-7" disabled={isLoading || isSyncing} onClick={() => updateQuantity(item.variantId, item.quantity - 1)} aria-label="Diminuir">
                            <Minus className="h-3 w-3" />
                          </Button>
                          <span className="w-6 text-center text-sm">{item.quantity}</span>
                          <Button variant="outline" size="icon" className="h-7 w-7" disabled={isLoading || isSyncing} onClick={() => updateQuantity(item.variantId, item.quantity + 1)} aria-label="Aumentar">
                            <Plus className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  );
                })}
                {suggestions.length > 0 && (
                  <section className="rounded-2xl border-2 border-dashed border-foreground/30 bg-secondary/20 p-3" aria-labelledby="cart-suggestions">
                    <h3 id="cart-suggestions" className="mb-2 font-display text-lg">Bora completar a geladeira?</h3>
                    <div className="space-y-2">
                      {suggestions.map((product) => {
                        const variant = product.node.variants.edges[0]?.node;
                        const image = product.node.images.edges[0]?.node;
                        if (!variant) return null;
                        return (
                          <div
                            key={product.node.id}
                            className="flex items-center gap-2 rounded-xl bg-card p-2"
                            onMouseEnter={() => sendSunTip("Essa latinha completa a geladeira e te aproxima do frete grátis! 🧊", "point", "hover")}
                            onMouseLeave={hideSunHover}
                          >
                            {image && <img src={image.url} alt="" className="h-10 w-10 rounded-lg object-cover" />}
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-xs font-semibold">{product.node.title}</p>
                              <p className="text-xs font-bold text-primary">{formatPrice(variant.price)}</p>
                            </div>
                            <Button
                              type="button"
                              size="icon"
                              variant="outline"
                              className="h-8 w-8 shrink-0 rounded-full border-2 border-foreground"
                              aria-label={`Adicionar ${product.node.title}`}
                              disabled={isLoading}
                              onClick={async () => {
                                const ok = await addItem({
                                  product,
                                  variantId: variant.id,
                                  variantTitle: variant.title,
                                  price: variant.price,
                                  quantity: 1,
                                  selectedOptions: variant.selectedOptions,
                                });
                                if (ok) {
                                  toast.success("Mais uma gelando! 🧊", { description: product.node.title });
                                  trackEcommerce("add_to_cart", { currency: variant.price.currencyCode, value: Number(variant.price.amount), items: [toGa4Item(product, variant)] });
                                }
                                else toast.error("Não rolou adicionar. Tenta de novo?");
                              }}
                            >
                              <Plus className="h-4 w-4" />
                            </Button>
                          </div>
                        );
                      })}
                    </div>
                  </section>
                )}
              </div>
              <div className="shrink-0 space-y-3 border-t-2 border-foreground p-4">
                <form onSubmit={handleCoupon} className="space-y-2">
                  <label htmlFor="coupon" className="flex items-center gap-2 text-sm font-semibold"><Tag className="h-4 w-4" /> Tem cupom? Bota aqui</label>
                  <div className="flex gap-2">
                    <input
                      id="coupon"
                      value={coupon}
                      onChange={(event) => { setCoupon(event.target.value.toUpperCase()); setCouponError(""); }}
                      placeholder="GELADINHO"
                      className="min-w-0 flex-1 rounded-full border-2 border-foreground bg-background px-4 py-2 text-sm uppercase outline-hidden focus:ring-3 focus:ring-ring"
                    />
                    <Button type="submit" variant="outline" disabled={isSyncing || !coupon.trim()} className="rounded-full border-2 border-foreground">
                      {isSyncing ? <Loader2 className="h-4 w-4 animate-spin" /> : "Aplicar"}
                    </Button>
                  </div>
                  {couponError && <p className="text-xs text-destructive" role="alert">{couponError}</p>}
                </form>

                <div className="space-y-1 text-sm">
                  <div className="flex justify-between"><span>Subtotal</span><span>{formatPrice({ amount: String(subtotal), currencyCode: currency })}</span></div>
                  {discountCode === "GELADINHO" && (
                    <div className="flex justify-between font-semibold text-primary"><span>Cupom GELADINHO (10%)</span><span>-{formatPrice({ amount: String(discount), currencyCode: currency })}</span></div>
                  )}
                  <p className="text-xs text-muted-foreground">Frete calculado no checkout.</p>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-display text-lg">Total</span>
                  <span className="font-display text-2xl font-bold">{formatPrice({ amount: String(total), currencyCode: currency })}</span>
                </div>
                <Button
                  onClick={handleCheckout}
                  onMouseEnter={() => {
                    sendSunTip(
                      discountCode === "GELADINHO"
                        ? "Tudo certo! Clica aí e garante teu refri geladinho 🚀"
                        : "Psst! Já testou o cupom GELADINHO ali em cima pra 10% OFF? 😉",
                      "celebrate",
                      "hover",
                    );
                  }}
                  onMouseLeave={hideSunHover}
                  size="lg"
                  className="w-full rounded-full border-2 border-foreground font-display text-lg shadow-pop-sm"
                  disabled={isLoading || isSyncing}
                >
                  {isLoading || isSyncing ? <Loader2 className="h-4 w-4 animate-spin" /> : (<><ArrowRight className="h-4 w-4" />Fechar pedido</>)}
                </Button>
              </div>
            </>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
