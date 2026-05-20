interface SectionHeroProps {
  image: string;
  title: string;
  subtitle?: string;
  height?: "sm" | "md" | "lg";
  align?: "left" | "center";
  children?: React.ReactNode;
  overlay?: "dark" | "side" | "bottom";
}

export function SectionHero({
  image,
  title,
  subtitle,
  height = "md",
  align = "left",
  children,
  overlay = "side",
}: SectionHeroProps) {
  const heights: Record<string, string> = {
    sm: "h-36 md:h-52",
    md: "h-52 md:h-72",
    lg: "h-72 md:h-[28rem]",
  };

  const overlays: Record<string, string> = {
    dark: "bg-background/80",
    side: "bg-gradient-to-r from-background/95 via-background/75 to-background/20",
    bottom: "bg-gradient-to-t from-background/95 via-background/50 to-transparent",
  };

  return (
    <div className={`relative overflow-hidden rounded-xl ${heights[height]} mb-2 border border-border/40`}>
      <img
        src={image}
        alt={title}
        className="absolute inset-0 w-full h-full object-cover"
        loading="eager"
        onError={(e) => {
          (e.target as HTMLImageElement).style.display = "none";
        }}
      />
      <div className={`absolute inset-0 ${overlays[overlay]}`} />
      <div className="absolute inset-0 bg-gradient-to-t from-background/60 to-transparent" />
      <div
        className={`relative h-full flex flex-col justify-end p-6 md:p-10 ${
          align === "center" ? "items-center text-center" : ""
        }`}
      >
        <h1 className="text-4xl md:text-5xl font-serif font-bold text-foreground tracking-tight drop-shadow-sm">
          {title}
        </h1>
        {subtitle && (
          <p className="text-muted-foreground mt-2 text-base md:text-lg max-w-xl drop-shadow-sm">
            {subtitle}
          </p>
        )}
        {children}
      </div>
    </div>
  );
}
