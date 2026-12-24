import { Link } from "@tanstack/react-router";

export function MotaLogo({ className = "" }: { className?: string }) {
  return (
    <Link to="/" className={`font-display text-3xl font-bold leading-none tracking-tight ${className}`} aria-label="Mota — início">
      <span className="inline-block -rotate-3 rounded-xl bg-primary px-3 py-1 text-primary-foreground shadow-pop-sm">MOTA</span>
    </Link>
  );
}
