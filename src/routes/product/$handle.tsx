import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowLeft, BadgePercent, LockKeyhole, Minus, Plus, Snowflake, Star } from "lucide-react";
import { useEffect, useState } from "react";
import { ProductCard } from "@/components/mota/ProductCard";
import { ProductGallery } from "@/components/mota/ProductGallery";
import { ShippingCalculator } from "@/components/mota/ShippingCalculator";
import { ProductDetails } from "@/components/mota/ProductDetails";
import { MobilePurchaseBar } from "@/components/mota/MobilePurchaseBar";
import { getProductJsonLd, serializeJsonLd } from "@/lib/product-schema";
import { toGa4Item, trackEcommerce } from "@/lib/analytics";
import { Button } from "@/components/ui/button";
import { useCartStore } from "@/stores/cartStore";
import { getProductFormat, getPixTotal, getRelatedProducts, getSizeOptions, INSTALLMENT_COUNT } from "@/lib/product-utils";
import { productQuery, productsQuery } from "@/lib/products-query";
import { price } from "@/lib/shopify";
import { sendSunTip, hideSunHover } from "@/lib/sun-events";
import { toast } from "sonner";

export const Route = createFileRoute("/product/$handle")({
  loader: async ({ params, context }) => {
    const [product] = await Promise.all([
      context.queryClient.ensureQueryData(productQuery(params.handle)),
      context.queryClient.ensureQueryData(productsQuery()),
    ]);
    if (!product) throw notFound();
    return product;
  },
  head: ({ loaderData, params }) => {
    const title = loaderData ? `${loaderData.node.title} | Mota` : "Produto indisponível | Mota";
    const description = loaderData?.node.description ?? "Refri geladinho pra deixar o rolê melhor.";
    const image = loaderData?.node.images.edges[0]?.node.url;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "product" },
        { name: "twitter:card", content: "summary_large_image" },
        ...(image ? [{ property: "og:image", content: image }, { name: "twitter:image", content: image }] : []),
      ],
    };
  },
  notFoundComponent: () => (
    <div className="py-32 text-center">
      <h1 className="mb-4 font-display text-4xl">Ih, esse sabor evaporou</h1>
      <Link to="/" className="text-primary font-bold underline">Voltar pros favoritos</Link>
    </div>
  ),
  component: ProductPage,
});

