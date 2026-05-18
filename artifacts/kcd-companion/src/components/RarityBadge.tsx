import { Badge } from "./ui/badge";

interface RarityBadgeProps {
  rarity: string;
  className?: string;
}

export function RarityBadge({ rarity, className }: RarityBadgeProps) {
  const lowerRarity = rarity.toLowerCase();
  
  let variantClass = "bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20";
  let isLegendary = false;
  
  if (lowerRarity === "uncommon") {
    variantClass = "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20";
  } else if (lowerRarity === "rare") {
    variantClass = "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20";
  } else if (lowerRarity === "legendary") {
    variantClass = "bg-amber-500/20 text-amber-700 dark:text-amber-400 border-amber-500/50 rarity-legendary";
    isLegendary = true;
  }

  return (
    <Badge variant="outline" className={`${variantClass} font-medium border ${className}`}>
      {rarity}
    </Badge>
  );
}