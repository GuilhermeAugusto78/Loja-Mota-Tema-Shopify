import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { z } from "zod";
import { ChevronLeft, SlidersHorizontal } from "lucide-react";
import { ProductCard } from "@/components/mota/ProductCard";
import {
  belongsToCollection,
  collectionDefinitions,
  filterByFlavor,
  isCollectionSlug,
  sortCollection,
} from "@/lib/collections";
import { productsQuery } from "@/lib/products-query";

const collectionSearchSchema = z.object({
  flavor: z.string().default("").catch(""),
  sort: z.string().default("mais-vendidos").catch("mais-vendidos"),
});

export const Route = createFileRoute("/colecao/$categoria")({
  validateSearch: collectionSearchSchema,
  loader: async ({ context, params }) => {
    if (!isCollectionSlug(params.categoria)) throw notFound();
    await context.queryClient.ensureQueryData(productsQuery());
    return collectionDefinitions[params.categoria];
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.title} | Mota Refrigerantes` },
          { name: "description", content: loaderData.description },
          { property: "og:title", content: `${loaderData.title} | Mota` },
          { property: "og:description", content: loaderData.description },
          { property: "og:type", content: "website" },
          { name: "twitter:card", content: "summary_large_image" },
        ]
      : [{ title: "Coleção | Mota" }, { name: "robots", content: "noindex" }],
  }),
  component: CollectionPage,
  notFoundComponent: () => (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <h1 className="text-4xl">Essa prateleira não existe</h1>
      <Link to="/" className="mt-6 inline-block font-display text-primary underline">Voltar pra loja</Link>
    </div>
  ),
});

const flavors = ["Caju", "Uva", "Laranja", "Limão", "Maracujá", "Guaraná"];

function CollectionPage() {
  const { categoria } = Route.useParams();
  const { flavor, sort } = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });
  const { data: allProducts } = useSuspenseQuery(productsQuery());
  if (!isCollectionSlug(categoria)) return null;

  const collection = collectionDefinitions[categoria];
  const collectionProducts = allProducts.filter((product) => belongsToCollection(product, categoria));
  const products = sortCollection(filterByFlavor(collectionProducts, flavor), sort);

  return (
    <>
      <section className="border-b-4 border-foreground bg-primary text-primary-foreground">
        <div className="mx-auto max-w-7xl px-4 py-12 md:py-16">
          <Link to="/" className="mb-6 inline-flex items-center gap-1 text-sm opacity-90 hover:underline">
            <ChevronLeft className="h-4 w-4" /> Voltar pra loja
          </Link>
          <p className="font-display text-secondary">{collection.eyebrow}</p>
          <h1 className="mt-2 text-5xl md:text-7xl">{collection.title}</h1>
          <p className="mt-4 max-w-2xl text-lg opacity-90">{collection.description}</p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 md:py-14">
        <div className="mb-8 flex flex-col gap-5 rounded-3xl border-2 border-foreground bg-card p-5 shadow-pop-sm md:flex-row md:items-end md:justify-between">
          <div>
            <p className="mb-3 flex items-center gap-2 font-display"><SlidersHorizontal className="h-4 w-4" /> Qual sabor cê quer?</p>
            <div className="flex flex-wrap gap-2">
              {["", ...flavors].map((option) => (
                <Link
                  key={option || "todos"}
                  to="/colecao/$categoria"
                  params={{ categoria }}
                  search={(previous) => ({ ...previous, flavor: option })}
                  className={`rounded-full border-2 px-4 py-1.5 text-sm font-semibold transition ${
                    flavor === option
                      ? "border-foreground bg-secondary text-secondary-foreground shadow-pop-sm"
                      : "border-foreground/20 bg-background hover:border-foreground"
                  }`}
                >
                  {option || "Todos"}
                </Link>
              ))}
            </div>
          </div>
          <label className="flex shrink-0 flex-col gap-2 text-sm font-semibold">
            Ordenar
            <select
              value={sort}
              onChange={(event) => navigate({ search: (previous) => ({ ...previous, sort: event.target.value }) })}
              className="rounded-full border-2 border-foreground bg-background px-4 py-2 outline-hidden focus:ring-3 focus:ring-ring"
            >
              <option value="mais-vendidos">Mais vendidos</option>
              <option value="menor-preco">Menor preço</option>
              <option value="maior-preco">Maior preço</option>
            </select>
          </label>
        </div>

        <p className="mb-5 text-sm text-muted-foreground">
          {products.length} {products.length === 1 ? "produto" : "produtos"}{flavor ? ` de ${flavor}` : ""}
        </p>
        {products.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {products.map((product) => <ProductCard key={product.node.id} product={product} />)}
          </div>
        ) : (
          <div className="rounded-3xl border-4 border-dashed border-foreground p-10 text-center">
            <h2 className="text-2xl">Esse sabor não mora nessa prateleira</h2>
            <p className="mt-2 text-muted-foreground">Tenta outro sabor ou volta a ver a coleção inteira.</p>
            <Link
              to="/colecao/$categoria"
              params={{ categoria }}
              search={{ flavor: "", sort: "mais-vendidos" }}
              className="mt-5 inline-block font-display text-primary underline"
            >
              Limpar filtros
            </Link>
          </div>
        )}
      </section>
      <section className="border-t-2 border-foreground/10 bg-muted/50" aria-labelledby="sobre-colecao">
        <div className="mx-auto max-w-4xl px-4 py-10 text-center">
          <h2 id="sobre-colecao" className="text-2xl">Mota do teu jeito, sempre geladinha</h2>
          <p className="mt-3 leading-relaxed text-muted-foreground">{collection.seoText}</p>
        </div>
      </section>
    </>
  );
}
