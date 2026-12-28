import Image from "next/image";
import { Handshake, ShieldCheck, Sprout, TrendingUp } from "lucide-react";

interface PoultryBannerProps {
  userName: string;
  imageSrc: string;
  imageAlt?: string;
  className?: string;
}

const HIGHLIGHTS = [
  { icon: TrendingUp, label: "Production optimisée" },
  { icon: ShieldCheck, label: "Gestion simplifiée" },
  { icon: Handshake, label: "Rentabilité accrue" },
];

export function PoultryBanner({
  userName,
  imageSrc,
  imageAlt = "Élevage avicole moderne",
  className = "",
}: PoultryBannerProps) {
  return (
    <section
      className={`relative my-4 overflow-hidden rounded-3xl bg-primary text-white shadow-sm ${className}`}
    >
      <Image
        src={imageSrc}
        alt={imageAlt}
        fill
        priority
        className="object-cover object-right"
      />

      <div
        aria-hidden="true"
        className="absolute inset-0 bg-linear-to-r from-[#054434]/95 via-[#075440]/75 to-transparent"
      />

      <svg
        aria-hidden="true"
        viewBox="0 0 200 220"
        className="pointer-events-none absolute -left-10 top-1/2 h-64 w-64 -translate-y-1/2 text-emerald-300/15"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
      >
        <path d="M95 45c10-18 32-20 38-4 14-8 30 6 20 22 14 6 14 26-2 32l8 28c6 22-4 48-26 62l-22 14H65l-12-26c-8-18 2-40 16-50l-14-18c-8-10 4-24 18-18l8-20c4-10 10-16 14-20z" />
      </svg>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-12 -top-16 h-56 w-56 rounded-full border-22 border-emerald-400/25"
      />

      <div className="relative z-10 flex min-h-70 flex-col justify-between px-6 py-7 sm:min-h-80 sm:px-10 sm:py-9">
        <div className="max-w-xl space-y-4 ">
          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/90 px-3.5 py-1.5 text-sm font-medium text-white backdrop-blur-sm">
            <Sprout className="h-4 w-4" aria-hidden="true" />
            <span>Bienvenue, {userName} !</span>
          </div>

          <h1 className="text-3xl font-bold text-white leading-tight tracking-tight sm:text-4xl lg:text-[42px]">
            Gérez votre élevage avicole en toute{" "}
            <span className="text-amber-300">simplicité</span>
          </h1>

          <p className="text-sm text-emerald-50/90 sm:text-base">
            Suivez vos cycles, contrôlez vos coûts et boostez votre production.
          </p>
        </div>

        <ul className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs sm:text-sm">
          {HIGHLIGHTS.map(({ icon: Icon, label }, index) => (
            <li key={label} className="flex items-center gap-3">
              {index > 0 && (
                <span
                  aria-hidden="true"
                  className="hidden h-7 w-px bg-white/25 sm:inline-block"
                />
              )}
              <Icon className="h-6 w-6 shrink-0 text-white/95" aria-hidden="true" />
              <span className="max-w-[11ch] font-medium leading-snug text-white">
                {label}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <svg
        aria-hidden="true"
        viewBox="0 0 1440 120"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-16 w-full sm:h-20"
      >
        <path
          d="M0,45 C240,105 460,115 760,95 C1020,78 1240,55 1440,85 L1440,120 L0,120 Z"
          fill="#facc15"
          fillOpacity="0.85"
        />
        <path
          d="M0,62 C260,116 510,120 790,94 C1040,70 1250,46 1440,88 L1440,120 L0,120 Z"
          fill="#eef5f0"
        />
      </svg>
    </section>
  );
}