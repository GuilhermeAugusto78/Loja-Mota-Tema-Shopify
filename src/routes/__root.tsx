import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { Toaster } from "@/components/ui/sonner";
import { useCartSync } from "@/hooks/useCartSync";
import { SiteHeader } from "@/components/mota/SiteHeader";
import { SiteFooter } from "@/components/mota/SiteFooter";
import { SunMascot } from "@/components/mota/SunMascot";
import sol from "@/assets/sol_de_caju.png.asset.json";
import { installGoogleAnalytics } from "@/lib/analytics";
import { supabase } from "@/integrations/supabase/client";
import { isSupabaseConfigured } from "@/integrations/supabase/config";

function NotFoundComponent() {
  return (
    <div className="texture-halftone flex min-h-[calc(100vh-8.5rem)] items-center justify-center bg-secondary px-4 py-16">
      <div className="max-w-lg text-center">
        <img src={sol.url} alt="Sol de Caju" className="animate-sun-bob mx-auto h-40 w-40 object-contain" />
        <p className="mt-3 font-display text-sm uppercase tracking-widest text-primary">Erro 404</p>
        <h1 className="mt-2 text-4xl md:text-5xl">Esse sabor evaporou ☀️</h1>
        <p className="mt-4 text-secondary-foreground/75">O Sol procurou por toda parte, mas essa página não tá na geladeira. Bora voltar pro rolê?</p>
        <Link to="/" className="mt-7 inline-flex items-center justify-center rounded-full border-2 border-foreground bg-primary px-6 py-3 font-display text-lg text-primary-foreground shadow-pop transition-transform hover:-translate-y-1">
          Voltar pra geladeira
        </Link>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();

  return (
    <div className="texture-halftone flex min-h-screen items-center justify-center bg-secondary px-4 py-16">
      <div className="max-w-lg text-center">
        <img src={sol.url} alt="Sol de Caju" className="mx-auto h-36 w-36 rotate-12 object-contain" />
        <h1 className="mt-4 text-4xl md:text-5xl">Deu ruim no rolê</h1>
        <p className="mt-4 text-secondary-foreground/75">Até o Sol tropeçou dessa vez. Tenta mais uma vez ou volta pra geladeira.</p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <button onClick={() => { router.invalidate(); reset(); }} className="rounded-full border-2 border-foreground bg-primary px-6 py-3 font-display text-primary-foreground shadow-pop-sm transition-transform hover:-translate-y-0.5">
            Tenta de novo
          </button>
          <Link to="/" className="rounded-full border-2 border-foreground bg-background px-6 py-3 font-display text-foreground shadow-pop-sm transition-transform hover:-translate-y-0.5">
            Voltar pra geladeira
          </Link>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    // Replace these placeholders with the app's name and description when first building the app.
    // Each content route, / included, must still set its own head(). Never add og:image or
    // twitter:image here: every page without its own would inherit the root's preview image.
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Mota Refrigerantes — Um gole de bom humor" },
      { name: "description", content: "Refri artesanal de caju, uva e laranja em garrafa de vidro, 2 litros e lata. Peça online." },
      { name: "author", content: "Mota" },
      { property: "og:title", content: "Mota Refrigerantes" },
      { property: "og:description", content: "Refri de caju, uva e laranja. Um gole de bom humor." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:site", content: "@motarefri" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", href: "/favicon.png", type: "image/png" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&family=Fredoka:wght@600;700&display=swap" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const router = useRouter();
  const [signedIn, setSignedIn] = useState(false);
  useCartSync();
  useEffect(() => { installGoogleAnalytics(); }, []);
  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    let active = true;
    supabase.auth.getUser().then(({ data }) => { if (active) setSignedIn(Boolean(data.user)); });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      if (active) setSignedIn(Boolean(session?.user));
      router.invalidate();
      if (event !== "SIGNED_OUT") queryClient.invalidateQueries();
    });
    return () => { active = false; subscription.unsubscribe(); };
  }, [queryClient, router]);

  return (
    <QueryClientProvider client={queryClient}>
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <SiteHeader signedIn={signedIn} />
      <main className="min-h-screen">
        <Outlet />
      </main>
      <SiteFooter />
      <SunMascot />
      <Toaster position="top-center" />
    </QueryClientProvider>
  );
}
