import Link from "next/link";
import { ArrowRight, BarChart3 } from "lucide-react";

interface HighlightActionBannerProps {
  title?: string;
  description?: string;
  ctaLabel?: string;
  ctaHref?: string;
  className?: string;
}

export function HighlightActionBanner({
  title = "Votre élevage, notre priorité",
  description = "Une gestion intelligente pour une production plus rentable.",
  ctaLabel = "En savoir plus",
  ctaHref = "/analytics",
  className = "",
}: HighlightActionBannerProps) {
  return (
    <div
      className={`relative flex h-full min-h-31 items-center justify-between gap-4 overflow-hidden rounded-2xl bg-gradient-to-r from-[#0b4735] via-[#0f5a43] to-[#166b4f] px-5 py-4 text-white shadow-sm ${className}`}
    >
      {/* Silhouette décorative à droite */}
      <svg
        aria-hidden="true"
        viewBox="0 0 140 120"
        className="pointer-events-none -right-3 -bottom-2 absolute h-28 w-32 text-emerald-300/15"
        fill="currentColor"
      >
        <path d="M98 18c8-8 20-6 22 4 10 3 16 14 11 25 8 10 6 26-5 36l8 22H52l14-24c-14-4-24-16-24-31 0-16 12-28 28-28 8 0 15 3 20 8l8-10z" />
      </svg>

      {/* Gauche : icône + textes */}
      <div className="relative z-10 flex items-center gap-3.5">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/10">
          <BarChart3 className="h-6 w-6 text-amber-300" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <p className="text-base font-bold leading-tight sm:text-lg">
            {title}
          </p>
          <p className="mt-1 text-xs leading-snug text-emerald-50/90">
            {description}
          </p>
        </div>
      </div>

      {/* Droite : bouton doré */}
      <Link
        href={ctaHref}
        className="relative z-10 inline-flex shrink-0 items-center gap-1.5 rounded-full bg-amber-400 px-4 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-amber-300"
      >
        <span>{ctaLabel}</span>
        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
      </Link>
    </div>
  );
}