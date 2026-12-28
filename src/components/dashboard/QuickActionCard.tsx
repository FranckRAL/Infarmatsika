"use client";

import Link from "next/link";
import type { LucideIcon } from "lucide-react";

export type ActionCardTone = "sage" | "slate" | "amber" | "ice";

interface QuickActionCardProps {
  title: string;
  description: string;
  icon: LucideIcon;
  tone?: ActionCardTone;
  href?: string;
  onClick?: () => void;
  className?: string;
}

const TONE_STYLES: Record<
  ActionCardTone,
  { card: string; halo: string; badge: string; icon: string }
> = {
  sage: {
    card: "bg-[#f4f9ec] hover:bg-[#edf5e0] border-[#e4efd2]",
    halo: "bg-[#e3f0cf]",
    badge: "bg-[#157347]",
    icon: "text-white",
  },
  slate: {
    card: "bg-[#f4f6f5] hover:bg-[#ebefed] border-[#e3e8e6]",
    halo: "bg-[#e1e8e5]",
    badge: "bg-[#14533c]",
    icon: "text-white",
  },
  amber: {
    card: "bg-[#fff6df] hover:bg-[#fceec9] border-[#f5e2b5]",
    halo: "bg-[#fae3ab]",
    badge: "bg-[#c27803]",
    icon: "text-white",
  },
  ice: {
    card: "bg-[#f2f5f6] hover:bg-[#e8eef0] border-[#dfe7ea]",
    halo: "bg-[#dce6ea]",
    badge: "bg-[#144c44]",
    icon: "text-white",
  },
};

export function QuickActionCard({
  title,
  description,
  icon: Icon,
  tone = "sage",
  href,
  onClick,
  className = "",
}: QuickActionCardProps) {
  const styles = TONE_STYLES[tone];

  const content = (
    <div
      className={`group flex h-full min-h-31 flex-col items-center justify-center rounded-2xl border px-4 py-4 text-center transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm ${styles.card} ${className}`}
    >
      {/* Double cercle (halo + badge) */}
      <span
        aria-hidden="true"
        className={`mb-2.5 inline-flex h-12 w-12 items-center justify-center rounded-full ${styles.halo}`}
      >
        <span
          className={`inline-flex h-9 w-9 items-center justify-center rounded-full ${styles.badge}`}
        >
          <Icon className={`h-5 w-5 stroke-[2.5] ${styles.icon}`} />
        </span>
      </span>

      <span className="text-sm font-bold leading-snug text-slate-900">
        {title}
      </span>
      <span className="mt-0.5 text-xs text-slate-500">{description}</span>
    </div>
  );

  if (href) {
    return (
      <Link href={href} className="block h-full focus:outline-none">
        {content}
      </Link>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className="block h-full w-full text-left focus:outline-none"
    >
      {content}
    </button>
  );
}
