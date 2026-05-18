import { Badge } from "./ui/badge";

interface DifficultyBadgeProps {
  level: string;
  className?: string;
}

export function DifficultyBadge({ level, className }: DifficultyBadgeProps) {
  const lowerLevel = level.toLowerCase();
  
  let variantClass = "bg-muted text-muted-foreground";
  
  if (lowerLevel.includes("easy") || lowerLevel.includes("beginner")) {
    variantClass = "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20";
  } else if (lowerLevel === "medium" || lowerLevel.includes("intermediate")) {
    variantClass = "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 border-yellow-500/20";
  } else if (lowerLevel === "hard" || lowerLevel.includes("advanced")) {
    variantClass = "bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20";
  } else if (lowerLevel.includes("very hard") || lowerLevel.includes("expert")) {
    variantClass = "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20";
  }

  return (
    <Badge variant="outline" className={`${variantClass} font-medium border ${className}`}>
      {level}
    </Badge>
  );
}