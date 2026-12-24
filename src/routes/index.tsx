import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { z } from "zod";
import { BadgePercent, Snowflake, Truck, Zap } from "lucide-react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { TextLoop } from "@/components/mota/TextLoop";
import { ProductCard } from "@/components/mota/ProductCard";
import { LifestyleSection } from "@/components/mota/LifestyleSection";
import { productsQuery } from "@/lib/products-query";
import type { ShopifyProduct } from "@/lib/shopify";
import { sendSunTip, hideSunHover } from "@/lib/sun-events";
import hero from "@/assets/mota-bottle-cutout.webp.asset.json";
import skateSun from "@/assets/sol-skate.webp.asset.json";
import skateWall from "@/assets/mota-skate-wall-clean.webp.asset.json";
import skateDeck from "@/assets/mota-skate-deck.webp.asset.json";
import sol from "@/assets/sol_de_caju.png.asset.json";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Mota Refrigerantes — Refri de caju, uva e laranja" },
      { name: "description", content: "Refri artesanal Mota: caju, uva e laranja em garrafa de vidro, 2 litros e latinha. Compre online e receba geladinho." },
      { property: "og:title", content: "Mota — Um gole de bom humor" },
      { property: "og:description", content: "Refri de caju, uva e laranja pra quem curte sair do convencional." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  validateSearch: z.object({ q: z.string().optional() }),
  loader: ({ context }) => context.queryClient.ensureQueryData(productsQuery()),
  component: Index,
});

const hasTag = (p: ShopifyProduct, t: string) => p.node.tags.includes(t);

function Grid({ products }: { products: ShopifyProduct[] }) {
  if (products.length === 0)
    return <p className="rounded-3xl border-4 border-dashed border-foreground p-10 text-center text-muted-foreground">Nenhum produto encontrado</p>;
  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
      {products.map((p) => <ProductCard key={p.node.id} product={p} />)}
    </div>
  );
}

