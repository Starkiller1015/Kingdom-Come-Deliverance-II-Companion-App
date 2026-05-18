import { motion } from "framer-motion";

interface StatBarProps {
  label: string;
  value: number;
  maxValue: number;
}

export function StatBar({ label, value, maxValue }: StatBarProps) {
  const percentage = Math.min(100, Math.max(0, (value / maxValue) * 100));

  return (
    <div className="flex flex-col gap-1 w-full" data-testid={`stat-${label.toLowerCase()}`}>
      <div className="flex justify-between text-xs font-medium">
        <span className="text-muted-foreground uppercase tracking-wider">{label}</span>
        <span className="text-foreground">{value}</span>
      </div>
      <div className="h-1.5 w-full bg-secondary rounded-sm overflow-hidden">
        <motion.div 
          className="stat-bar-fill"
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        />
      </div>
    </div>
  );
}