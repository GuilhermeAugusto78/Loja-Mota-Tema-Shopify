import { ArrowLeft, FlaskConical } from "lucide-react";
import { Link } from "@tanstack/react-router";
import type { PolicyContent } from "@/lib/policies";

export function PolicyPage({ policy }: { policy: PolicyContent }) {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <Link to="/" className="mb-6 inline-flex items-center gap-1 text-sm font-semibold text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> Voltar pra loja
      </Link>
      <span className="mb-5 inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1.5 text-xs font-bold text-secondary-foreground">
        <FlaskConical className="h-4 w-4" /> Conteúdo demonstrativo
      </span>
      <div>
        <h1 className="font-display text-4xl md:text-5xl">{policy.title}</h1>
        <p className="mt-2 text-lg text-muted-foreground">{policy.intro}</p>
      </div>
      <div className="mt-8 space-y-4">
        {policy.sections.map((section, index) => (
          <section key={section.heading} className="rounded-2xl border-2 border-foreground/15 bg-card p-6 shadow-pop-sm">
            <div className="mb-2 flex items-center gap-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary font-display text-primary-foreground">{index + 1}</span>
              <h2 className="font-display text-2xl">{section.heading}</h2>
            </div>
            <p className="leading-relaxed text-muted-foreground">{section.body}</p>
          </section>
        ))}
      </div>
      <p className="mt-8 rounded-2xl bg-secondary/50 p-4 text-sm font-semibold text-secondary-foreground">
        Mota Refrigerantes · Guilherme.Augusto78 · Projeto de portfólio, sem operação comercial real.
      </p>
    </div>
  );
}
