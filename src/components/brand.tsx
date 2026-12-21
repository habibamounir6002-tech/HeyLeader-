import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";

export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={cn("size-9", className)} aria-hidden="true">
      <rect width="40" height="40" rx="12" fill="currentColor" />
      <path d="M12.5 11h4.5v7.5h6V11H27.5v18H23v-7.5h-6V29h-4.5V11Z" fill="var(--color-lime)" />
    </svg>
  );
}

export function Brand({ inverse = false }: { inverse?: boolean }) {
  return (
    <Link to="/" className={cn("inline-flex items-center gap-2.5 font-bold", inverse && "text-navy-foreground")} aria-label="HeyLeader home">
      <BrandMark className={inverse ? "text-navy" : "text-primary"} />
      <span className="text-xl tracking-tight">HeyLeader<span className="text-lime">.</span></span>
    </Link>
  );
}
