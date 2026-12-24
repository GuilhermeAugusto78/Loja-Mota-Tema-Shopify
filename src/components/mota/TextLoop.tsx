// Adapted from React Bits TextLoop (DavidHDev/react-bits, MIT):
// SVG path, measured repeat length and paired textPaths for a seamless loop.
import { useEffect, useId, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

export function TextLoop() {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const path = useRef<SVGPathElement>(null);
  const measure = useRef<SVGTextElement>(null);
  const head = useRef<SVGTextPathElement>(null);
  const tail = useRef<SVGTextPathElement>(null);
  const [length, setLength] = useState(1);
  const [reps, setReps] = useState(8);
  const [playing, setPlaying] = useState(false);
  const unit = "CAJU ✦ UVA ✦ LARANJA ✦ UM GOLE DE BOM HUMOR ✦ ";
  useEffect(() => {
    setPlaying(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    let active = true;
    const resize = () => {
      if (!active) return;
      const size = path.current?.getTotalLength() ?? 1;
      const width = measure.current?.getComputedTextLength() ?? size;
      setLength(size); setReps(Math.max(1, Math.round(size / Math.max(1, width))));
    };
    resize(); void document.fonts.ready.then(resize);
    return () => { active = false; };
  }, []);
  useEffect(() => {
    if (!playing) return;
    let frame = 0, last = 0, travel = 0;
    const tick = (now: number) => {
      travel = (travel + (last ? Math.min(50, now - last) : 0) * .07) % length;
      last = now;
      head.current?.setAttribute("startOffset", String(travel));
      tail.current?.setAttribute("startOffset", String(travel - length));
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, length]);
  return <div className="relative overflow-hidden bg-secondary font-display text-secondary-foreground" aria-label="Sabores e bom humor Mota">
    <svg viewBox="0 0 1200 135" className="block h-24 w-full md:h-32" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs><path ref={path} id={id} d="M -320 68 Q -160 8 0 68 T 320 68 T 640 68 T 960 68 T 1280 68 T 1520 68" /></defs>
      <text ref={measure} visibility="hidden" fontSize="32" fontWeight="700">{unit}</text>
      {[head, tail].map((ref, i) => <text key={i} fill="currentColor" fontSize="32" fontWeight="700" dominantBaseline="central" textLength={length} lengthAdjust="spacing"><textPath ref={ref} href={`#${id}`} startOffset={i === 0 ? 0 : -length}>{unit.repeat(reps)}</textPath></text>)}
    </svg>
    <button type="button" onClick={() => setPlaying(value => !value)} aria-label={playing ? "Pausar Text Loop" : "Reproduzir Text Loop"} className="absolute right-3 bottom-2 rounded-full border-2 border-foreground bg-secondary p-2 shadow-pop-sm">{playing ? <Pause className="size-4" /> : <Play className="size-4" />}</button>
  </div>;
}
