import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useLocation } from "@tanstack/react-router";
import { MessageCircle, Truck, X } from "lucide-react";
import sol from "@/assets/sol_de_caju.png.asset.json";
import { useCartStore } from "@/stores/cartStore";
import { FREE_SHIPPING_THRESHOLD } from "@/lib/cart-utils";
import { price } from "@/lib/shopify";
import { SUN_TIP_EVENT, SUN_HIDE_EVENT, sendSunTip, hideSunHover, type SunTipDetail, type SunPose } from "@/lib/sun-events";

const routeTips: Record<string, string[]> = {
  home: [
    "Oi! Eu sou o Sol de Caju ☀️ Usa o cupom GELADINHO e ganha 10% OFF!",
    "Frete grátis acima de R$ 99,90 — bora encher a geladeira? 🧊",
    "Pagando no Pix você garante 5% de desconto na hora ⚡",
  ],
  product: [
    "Esse aí é sucesso! No Pix tem 5% OFF 😎",
    "Gela rapidinho! Acima de R$ 99,90 o frete é por nossa conta 🚚",
    "Combina com um rolê! Usa GELADINHO no carrinho pra 10% OFF ☀️",
  ],
  rastreio: ["Tô levando teu refri! 🚚", "Já já tu mata a sede!", "Deixa um copo com gelo aí!"],
};

