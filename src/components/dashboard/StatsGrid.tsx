
import StatsCard, { type StatsCardProps } from "./StatsCard";

interface StatsGridProps {
  stats: StatsCardProps[];
}

export default function StatsGrid({ stats }: StatsGridProps) {
  return (
    <section
      aria-label="Résumé des indicateurs"
      className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4"
    >
      {stats.map((stat) => (
        <StatsCard key={stat.title} {...stat} />
      ))}
    </section>
  );
}
