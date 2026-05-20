import { useState } from "react";

const NPC_PORTRAITS: Record<string, string> = {
  "Captain Bernard": "/images/npcs/captain-bernard.png",
  "Theresa": "/images/npcs/theresa.png",
  "Sir Radzig Kobyla": "/images/npcs/radzig.png",
  "Miller Peshek": "/images/npcs/peshek.png",
  "Peshek": "/images/npcs/peshek.png",
  "Brother Nicodemus": "/images/npcs/nicodemus.png",
};

function getAvatarColor(name: string): string {
  const colors = [
    "from-amber-800 to-amber-600",
    "from-stone-700 to-stone-500",
    "from-red-900 to-red-700",
    "from-emerald-900 to-emerald-700",
    "from-blue-900 to-blue-700",
    "from-purple-900 to-purple-700",
    "from-orange-900 to-orange-700",
    "from-teal-900 to-teal-700",
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return colors[Math.abs(hash) % colors.length];
}

function getInitials(name: string): string {
  return name
    .split(/[\s']+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

interface NpcAvatarProps {
  name: string;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}

export function NpcAvatar({ name, size = "md", className = "" }: NpcAvatarProps) {
  const [imgError, setImgError] = useState(false);
  const portrait = NPC_PORTRAITS[name];
  const hasPortrait = portrait && !imgError;

  const sizes: Record<string, string> = {
    sm: "w-10 h-10 text-sm",
    md: "w-16 h-16 text-lg",
    lg: "w-24 h-24 text-2xl",
    xl: "w-32 h-32 text-3xl",
  };

  const color = getAvatarColor(name);

  return (
    <div
      className={`${sizes[size]} rounded-full overflow-hidden border-2 border-border flex-shrink-0 relative ${className}`}
    >
      {hasPortrait ? (
        <img
          src={portrait}
          alt={name}
          className="w-full h-full object-cover object-top"
          onError={() => setImgError(true)}
        />
      ) : (
        <div
          className={`w-full h-full bg-gradient-to-br ${color} flex items-center justify-center`}
          style={{
            backgroundImage: `radial-gradient(circle at 30% 30%, rgba(255,255,255,0.08) 0%, transparent 60%)`,
          }}
        >
          <span className="font-serif font-bold text-white/90 select-none">{getInitials(name)}</span>
        </div>
      )}
    </div>
  );
}

export function NpcPortraitPanel({ name, role }: { name: string; role?: string }) {
  const [imgError, setImgError] = useState(false);
  const portrait = NPC_PORTRAITS[name];
  const hasPortrait = portrait && !imgError;
  const color = getAvatarColor(name);

  return (
    <div className="relative w-full rounded-xl overflow-hidden border border-border/50 shadow-lg aspect-[3/4] max-w-[200px]">
      {hasPortrait ? (
        <img
          src={portrait}
          alt={name}
          className="w-full h-full object-cover object-top"
          onError={() => setImgError(true)}
        />
      ) : (
        <div
          className={`w-full h-full bg-gradient-to-br ${color} flex flex-col items-center justify-center gap-3`}
          style={{
            backgroundImage: `
              radial-gradient(circle at 30% 20%, rgba(255,255,255,0.10) 0%, transparent 50%),
              repeating-linear-gradient(45deg, transparent, transparent 8px, rgba(255,255,255,0.02) 8px, rgba(255,255,255,0.02) 9px)
            `,
          }}
        >
          <div className="w-16 h-16 rounded-full border-2 border-white/30 bg-white/10 flex items-center justify-center">
            <span className="font-serif text-2xl font-bold text-white/90">{getInitials(name)}</span>
          </div>
          {role && (
            <span className="text-xs text-white/60 text-center px-3 font-sans italic">{role}</span>
          )}
        </div>
      )}
      <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/60 to-transparent pointer-events-none" />
    </div>
  );
}
