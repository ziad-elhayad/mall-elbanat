import { getHeroStats } from "@/lib/data/queries";
import type { HeroStat } from "@/lib/types/database";

const fallback: HeroStat[] = [
  { id: "1", value: "+180", label_ar: "متجر موثوق", sort_order: 1 },
  { id: "2", value: "+40k", label_ar: "عميلة راضية", sort_order: 2 },
  { id: "3", value: "4.9", label_ar: "تقييم عام", sort_order: 3 },
];

export async function HeroStats() {
  const stats = await getHeroStats();
  const displayStats = stats.length > 0 ? stats : fallback;

  return (
    <div className="hero-stats">
      {displayStats.map((stat) => (
        <div key={stat.id} className="hero-stat">
          <b>{stat.value}</b>
          <span>{stat.label_ar}</span>
        </div>
      ))}
    </div>
  );
}
