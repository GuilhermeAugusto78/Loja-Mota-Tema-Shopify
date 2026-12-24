import { Link } from "@tanstack/react-router";
import { Instagram, Mail, MapPin, Phone } from "lucide-react";
import { Newsletter } from "./Newsletter";

export function SiteFooter() {
  return (
    <footer id="contato" className="border-t-4 border-foreground bg-primary text-primary-foreground">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 md:grid-cols-4">
        <div className="md:col-span-4"><Newsletter /></div>
        <div className="md:col-span-2">
          <p className="font-display text-5xl font-bold">MOTA</p>
          <p className="mt-2 font-display text-xl text-secondary">Um gole de bom humor.</p>
          <p className="mt-4 max-w-sm opacity-90">Refri artesanal de caju, uva e laranja feito por dois amigos que vivem de skate, basquete e piscina.</p>
        </div>
        <div>
          <h3 className="text-xl text-secondary">Fala com a gente</h3>
          <ul className="mt-3 space-y-2 text-sm">
            <li className="flex items-center gap-2"><Mail className="h-4 w-4 shrink-0" /> oi@motarefri.com.br</li>
            <li className="flex items-center gap-2"><Phone className="h-4 w-4 shrink-0" /> (85) 99999-0000</li>
            <li className="flex items-center gap-2"><Instagram className="h-4 w-4 shrink-0" /> @motarefri</li>
            <li className="flex items-center gap-2"><MapPin className="h-4 w-4 shrink-0" /> Fortaleza, CE</li>
          </ul>
        </div>
        <div>
          <h3 className="text-xl text-secondary">Navega aí</h3>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link to="/" hash="favoritos">Os favoritos</Link></li>
            <li><Link to="/" hash="ofertas">Tá rolando</Link></li>
            <li><Link to="/" hash="atacado">Pra abastecer o rolê</Link></li>
            <li><Link to="/rastreio">A caminho! (rastrear pedido)</Link></li>
            <li><Link to="/trocas">Trocas e devoluções</Link></li>
            <li><Link to="/entrega">Entrega e frete</Link></li>
            <li><Link to="/privacidade">Privacidade</Link></li>
            <li><Link to="/termos">Termos de uso</Link></li>
          </ul>
        </div>
      </div>
      <p className="border-t-2 border-primary-foreground/30 py-4 text-center text-xs opacity-80">
        © {new Date().getFullYear()} Mota Refrigerantes · Guilherme.Augusto78 · Projeto de portfólio
      </p>
    </footer>
  );
}
