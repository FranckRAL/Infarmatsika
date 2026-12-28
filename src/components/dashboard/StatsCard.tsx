
import type { LucideIcon } from "lucide-react";

export interface StatsCardProps {
  title: string;
  value: string | number;
  trend?: string;
  trendDirection?: "up" | "down" | "neutral";
  icon: LucideIcon;
  variant?: "green" | "blue" | "orange" | "mint";
}

const variants = {
  green: {
    card: "bg-[#EDF8F2] border-[#DCEFE4]",
    icon: "bg-[#D9F0E4] text-[#16845B]",
    trend: "text-[#16845B]",
  },
  blue: {
    card: "bg-[#EEF6FC] border-[#DFECF7]",
    icon: "bg-[#DCECF8] text-[#167B91]",
    trend: "text-[#16845B]",
  },
  orange: {
    card: "bg-[#FFF5E9] border-[#F8E8D4]",
    icon: "bg-[#FDE9C9] text-[#E9950C]",
    trend: "text-[#E9950C]",
  },
  mint: {
    card: "bg-[#F0F8F3] border-[#E0EEE5]",
    icon: "bg-[#DCEFE4] text-[#16845B]",
    trend: "text-[#16845B]",
  },
};

export default function StatsCard({
  title,
  value,
  trend,
  trendDirection = "up",
  icon: Icon,
  variant = "green",
}: StatsCardProps) {
  const styles = variants[variant];

  const trendSymbol = {
    up: "↑",
    down: "↓",
    neutral: "→",
  };

  return (
    <article
      className={`
        flex min-w-0 items-center gap-3 rounded-2xl border
        p-3 sm:gap-4 sm:p-4
        ${styles.card}
      `}
    >
      {/* Icon */}
      <div
        className={`
          flex h-11 w-11 shrink-0 items-center justify-center
          rounded-full sm:h-14 sm:w-14
          ${styles.icon}
        `}
      >
        <Icon size={25} strokeWidth={2.5} />
      </div>

      {/* Information */}
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center justify-between gap-1">
          <p className="truncate text-xl font-bold text-foreground sm:text-2xl">
            {value}
          </p>

          {trend && (
            <span
              className={`shrink-0 text-xs font-semibold ${styles.trend}`}
            >
              {trendSymbol[trendDirection]} {trend}
            </span>
          )}
        </div>

        <p className="mt-1 text-xs font-medium text-text-secondary sm:text-sm">
          {title}
        </p>
      </div>
    </article>
  );
}
