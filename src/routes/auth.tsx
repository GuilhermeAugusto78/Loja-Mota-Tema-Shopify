import { sendSunTip } from "@/lib/sun-events";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { Loader2, Sun, UserRound } from "lucide-react";
import { z } from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { isSupabaseConfigured } from "@/integrations/supabase/config";

export const Route = createFileRoute("/auth")({
  validateSearch: z.object({ redirect: z.string().optional().catch(undefined) }),
  head: () => ({ meta: [
    { title: "Entrar no rolê | Mota" },
    { name: "description", content: "Acesse sua conta Mota para ver pedidos demonstrativos e acompanhar entregas." },
    { property: "og:title", content: "Entrar no rolê | Mota" },
    { property: "og:description", content: "Sua conta Mota, seus pedidos e o bom humor sempre gelado." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const { redirect } = Route.useSearch();
  const destination = redirect?.startsWith("/") && !redirect.startsWith("//") ? redirect : "/conta";
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    if (!isSupabaseConfigured()) {
      setChecking(false);
      return;
    }
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) navigate({ to: destination, replace: true });
      else setChecking(false);
    });
  }, [destination, navigate]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!isSupabaseConfigured()) {
      toast.error("Login indisponível: configure VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY no .env.");
      return;
    }
    setLoading(true);
    try {
      if (mode === "signup") {
        if (name.trim().length < 2) throw new Error("Conta pra gente como tu quer ser chamado.");
        const { error } = await supabase.auth.signUp({ email: email.trim(), password, options: { data: { full_name: name.trim() }, emailRedirectTo: window.location.origin } });
        if (error) throw error;
        toast.success("Cadastro feito! Tu já tá no rolê ☀️");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error) throw error;
        toast.success("Bom te ver de novo! 😎");
      }
      sendSunTip("Bem-vindo de volta! Senti sua falta por aqui ☀️");
      await navigate({ to: destination, replace: true });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não rolou entrar. Confere os dados.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="texture-halftone flex min-h-[70vh] items-center justify-center bg-accent/10 px-4 py-12">
      <section className="w-full max-w-md rounded-3xl border-2 border-foreground bg-card p-6 shadow-pop md:p-8" aria-labelledby="auth-title">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-full border-2 border-foreground bg-secondary"><Sun className="h-8 w-8" /></div>
        <h1 id="auth-title" className="mt-4 text-center text-4xl">Entra pro rolê</h1>
        <p className="mt-2 text-center text-sm text-muted-foreground">Tua conta, teus pedidos demo e nenhuma frescura.</p>
        <div className="mt-6 grid grid-cols-2 rounded-full border-2 border-foreground bg-muted p-1">
          <button type="button" onClick={() => setMode("login")} aria-pressed={mode === "login"} className={`rounded-full py-2 font-display ${mode === "login" ? "bg-primary text-primary-foreground" : ""}`}>Já sou Mota</button>
          <button type="button" onClick={() => setMode("signup")} aria-pressed={mode === "signup"} className={`rounded-full py-2 font-display ${mode === "signup" ? "bg-primary text-primary-foreground" : ""}`}>Criar conta</button>
        </div>
        {checking ? <Loader2 className="mx-auto my-10 h-7 w-7 animate-spin text-primary" aria-label="Conferindo login" /> : (
          <form onSubmit={submit} className="mt-6 space-y-4">
            {mode === "signup" && <div><Label htmlFor="auth-name">Como tu quer ser chamado?</Label><Input id="auth-name" required minLength={2} maxLength={80} value={name} onChange={(event) => setName(event.target.value)} placeholder="Teu nome ou apelido" className="mt-2 border-2" /></div>}
            <div><Label htmlFor="auth-email">E-mail</Label><Input id="auth-email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="tu@exemplo.com.br" className="mt-2 border-2" /></div>
            <div><Label htmlFor="auth-password">Senha</Label><Input id="auth-password" type="password" autoComplete={mode === "signup" ? "new-password" : "current-password"} required minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Mínimo de 8 caracteres" className="mt-2 border-2" /></div>
            <Button type="submit" disabled={loading} size="lg" className="w-full rounded-full border-2 border-foreground font-display shadow-pop-sm">{loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserRound className="h-4 w-4" />}{mode === "login" ? "Entrar na minha conta" : "Criar conta e entrar"}</Button>
          </form>
        )}
        <p className="mt-5 text-center text-xs text-muted-foreground">Projeto fictício: não use uma senha que você usa em outros sites.</p>
        <Link to="/" className="mt-4 block text-center text-sm font-bold text-primary hover:underline">Voltar pra loja</Link>
      </section>
    </div>
  );
}
