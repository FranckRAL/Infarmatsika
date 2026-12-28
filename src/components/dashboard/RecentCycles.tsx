
import Link from "next/link";
import Image from "next/image";
import { Bird, CalendarDays, ChevronRight } from "lucide-react";

export interface RecentCycle {
  id: number;
  name: string;
  breed: string;
  dateLabel: string;
  status: "ACTIVE" | "COMPLETED";
  imageSrc?: string;
}

interface RecentCyclesProps {
  cycles: RecentCycle[];
  viewAllHref?: string;
}

export default function RecentCycles({
  cycles,
  viewAllHref = "/production-cycles",
}: RecentCyclesProps) {
  return (
    <section className="min-w-0 rounded-2xl border border-[#E9EDE7] bg-white p-4 shadow-sm sm:p-5">
      {/* Header */}
      <div className="mb-4 flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 font-heading text-base font-semibold text-foreground sm:text-lg">
          <CalendarDays size={21} className="text-[#145C46]" />
          Cycles récents
        </h2>

        <Link
          href={viewAllHref}
          className="flex shrink-0 items-center gap-1 text-xs font-semibold text-[#16845B] hover:text-[#0F4938]"
        >
          Voir tous
          <span aria-hidden="true">→</span>
        </Link>
      </div>

      {/* Cycle list */}
      <div className="divide-y divide-slate-100">
        {cycles.length === 0 ? (
          <p className="py-8 text-center text-sm text-text-secondary">
            Aucun cycle enregistré.
          </p>
        ) : (
          cycles.map((cycle) => {
            const isActive = cycle.status === "ACTIVE";

            return (
              <Link
                key={cycle.id}
                href={`/production-cycles/${cycle.id}`}
                className="group flex min-w-0 items-center gap-3 py-3 first:pt-0 last:pb-0"
              >
                {/* Thumbnail */}
                <div className="relative flex h-12 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[#EDF8F2]">
                  {cycle.imageSrc ? (
                    <Image
                      src={cycle.imageSrc}
                      alt=""
                      fill
                      sizes="56px"
                      className="object-cover"
                    />
                  ) : (
                    <Bird size={26} className="text-[#16845B]" />
                  )}
                </div>

                {/* Information */}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-foreground">
                    {cycle.name}
                  </p>

                  <p className="mt-1 truncate text-xs text-text-secondary">
                    {cycle.breed} • {cycle.dateLabel}
                  </p>
                </div>

                {/* Status */}
                <span
                  className={`
                    hidden shrink-0 rounded-full px-2.5 py-1
                    text-[10px] font-semibold sm:inline-flex
                    ${
                      isActive
                        ? "bg-[#DDF4E7] text-[#16845B]"
                        : "bg-slate-100 text-slate-600"
                    }
                  `}
                >
                  {isActive ? "Actif" : "Terminé"}
                </span>

                <ChevronRight
                  size={18}
                  className="shrink-0 text-text-secondary transition-transform group-hover:translate-x-1"
                />
              </Link>
            );
          })
        )}
      </div>
    </section>
  );
}