function Countdown() {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => { setNow(Date.now()); const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  const end = new Date(now ?? 0); end.setHours(23, 59, 59, 999);
  const left = now ? Math.max(0, end.getTime() - now) : 0;
  const parts = [[Math.floor(left / 3.6e6), "HORAS"], [Math.floor(left / 6e4) % 60, "MIN"], [Math.floor(left / 1e3) % 60, "SEG"]] as const;
  return (
    <div
      className="flex items-center gap-2"
      onMouseEnter={() => sendSunTip("Essas ofertas acabam à meia-noite! Aproveita antes que evapore ⚡", "celebrate", "hover")}
      onMouseLeave={hideSunHover}
    >
      <span className="mr-2 hidden font-display text-lg sm:inline">Acaba em:</span>
      {parts.map(([v, l]) => (
        <div key={l} className="w-16 rounded-xl bg-primary py-2 text-center font-display leading-tight text-primary-foreground">
          <div className="text-xl">{String(v).padStart(2, "0")}</div><div className="text-[10px]">{l}</div>
        </div>
      ))}
    </div>
  );
}

function SectionTitle({ title, sub, right }: { title: string; sub?: string; right?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div><h2 className="text-3xl md:text-4xl">{title}</h2>{sub && <p className="mt-1 text-muted-foreground">{sub}</p>}</div>
      {right}
    </div>
  );
}

function Index() {
  const bannerRef = useRef<HTMLElement>(null);
  const bottleRef = useRef<HTMLImageElement>(null);
  const skaterRef = useRef<HTMLImageElement>(null);
  const deckRef = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const banner = bannerRef.current;
    const bottle = bottleRef.current;
    const skater = skaterRef.current;
    const deck = deckRef.current;
    if (!banner || !bottle || !skater || !deck) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let current = 0;
    let target = 0;
    const tick = () => {
      current += (target - current) * .16;
      if (Math.abs(target - current) < .001) current = target;
      const distance = window.innerWidth < 768 ? 50 : 90;
      const transform = `translate3d(0, ${current * distance}px, 0) rotate(${-current * 10}deg)`;
      [bottle, skater, deck].forEach((layer) => { layer.style.transform = transform; });
      frame = current !== target ? window.requestAnimationFrame(tick) : 0;
    };
    const update = () => {
      const top = banner.getBoundingClientRect().top + window.scrollY;
      target = reducedMotion.matches ? 0 : Math.min(1, Math.max(0, window.scrollY / Math.max(1, top + banner.offsetHeight)));
      if (!frame) frame = window.requestAnimationFrame(tick);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    reducedMotion.addEventListener("change", update);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      reducedMotion.removeEventListener("change", update);
    };
  }, []);
  const { data: all } = useSuspenseQuery(productsQuery());
  const { q } = Route.useSearch();
  const term = q?.toLowerCase();
  const products = term ? all.filter((p) => (p.node.title + " " + p.node.description).toLowerCase().includes(term)) : all;
  const favoritos = products.filter((p) => hasTag(p, "favoritos"));
  const novidades = products.filter((p) => hasTag(p, "novidade"));
  const promo = products.filter((p) => hasTag(p, "promo"));
  const atacado = products.filter((p) => hasTag(p, "atacado"));

  return (
    <>
      <section ref={bannerRef} className="mota-hero relative isolate overflow-hidden bg-primary text-primary-foreground" aria-label="O refri do rolê">
        <img src={skateWall.url} alt="" width={2160} height={720} className="mota-hero-wall pointer-events-none absolute inset-0 h-full w-full object-cover" />
        <div className="mota-hero-deck pointer-events-none" data-testid="banner-deck">
          <img ref={deckRef} src={skateDeck.url} alt="" width={310} height={330} className="mota-hero-deck-image h-full w-full object-contain object-left-top" />
        </div>
        <div className="mota-hero-layout relative mx-auto max-w-[1600px]">
          <div className="mota-hero-copy relative z-10">
            <span className="inline-flex -rotate-2 items-center gap-2 rounded-full bg-secondary px-5 py-2 font-display text-sm text-secondary-foreground">☀️ O refri do rolê</span>
            <h1 className="mota-hero-title mt-5 font-display font-bold">Caju no copo.<span className="mota-hero-title-yellow block text-secondary">Tédio no chão.</span></h1>
            <p className="mt-6 max-w-xs text-lg font-bold leading-snug">Refri gelado pra quem<br />não nasceu pra andar na linha.</p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                to="/colecao/$categoria"
                params={{ categoria: "garrafa-de-vidro" }}
                onMouseEnter={() => sendSunTip("Garrafa de vidro gela mais rápido! Boa pedida ☀️", "celebrate", "hover")}
                onMouseLeave={hideSunHover}
                className="rounded-full border-2 border-foreground bg-secondary px-6 py-3 font-display text-base text-secondary-foreground shadow-pop transition-transform hover:-translate-y-1"
              >
                Quero experimentar →
              </Link>
              <Link
                to="/"
                hash="favoritos"
                onMouseEnter={() => sendSunTip("Caju, Uva, Laranja, Limão, Maracujá ou Guaraná — qual vai hoje? 😎", "point", "hover")}
                onMouseLeave={hideSunHover}
                className="rounded-full border-2 border-primary-foreground/80 px-5 py-3 font-display text-base transition-colors hover:bg-primary-foreground/10"
              >
                Conhecer os sabores
              </Link>
            </div>
          </div>
          <div className="mota-hero-bottle-wrap pointer-events-none" data-testid="banner-bottle">
            <svg className="mota-hero-splash absolute text-primary-foreground" viewBox="0 0 100 100" fill="currentColor" aria-hidden="true"><path d="M14 62 48 68 13 78 5 70ZM25 20 57 54 49 60 12 33ZM64 5 76 46 65 50 53 10Z" /></svg>
            <img ref={bottleRef} src={hero.url} alt="Garrafa de vidro Mota Caju com rótulo vermelho" width={460} height={1512} fetchPriority="high" className="mota-hero-bottle h-full w-full object-contain" />
          </div>
          <div className="mota-hero-skater pointer-events-none" data-testid="banner-skater">
            <img ref={skaterRef} src={skateSun.url} alt="Sol de Caju de boné azul fazendo uma manobra de skate" width={967} height={953} className="mota-hero-skater-image h-full w-full object-contain" />
          </div>
        </div>
      </section>

      {/* Benefits */}
      <div className="border-b-2 border-foreground/10 bg-card">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-4 px-4 py-5 sm:grid-cols-3">
          {[[Truck, "Frete grátis", "acima de R$ 99,90"], [Snowflake, "Chega geladinho", "embalagem térmica"], [BadgePercent, "Caixa fechada", "preço de atacado"]].map(([Icon, t, d]) => {
            const I = Icon as typeof Truck;
            return <div key={t as string} className="flex items-center gap-3"><I className="h-8 w-8 shrink-0 text-primary" /><div><p className="font-display">{t as string}</p><p className="text-sm text-muted-foreground">{d as string}</p></div></div>;
          })}
        </div>
      </div>

      {!term && promo.length > 0 && (
        <section id="ofertas" className="mx-auto max-w-7xl scroll-mt-40 px-4 pt-16">
          <SectionTitle title="⚡ Tá rolando" sub="Ofertas do dia com preço camarada só até meia-noite." right={<Countdown />} />
          <Grid products={promo} />
        </section>
      )}

      {/* Categories */}
      {!term && (
        <section className="mx-auto max-w-7xl px-4 pt-16">
          <SectionTitle title="Escolhe o seu jeito de gelar" />
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {([
              ["Garrafa de vidro", "290ml", "bg-accent text-accent-foreground", "garrafa-de-vidro", "Clássica de 290ml: gela rapidinho na geladeira! 🧊"],
              ["2 litros", "pra dividir", "bg-primary text-primary-foreground", "2-litros", "2L rende pra galera toda e sai mais em conta por gole! ☀️"],
              ["Latinhas", "350ml", "bg-secondary text-secondary-foreground", "latinhas", "350ml prática pro rolê! Tem kit com desconto 😉"],
              ["Atacado", "caixa fechada", "bg-foreground text-background", "atacado", "Caixa fechada com preço de atacado — economia máxima! 🔥"],
            ] as const).map(([title, description, colors, slug, tip]) => (
              <Link
                key={slug}
                to="/colecao/$categoria"
                params={{ categoria: slug }}
                onMouseEnter={() => sendSunTip(tip, "point", "hover")}
                onMouseLeave={hideSunHover}
                className={`rounded-2xl p-6 transition hover:-translate-y-1 ${colors}`}
              >
                <p className="font-display text-2xl">{title}</p><p className="text-sm opacity-80">{description}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section id="favoritos" className="mx-auto max-w-7xl scroll-mt-40 px-4 py-16">
        <SectionTitle title={term ? `Resultados para "${q}"` : "Os favoritos"} sub={term ? `${products.length} produto(s)` : "Os mais pedidos da galera."}
          right={term ? <Link to="/" search={{}} className="font-display text-primary underline">Limpar busca</Link> : undefined} />
        <Grid products={term ? products : favoritos.length ? favoritos : products} />
      </section>

      {!term && novidades.length > 0 && (
        <>
        <TextLoop />
        <section id="novidades" className="scroll-mt-40 bg-muted py-16">
          <div className="mx-auto max-w-7xl px-4">
            <SectionTitle title="Novidades no rolê" sub="Acabou de sair da fábrica (e já tá gelando)." />
            <Grid products={novidades} />
          </div>
        </section>
        </>
      )}

      {!term && (
        <section id="atacado" className="mx-auto max-w-7xl scroll-mt-40 px-4 py-16">
          <div className="mb-8 rounded-3xl bg-secondary p-8 text-secondary-foreground md:p-10">
            <h2 className="text-3xl md:text-4xl">Pra abastecer o rolê</h2>
            <p className="mt-2 max-w-xl">Bar, evento, campeonato de skate ou time de basquete? Caixa fechada sai mais em conta.</p>
          </div>
          <Grid products={atacado} />
        </section>
      )}

      {!term && <LifestyleSection products={products} />}

      <section className="mx-auto grid max-w-7xl items-center gap-10 border-t-2 border-foreground/10 px-4 py-20 md:grid-cols-[auto_1fr]">
        <img src={sol.url} alt="Sol de Caju" loading="lazy" className="animate-sun-bob mx-auto h-48 w-48 object-contain" />
        <div>
          <h2 className="text-4xl">Dois amigos, um sol e muito caju.</h2>
          <p className="mt-4 max-w-2xl text-lg text-muted-foreground">A Mota é um projeto fictício de e-commerce e identidade visual criado por Guilherme.Augusto78 para portfólio. A ideia mistura cultura urbana, skate e o bom humor brasileiro em uma marca artesanal de refrigerantes pensada para entregar uma experiência de loja leve, interativa e fora do convencional.</p>
        </div>
      </section>
    </>
  );
}