export function SunMascot() {
  const pathname = useLocation({ select: (location) => location.pathname });
  const key = pathname.startsWith("/product") ? "product" : pathname.startsWith("/rastreio") ? "rastreio" : pathname.startsWith("/conta") || pathname.startsWith("/auth") ? "quiet" : "home";
  const tips = routeTips[key] ?? routeTips["home"]!;
  const items = useCartStore((state) => state.items);
  const discountCode = useCartStore((state) => state.discountCode);
  const isCartOpen = useCartStore((state) => state.isOpen);
  const subtotal = items.reduce((sum, item) => sum + Number(item.price.amount) * item.quantity, 0);
  const [cartSlot, setCartSlot] = useState<HTMLElement | null>(null);
  useEffect(() => {
    if (!isCartOpen) { setCartSlot(null); return; }
    const attach = () => {
      const slot = document.getElementById("cart-mascot-slot");
      if (slot) { setCartSlot(slot); return true; }
      return false;
    };
    if (attach()) return;
    const observer = new MutationObserver(() => { if (attach()) observer.disconnect(); });
    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [isCartOpen]);
  const source = useRef<"click" | "hover">("click");
  const [reaction, setReaction] = useState(0);
  const [open, setOpen] = useState(false);
  const [tip, setTip] = useState(tips[0] ?? "Bora encher a geladeira?");
  const [pose, setPose] = useState<SunPose>("default");
  const [tipIndex, setTipIndex] = useState(0);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const exitShown = useRef(false);

  const showTip = useCallback((message: string, nextPose: SunPose = "point", force = false, duration = 3000) => {
    if (!force && window.sessionStorage.getItem("mota-sol-dismissed")) return;
    if (hideTimer.current) clearTimeout(hideTimer.current);
    hideTimer.current = null;
    setTip(message);
    setPose(nextPose);
    setOpen(true);
    if (duration > 0) hideTimer.current = setTimeout(() => { setOpen(false); hideTimer.current = null; }, duration);
  }, []);

  useEffect(() => {
    setTipIndex(0);
    if (source.current === "click" && hideTimer.current) return;
    if (key !== "quiet") showTip(tips[0] ?? "Bora encher a geladeira?", key === "rastreio" ? "default" : "point");
    else setOpen(false);
    let idleTimer: ReturnType<typeof setTimeout> | undefined;
    if (key === "product") {
      idleTimer = setTimeout(() => showTip("Ficou na dúvida? Escolhe teu sabor e vem pro rolê 😎", "sleep"), 20000);
    }
    return () => { if (idleTimer) clearTimeout(idleTimer); };
  }, [key, pathname]);

  useEffect(() => {
    function onSunTip(event: Event) {
      const detail = (event as CustomEvent<SunTipDetail>).detail;
      if (!detail?.message) return;
      // Hover cannot interrupt a click reaction still on screen.
      if (detail.source === "hover" && source.current === "click" && hideTimer.current) return;
      source.current = detail.source;
      if (detail.source === "click") setReaction(n => n + 1);
      showTip(detail.message, detail.pose, detail.source === "click", detail.duration);
    }
    function hideHover() { if (source.current === "hover") setOpen(false); }
    window.addEventListener(SUN_TIP_EVENT, onSunTip);
    window.addEventListener(SUN_HIDE_EVENT, hideHover);
    return () => { window.removeEventListener(SUN_TIP_EVENT, onSunTip); window.removeEventListener(SUN_HIDE_EVENT, hideHover); };
  }, [showTip]);

  useEffect(() => {
    function onExitIntent(event: MouseEvent) {
      if (event.clientY > 0 || event.relatedTarget || items.length === 0 || exitShown.current) return;
      exitShown.current = true;
      showTip("Ei! Tua geladeira tá cheia. Usa GELADINHO e garante 10% 😎", "celebrate");
    }
    document.addEventListener("mouseout", onExitIntent);
    return () => document.removeEventListener("mouseout", onExitIntent);
  }, [items.length, showTip]);

  useEffect(() => {
    function onScroll() {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const progress = max > 0 ? window.scrollY / max : 0;
      setTipIndex(Math.min(tips.length - 1, Math.floor(progress * tips.length)));
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [key]);

  useEffect(() => () => { if (hideTimer.current) clearTimeout(hideTimer.current); }, []);

  function getConversionTip() {
    if (items.length > 0 && subtotal < FREE_SHIPPING_THRESHOLD) {
      const remaining = FREE_SHIPPING_THRESHOLD - subtotal;
      return `Faltam só ${price(remaining)} pro frete grátis! Que tal mais umas latinhas? 🧊`;
    }
    if (items.length > 0 && discountCode !== "GELADINHO") {
      return "Frete grátis garantido! Agora aplica o cupom GELADINHO pra ganhar 10% OFF 😎";
    }
    if (items.length > 0 && discountCode === "GELADINHO") {
      return "Tudo pronto na geladeira! Clica em 'Minha geladeira' pra fechar seu pedido ☀️";
    }
    return tips[tipIndex] ?? tips[0] ?? "Bora encher a geladeira?";
  }

  function toggle() {
    if (open) { setOpen(false); return; }
    window.sessionStorage.removeItem("mota-sol-dismissed");
    source.current = "click";
    setReaction((n) => n + 1);
    showTip(getConversionTip(), items.length > 0 ? "celebrate" : "point", true, 4500);
  }

  function dismiss() {
    window.sessionStorage.setItem("mota-sol-dismissed", "1");
    if (hideTimer.current) clearTimeout(hideTimer.current);
    hideTimer.current = null;
    setOpen(false);
  }

  const imageClass = pose === "celebrate" ? "animate-sun-celebrate" : pose === "sleep" ? "animate-sun-sleep" : pose === "point" ? "animate-sun-bob -rotate-6" : "animate-sun-bob";

  if (isCartOpen) return cartSlot ? createPortal(
    <div className="flex items-center gap-3 rounded-2xl border-2 border-foreground bg-secondary/20 p-3">
      <img key={reaction} src={sol.url} alt="Sol de Caju" width={48} height={48} className={`size-12 shrink-0 object-contain transition-transform duration-300 ${imageClass}`} />
      <p role="status" className="text-sm font-bold leading-snug">{open ? tip : "Bora encher a geladeira? ☀️"}</p>
    </div>, cartSlot) : null;

  return (
    <>
      <div className={`fixed right-3 z-[70] flex flex-col items-end gap-2 md:bottom-6 md:right-6 pointer-events-none ${isCartOpen ? "bottom-4" : key === "product" ? "bottom-24" : "bottom-4"}`}>
        {open && (
          <div className="animate-pop-in relative max-w-[200px] rounded-2xl border-2 border-foreground bg-background p-3 pr-7 text-sm font-bold leading-snug shadow-pop md:max-w-[220px]" role="status">
            <button onClick={dismiss} aria-label="Fechar dica" className="pointer-events-auto absolute right-1 top-1 rounded-full p-0.5 text-muted-foreground hover:bg-accent hover:text-foreground"><X className="h-3.5 w-3.5" /></button>
            {key === "rastreio" && <Truck className="mb-1 h-4 w-4 text-primary" />}
            {tip}
            <div className="absolute -bottom-2 right-6 h-4 w-4 rotate-45 border-b-2 border-r-2 border-foreground bg-background" />
          </div>
        )}
        <button
          onClick={toggle}
          onMouseEnter={() => {
            if (!open) sendSunTip("Clica em mim! Tenho dica de cupom e frete grátis pra você 😉", "point", "hover");
          }}
          onMouseLeave={() => hideSunHover()}
          aria-label={open ? "Fechar dica do Sol de Caju" : "Falar com o Sol de Caju"}
          className="pointer-events-auto relative h-16 w-16 transition-transform hover:scale-110 md:h-28 md:w-28"
        >
          <img key={reaction} src={sol.url} alt="" className={`h-full w-full object-contain drop-shadow-lg transition-transform duration-300 ${imageClass}`} />
          {pose === "sleep" && <span className="absolute right-0 top-0 font-display text-lg text-primary">Zz</span>}
        </button>
      </div>
      <a onClick={() => sendSunTip("Fala com a gente, respondemos rapidinho!")} href="https://wa.me/5585999990000?text=Oi%20Mota!%20Quero%20saber%20mais%20sobre%20os%20refris%20%E2%98%80%EF%B8%8F" target="_blank" rel="noreferrer" aria-label="Falar com a Mota no WhatsApp" className={`fixed left-3 z-40 flex items-center gap-2 rounded-full border-2 border-foreground bg-whatsapp px-3 py-3 text-sm font-black text-whatsapp-foreground shadow-pop-sm transition-transform hover:-translate-y-1 md:bottom-6 md:left-6 md:px-4 ${key === "product" ? "bottom-24" : "bottom-4"}`}>
        <MessageCircle className="h-5 w-5" /><span className="hidden sm:inline">Fala comigo no Zap</span>
      </a>
    </>
  );
}
