import { sendSunTip } from "@/lib/sun-events";
import { useEffect, useState, type FormEvent } from "react";
import { Mail, PartyPopper } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

const STORAGE_KEY = "mota-newsletter-email";

export function Newsletter() {
  const [email, setEmail] = useState("");
  const [joined, setJoined] = useState(false);

  useEffect(() => {
    setJoined(Boolean(window.localStorage.getItem(STORAGE_KEY)));
  }, []);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalized = email.trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(normalized)) {
      toast.error("Eita! Confere esse e-mail pra entrar no rolê.");
      return;
    }
    window.localStorage.setItem(STORAGE_KEY, normalized);
    setJoined(true);
    sendSunTip("Entrou pro clube! Promoção boa eu te conto primeiro.");
    toast.success("Tu entrou pro rolê! Bem-vindo à Mota ☀️");
  }

  return (
    <section aria-labelledby="newsletter-title" className="mb-10 overflow-hidden rounded-3xl border-2 border-foreground bg-secondary p-6 text-secondary-foreground shadow-pop md:p-8">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-xl">
          <div className="flex items-center gap-2 text-xs font-black uppercase tracking-widest"><Mail className="h-4 w-4" /> Clube Mota</div>
          <h2 id="newsletter-title" className="mt-2 text-3xl md:text-4xl">Entra pro rolê</h2>
          <p className="mt-2 font-medium">Novidades, rolês e <strong>10% na primeira compra</strong>. Sem papo chato, só bom humor.</p>
        </div>
        {joined ? (
          <div className="rounded-2xl border-2 border-foreground bg-background p-5 text-foreground lg:max-w-md" role="status">
            <p className="flex items-center gap-2 font-display text-xl"><PartyPopper className="h-5 w-5 text-primary" /> Agora tu faz parte!</p>
            <p className="mt-2 text-sm">Usa o cupom <strong className="text-primary">GELADINHO</strong> e ganha 10% de boas-vindas.</p>
          </div>
        ) : (
          <form onSubmit={submit} className="flex w-full max-w-lg flex-col gap-3 sm:flex-row">
            <label htmlFor="newsletter-email" className="sr-only">Teu melhor e-mail</label>
            <input id="newsletter-email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="teuemail@role.com.br" className="min-w-0 flex-1 rounded-xl border-2 border-foreground bg-background px-4 py-3 text-foreground outline-none placeholder:text-muted-foreground focus:ring-2 focus:ring-primary" />
            <Button type="submit" size="lg" className="rounded-xl border-2 border-foreground shadow-pop-sm hover:-translate-y-0.5">Quero entrar ☀️</Button>
          </form>
        )}
      </div>
      <p className="mt-4 text-xs text-secondary-foreground/70">Demonstração de portfólio: o e-mail fica salvo apenas neste navegador e nenhuma mensagem é enviada.</p>
    </section>
  );
}