function ProductPage() {
  const p = Route.useLoaderData();
  const { data: catalog = [] } = useSuspenseQuery(productsQuery());
  const addItem = useCartStore((s) => s.addItem);
  const isLoading = useCartStore((s) => s.isLoading);
  const setOpen = useCartStore((s) => s.setOpen);
  const [qty, setQty] = useState(1);
  const variants = p.node.variants.edges.map((edge) => edge.node);
  const [selectedVariantId, setSelectedVariantId] = useState(variants[0]?.id ?? "");
  useEffect(() => {
    setSelectedVariantId(variants[0]?.id ?? "");
  }, [p.node.id]);
  const variant = variants.find((v) => v.id === selectedVariantId) ?? variants[0];
  const unitPrice = variant ? Number(variant.price.amount) : 0;
  const sizeOptions = getSizeOptions(p, catalog);
  const related = getRelatedProducts(p, catalog);

  useEffect(() => {
    if (variant) trackEcommerce("view_item", { currency: variant.price.currencyCode, value: Number(variant.price.amount), items: [toGa4Item(p, variant)] });
  }, [p.node.id, variant?.id]);

  async function handleAdd() {
    if (!variant) return;
    const ok = await addItem({
      product: p,
      variantId: variant.id,
      variantTitle: variant.title,
      price: variant.price,
      quantity: qty,
      selectedOptions: variant.selectedOptions,
    });
    if (ok) {
      toast.success("Foi pra geladeira! 🧊", { description: `${qty}x ${p.node.title}` });
      trackEcommerce("add_to_cart", { currency: variant.price.currencyCode, value: Number(variant.price.amount) * qty, items: [toGa4Item(p, variant, qty)] });
      setOpen(true);
    } else {
      toast.error("Deu ruim ao adicionar. Tenta de novo!");
    }
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(getProductJsonLd(p)) }} />
      <div className="mx-auto max-w-7xl px-4 py-8">
        <Link to="/" className="mb-6 inline-flex items-center gap-1 text-sm font-semibold text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> Voltar pra geladeira
        </Link>
        <div className="grid items-start gap-10 lg:grid-cols-2">
          <ProductGallery key={p.node.id} product={p} />
          <div>
            {p.node.productType && (
              <span className="mb-3 inline-block rounded-full bg-secondary px-3 py-1 text-xs font-bold text-secondary-foreground">
                {p.node.productType}
              </span>
            )}
            <h1 className="mb-3 font-display text-4xl leading-tight md:text-5xl">{p.node.title}</h1>
            <p className="mb-2 flex items-center gap-1.5 text-sm font-bold"><Star className="h-4 w-4 fill-secondary text-foreground" /> 4,9 <span className="font-normal text-muted-foreground">· 127 avaliações de exemplo</span></p>
            <p className="mb-5 leading-relaxed text-muted-foreground">{p.node.description}</p>

            {sizeOptions.length > 1 && (
              <div className="mb-6">
                <p className="mb-2 text-sm font-bold">Escolhe o formato:</p>
                <div className="flex flex-wrap gap-2">
                  {sizeOptions.map((option) => {
                    const active = option.node.id === p.node.id;
                    return (
                      <Link
                        key={option.node.id}
                        to="/product/$handle"
                        params={{ handle: option.node.handle }}
                        aria-current={active ? "page" : undefined}
                        onMouseEnter={() => sendSunTip("Quer comparar? Clica pra ver o preço desse formato 👀", "point", "hover")}
                        onMouseLeave={hideSunHover}
                        className={`rounded-xl border-2 px-4 py-2 text-sm font-bold transition-all ${
                          active
                            ? "border-primary bg-primary text-primary-foreground shadow-pop-sm"
                            : "border-foreground/20 bg-card hover:-translate-y-0.5 hover:border-primary"
                        }`}
                      >
                        {getProductFormat(option)}
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}

            {variants.length > 1 && (
              <div className="mb-6">
                <p className="mb-2 text-sm font-bold">Escolhe o sabor:</p>
                <div className="flex flex-wrap gap-2">
                  {variants.map((option) => {
                    const active = option.id === variant?.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => {
                          setSelectedVariantId(option.id);
                          sendSunTip(`Boa! ${option.title} em caixa fechada sai muito mais em conta 😉`, "celebrate");
                        }}
                        aria-pressed={active}
                        className={`rounded-xl border-2 px-4 py-2 text-sm font-bold transition-all ${
                          active
                            ? "border-primary bg-primary text-primary-foreground shadow-pop-sm"
                            : "border-foreground/20 bg-card hover:-translate-y-0.5 hover:border-primary"
                        }`}
                      >
                        {option.title}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {variant && (
              <div
                className="mb-6 rounded-2xl bg-primary/5 p-4"
                onMouseEnter={() => sendSunTip("No Pix cai na hora com 5% OFF — ou em 3x sem juros! 💸", "point", "hover")}
                onMouseLeave={hideSunHover}
              >
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <p className="font-display text-4xl text-primary">{price(unitPrice)}</p>
                  {variant.compareAtPrice && Number(variant.compareAtPrice.amount) > unitPrice && (
                    <p className="text-muted-foreground line-through">{price(Number(variant.compareAtPrice.amount))}</p>
                  )}
                </div>
                <div className="mt-3 flex items-center gap-2 font-bold">
                  <BadgePercent className="h-5 w-5 text-primary" />
                  <span>{price(getPixTotal(unitPrice))} no Pix <span className="text-primary">(5% off)</span></span>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">
                  ou {INSTALLMENT_COUNT}x de {price(unitPrice / INSTALLMENT_COUNT)} sem juros no cartão
                </p>
                <p className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                  <LockKeyhole className="h-4 w-4" /> Compra segura · ambiente de checkout Shopify
                </p>
              </div>
            )}

            <div className="mb-5 flex items-center gap-4">
              <div className="flex items-center rounded-xl border-2 border-foreground/15">
                <Button variant="ghost" size="icon" aria-label="Diminuir quantidade" onClick={() => setQty((q) => Math.max(1, q - 1))}>
                  <Minus className="h-4 w-4" />
                </Button>
                <span className="w-10 text-center font-display text-xl">{qty}</span>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Aumentar quantidade"
                  onClick={() => {
                    const nextQty = qty + 1;
                    setQty(nextQty);
                    if (nextQty >= 2) {
                      sendSunTip(`Levando ${nextQty} já fica mais perto do frete grátis! 🧊`, "celebrate");
                    }
                  }}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              <Button
                size="lg"
                className="flex-1 rounded-full border-2 border-foreground font-display text-lg shadow-pop-sm"
                disabled={!variant?.availableForSale || isLoading}
                onMouseEnter={() => {
                  if (variant?.availableForSale) {
                    sendSunTip("Bota na geladeira! Compra com Pix ainda tem 5% OFF ⚡", "celebrate", "hover");
                  }
                }}
                onMouseLeave={hideSunHover}
                onClick={handleAdd}
              >
                <Snowflake className="h-5 w-5" />
                {isLoading ? "Gelando..." : variant?.availableForSale ? "Quero uma" : "Acabou o estoque"}
              </Button>
            </div>

            <ShippingCalculator subtotal={unitPrice * qty} />
            <ProductDetails product={p} />
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pb-14 pt-4">
          <div className="mb-6">
            <h2 className="font-display text-3xl">Combina com 🤝</h2>
            <p className="text-muted-foreground">Mais um geladinho e o rolê fica completo.</p>
          </div>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
            {related.map((item) => <ProductCard key={item.node.id} product={item} />)}
          </div>
        </section>
      )}
      <div className="h-20 md:hidden" />
      <MobilePurchaseBar total={unitPrice * qty} available={variant?.availableForSale ?? false} loading={isLoading} onAdd={handleAdd} />
    </>
  );
}
