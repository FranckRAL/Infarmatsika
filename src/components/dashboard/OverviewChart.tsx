
import { ChartNoAxesColumnIncreasing } from "lucide-react";

export interface ChartData {
  date: string;
  mortality: number;
  sales: number;
}

interface OverviewChartProps {
  data: ChartData[];
  title?: string;
  maxValue?: number;
}

export default function OverviewChart({
  data,
  title = "Vue d'ensemble",
  maxValue = 100,
}: OverviewChartProps) {
  const levels = [100, 75, 50, 25, 0];

  return (
    <section className="min-w-0 rounded-2xl border border-[#E9EDE7] bg-white p-4 shadow-sm sm:p-5">
      {/* Header */}
      <div className="mb-5 flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 font-heading text-base font-semibold text-foreground sm:text-lg">
          <ChartNoAxesColumnIncreasing
            size={22}
            className="text-[#16845B]"
          />
          {title}
        </h2>

        <div className="flex items-center gap-4 text-xs">
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#16845B]" />
            Mortalité
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#F4A62A]" />
            Ventes
          </span>
        </div>
      </div>

      {/* Chart */}
      <div className="flex h-44 gap-2 sm:h-52">
        {/* Y axis */}
        <div className="flex w-7 shrink-0 flex-col justify-between pb-6 text-right text-[10px] text-text-secondary sm:text-xs">
          {levels.map((level) => (
            <span key={level}>{level}</span>
          ))}
        </div>

        {/* Chart area */}
        <div className="relative flex min-w-0 flex-1 flex-col">
          {/* Grid lines */}
          <div className="pointer-events-none absolute inset-x-0 top-0 bottom-6 flex flex-col justify-between">
            {levels.map((level) => (
              <div
                key={level}
                className="w-full border-t border-dashed border-slate-200"
              />
            ))}
          </div>

          {/* Bars */}
          <div className="relative flex min-h-0 flex-1 items-end justify-around gap-1">
            {data.map((item) => (
              <div
                key={item.date}
                className="flex h-full min-w-0 flex-1 items-end justify-center gap-1 sm:gap-2"
              >
                <div
                  className="w-3 rounded-t-sm bg-[#16845B] transition-all sm:w-5"
                  style={{
                    height: `${Math.min((item.mortality / maxValue) * 100, 100)}%`,
                  }}
                  title={`Mortalité : ${item.mortality}`}
                />

                <div
                  className="w-3 rounded-t-sm bg-[#F4A62A] transition-all sm:w-5"
                  style={{
                    height: `${Math.min((item.sales / maxValue) * 100, 100)}%`,
                  }}
                  title={`Ventes : ${item.sales}`}
                />
              </div>
            ))}
          </div>

          {/* X axis */}
          <div className="flex h-6 shrink-0 justify-around">
            {data.map((item) => (
              <span
                key={item.date}
                className="min-w-0 flex-1 truncate text-center text-[10px] text-text-secondary sm:text-xs"
              >
                {item.date}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
