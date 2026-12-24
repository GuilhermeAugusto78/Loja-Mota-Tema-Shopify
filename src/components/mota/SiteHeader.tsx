import { Link, useNavigate } from "@tanstack/react-router";
import { Menu, MessageCircle, Search, Truck, UserRound, X } from "lucide-react";
import { useState } from "react";
import { MotaLogo } from "./MotaLogo";
import { CartDrawer } from "./CartDrawer";
import { sendSunTip, hideSunHover } from "@/lib/sun-events";
import type { CollectionSlug } from "@/lib/collections";

const collections: Array<{ slug: CollectionSlug; label: string }> = [
  { slug: "garrafa-de-vidro", label: "Garrafa de vidro" },
  { slug: "2-litros", label: "2 litros" },
  { slug: "latinhas", label: "Latinhas" },
  { slug: "novidades", label: "Novidades no rolê" },
  { slug: "atacado", label: "Pra abastecer o rolê" },
];

const SHIPPING_PHRASE = "FRETE GRÁTIS acima de R$ 99,90 · Use o cupom GELADINHO";

// Looping carousel: two identical halves so the -50% marquee translation is seamless.
function ShippingMarquee() {
  return (
    <div
      className="overflow-hidden bg-secondary py-2 font-display text-sm text-secondary-foreground"
      onMouseEnter={() => sendSunTip("Usa o cupom GELADINHO no carrinho pra 10% OFF + frete grátis acima de R$ 99,90! ☀️", "celebrate", "hover")}
      onMouseLeave={hideSunHover}
    >
      <p className="sr-only">Frete grátis acima de R$ 99,90. Use o cupom GELADINHO.</p>
      <div aria-hidden="true" className="flex w-max animate-marquee will-change-transform">
        {[0, 1].map((copy) => (
          <div key={copy} className="flex items-center gap-10 pr-10">
            {Array.from({ length: 6 }).map((_, index) => (
              <span key={index} className="flex items-center gap-10 whitespace-nowrap">
                <span>
                  FRETE GRÁTIS acima de R$ 99,90 · Use o cupom <b>GELADINHO</b>
                </span>
                <span>☀️</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function SiteHeader({ signedIn }: { signedIn: boolean }) {
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-background shadow-sm">
      <ShippingMarquee />
      <div className="border-b-4 border-foreground">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-3 gap-y-2.5 px-4 py-3 md:grid md:grid-cols-[auto_1fr_auto] md:gap-x-6">
          <MotaLogo className="md:row-span-2" />
          <div className="order-last flex w-full items-center gap-3 md:order-none md:w-auto">
            <Link to="/rastreio" className="hidden shrink-0 items-center gap-2 rounded-full bg-primary px-4 py-2 font-display text-sm text-primary-foreground sm:flex">
              <Truck className="h-4 w-4" /> A caminho!
            </Link>
            <form
              className="relative min-w-0 flex-1"
              onSubmit={(event) => {
                event.preventDefault();
                setMenuOpen(false);
                navigate({ to: "/", search: { q: q.trim() || undefined }, hash: "favoritos" });
              }}
            >
              <input value={q} onChange={(event) => setQ(event.target.value)} placeholder="Qual sabor você tá procurando?" aria-label="Buscar produtos"
                className="w-full rounded-full border-2 border-foreground bg-muted px-5 py-2 pr-10 text-sm outline-hidden focus:ring-3 focus:ring-ring" />
              <button aria-label="Buscar" className="absolute right-3 top-1/2 -translate-y-1/2"><Search className="h-4 w-4" /></button>
            </form>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <Link to={signedIn ? "/conta" : "/auth"} aria-label={signedIn ? "Minha conta" : "Entrar"} className="hidden h-10 w-10 place-items-center rounded-full border-2 border-foreground bg-background sm:grid"><UserRound className="h-5 w-5" /></Link>
            <a href="#contato" aria-label="Contato" className="hidden sm:block"><MessageCircle className="h-6 w-6" /></a>
            <CartDrawer />
            <button
              type="button"
              className="grid h-10 w-10 place-items-center rounded-full border-2 border-foreground bg-background md:hidden"
              aria-label={menuOpen ? "Fechar categorias" : "Abrir categorias"}
              aria-expanded={menuOpen}
              aria-controls="menu-categorias"
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
          <nav className="col-span-2 col-start-2 hidden gap-6 overflow-x-auto font-display md:flex" aria-label="Categorias">
            <Link to="/" hash="ofertas" className="whitespace-nowrap hover:text-primary">Tá rolando</Link>
            {collections.map((item) => (
              <Link key={item.slug} to="/colecao/$categoria" params={{ categoria: item.slug }} className="whitespace-nowrap hover:text-primary">
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        {menuOpen && (
          <nav id="menu-categorias" className="grid gap-1 border-t-2 border-foreground/15 px-4 py-4 font-display md:hidden" aria-label="Categorias no celular">
            <Link to="/" hash="ofertas" onClick={() => setMenuOpen(false)} className="rounded-xl px-3 py-2 hover:bg-muted">Tá rolando</Link>
            {collections.map((item) => (
              <Link
                key={item.slug}
                to="/colecao/$categoria"
                params={{ categoria: item.slug }}
                onClick={() => setMenuOpen(false)}
                className="rounded-xl px-3 py-2 hover:bg-muted"
              >
                {item.label}
              </Link>
            ))}
            <Link to="/rastreio" onClick={() => setMenuOpen(false)} className="mt-2 flex items-center gap-2 rounded-xl bg-primary px-3 py-2 text-primary-foreground">
              <Truck className="h-4 w-4" /> A caminho! — rastrear pedido
            </Link>
            <Link to={signedIn ? "/conta" : "/auth"} onClick={() => setMenuOpen(false)} className="flex items-center gap-2 rounded-xl px-3 py-2 hover:bg-muted"><UserRound className="h-4 w-4" /> {signedIn ? "Minha conta" : "Entrar no rolê"}</Link>
            <a href="#contato" onClick={() => setMenuOpen(false)} className="flex items-center gap-2 rounded-xl px-3 py-2 hover:bg-muted">
              <MessageCircle className="h-4 w-4" /> Contato
            </a>
          </nav>
        )}
      </div>
    </header>
  );
}
