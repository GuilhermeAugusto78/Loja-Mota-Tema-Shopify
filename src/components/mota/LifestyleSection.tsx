import { Link } from "@tanstack/react-router";
import { Instagram, MoveUpRight } from "lucide-react";
import type { ShopifyProduct } from "@/lib/shopify";

export function LifestyleSection({ products }: { products: ShopifyProduct[] }) {
  const feed = products.slice(0, 3);

  return (
    <section className="texture-halftone relative overflow-hidden bg-secondary py-16 md:py-20">
      <div className="sun-rays-primary absolute -right-28 -top-28 h-80 w-80 rounded-full opacity-25" />
      <div className="relative mx-auto max-w-7xl px-4">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="inline-block -rotate-2 rounded-full border-2 border-foreground bg-background px-3 py-1 text-xs font-black uppercase tracking-widest shadow-pop-sm">Mota fora da geladeira</span>
            <h2 className="text-outline-soft mt-5 text-4xl text-primary md:text-6xl">Patrocinamos o rolê</h2>
            <p className="mt-3 max-w-xl font-medium text-secondary-foreground/80">Do bowl à pista de street: onde tiver manobra, energia e galera reunida, tem uma Mota gelando.</p>
          </div>
          <div className="flex items-center gap-2 font-display text-2xl text-primary"><Instagram className="h-7 w-7" /> #mota</div>
        </div>

        <div className="mt-9 grid gap-6 md:grid-cols-2">
          <figure className="group rotate-[-1deg] overflow-hidden rounded-3xl border-2 border-foreground bg-background shadow-pop-lg">
            <div className="aspect-[4/3] overflow-hidden"><img src="/assets/patrocinio-bowl.jpg" alt="Skatista voando no bowl patrocinado pela Mota" loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" /></div>
            <figcaption className="flex items-center justify-between border-t-2 border-foreground px-5 py-4 font-bold"><span>Voo alto no bowl com a Mota.</span><span className="text-primary">#motanobowl</span></figcaption>
          </figure>
          <figure className="group rotate-[1deg] overflow-hidden rounded-3xl border-2 border-foreground bg-background shadow-pop-lg">
            <div className="aspect-[4/3] overflow-hidden"><img src="/assets/patrocinio-street.jpg" alt="Manobra de skate no obstáculo Mota na arena street" loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" /></div>
            <figcaption className="flex items-center justify-between border-t-2 border-foreground px-5 py-4 font-bold"><span>Manobra pesada no street.</span><span className="text-primary">#motanostreet</span></figcaption>
          </figure>
        </div>

        <div className="mt-10 rounded-3xl border-2 border-foreground bg-background p-5 shadow-pop md:p-6">
          <div className="flex items-center justify-between gap-3">
            <div><p className="font-display text-xl">@motarefri</p><p className="text-sm text-muted-foreground">Um gole de bom humor no teu feed.</p></div>
            <span className="hidden rounded-full border-2 border-foreground bg-secondary px-3 py-1 text-xs font-black text-secondary-foreground sm:block">FEED DO ROLÊ</span>
          </div>
          <div className="mt-5 grid grid-cols-3 gap-3 md:gap-5">
            {feed.map((product, index) => (
              <Link key={product.node.id} to="/product/$handle" params={{ handle: product.node.handle }} className="group relative overflow-hidden rounded-2xl border-2 border-foreground/60 bg-card" aria-label={`Ver ${product.node.title}`}>
                <img src={product.node.images.edges[0]?.node.url} alt={product.node.title} loading="lazy" className="aspect-square w-full object-cover transition-transform duration-300 group-hover:scale-110" />
                <span className="absolute bottom-2 right-2 grid h-8 w-8 place-items-center rounded-full border-2 border-foreground bg-secondary opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"><MoveUpRight className="h-4 w-4" /></span>
                <span className="absolute left-2 top-2 rounded-full bg-background px-2 py-0.5 text-[10px] font-black">#mota{index + 1}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
