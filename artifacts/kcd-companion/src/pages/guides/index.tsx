import { useState } from "react";
import { Link } from "wouter";
import { useListGuides } from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { DifficultyBadge } from "@/components/DifficultyBadge";
import { Badge } from "@/components/ui/badge";
import { BookOpen, Sword, EyeOff, Coins, Lock, TrendingUp, Star, Baby, Zap, Target } from "lucide-react";

const CATEGORY_META: Record<string, { label: string; icon: React.ReactNode; color: string }> = {
  combat:      { label: "Combat",       icon: <Sword className="h-3 w-3" />,     color: "text-red-500 border-red-500/30 bg-red-500/10" },
  stealth:     { label: "Stealth",      icon: <EyeOff className="h-3 w-3" />,    color: "text-slate-400 border-slate-400/30 bg-slate-400/10" },
  money:       { label: "Economy",      icon: <Coins className="h-3 w-3" />,     color: "text-amber-500 border-amber-500/30 bg-amber-500/10" },
  lockpicking: { label: "Lockpicking",  icon: <Lock className="h-3 w-3" />,      color: "text-yellow-500 border-yellow-500/30 bg-yellow-500/10" },
  leveling:    { label: "Leveling",     icon: <TrendingUp className="h-3 w-3" />, color: "text-blue-500 border-blue-500/30 bg-blue-500/10" },
  reputation:  { label: "Reputation",   icon: <Star className="h-3 w-3" />,      color: "text-purple-400 border-purple-400/30 bg-purple-400/10" },
  beginner:    { label: "Beginner",     icon: <Baby className="h-3 w-3" />,      color: "text-emerald-500 border-emerald-500/30 bg-emerald-500/10" },
  advanced:    { label: "Advanced",     icon: <Zap className="h-3 w-3" />,       color: "text-orange-500 border-orange-500/30 bg-orange-500/10" },
  archery:     { label: "Archery",      icon: <Target className="h-3 w-3" />,    color: "text-green-400 border-green-400/30 bg-green-400/10" },
};

function CategoryBadge({ category }: { category: string }) {
  const meta = CATEGORY_META[category.toLowerCase()];
  if (!meta) return <Badge variant="outline" className="text-xs capitalize">{category}</Badge>;
  return (
    <Badge variant="outline" className={`text-xs flex items-center gap-1 ${meta.color}`}>
      {meta.icon} {meta.label}
    </Badge>
  );
}

export default function GuidesPage() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string>("all");
  const [difficulty, setDifficulty] = useState<string>("all");

  const { data: guides, isLoading } = useListGuides({
    search: search.length > 2 ? search : undefined,
    category: category !== "all" ? category : undefined,
  });

  const filtered = (guides ?? []).filter(g =>
    difficulty === "all" ? true : g.difficulty?.toLowerCase() === difficulty.toLowerCase()
  );

  return (
    <div className="container mx-auto p-4 md:p-8 space-y-8 animate-in fade-in duration-500 pb-24">
      {/* Hero image header */}
      <div className="relative overflow-hidden rounded-xl border border-border/40 min-h-[220px] md:min-h-[280px]">
        <img
          src="/images/heroes/guides.png"
          alt="Guides & Lore"
          className="absolute inset-0 w-full h-full object-cover"
          onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-background/95 via-background/75 to-background/20" />
        <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent" />
        <div className="relative p-6 md:p-10 flex flex-col md:flex-row items-start md:items-end justify-between gap-6 h-full min-h-[220px] md:min-h-[280px]">
          <div className="flex flex-col justify-end">
            <div className="flex items-center gap-3 mb-2">
              <BookOpen className="h-5 w-5 text-primary" />
              <span className="text-xs uppercase tracking-[0.3em] text-muted-foreground font-serif">Survival Manual</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-serif font-bold text-foreground tracking-tight leading-tight drop-shadow-sm">
              Guides &amp; Lore
            </h1>
            <p className="text-muted-foreground mt-2 text-base md:text-lg font-sans drop-shadow-sm">
              Hard-won knowledge for surviving 1403 Bohemia.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 pb-1">
            {Object.entries(CATEGORY_META).map(([key, val]) => (
              <button
                key={key}
                onClick={() => setCategory(category === key ? "all" : key)}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-full border text-xs transition-all ${
                  category === key
                    ? val.color + " border-current"
                    : "border-border/60 text-muted-foreground hover:border-border bg-background/50 backdrop-blur-sm"
                }`}
              >
                {val.icon} {val.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Search + Difficulty filter */}
      <div className="flex flex-col sm:flex-row gap-3 items-center">
        <div className="relative flex-1 max-w-sm">
          <BookOpen className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search guides..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={difficulty} onValueChange={setDifficulty}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="All Difficulties" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Difficulties</SelectItem>
            <SelectItem value="Beginner">Beginner</SelectItem>
            <SelectItem value="Intermediate">Intermediate</SelectItem>
            <SelectItem value="Advanced">Advanced</SelectItem>
            <SelectItem value="Expert">Expert</SelectItem>
          </SelectContent>
        </Select>
        {(category !== "all" || difficulty !== "all" || search) && (
          <button
            onClick={() => { setCategory("all"); setDifficulty("all"); setSearch(""); }}
            className="text-xs text-muted-foreground hover:text-foreground underline underline-offset-4"
          >
            Clear filters
          </button>
        )}
      </div>

      {/* Results count */}
      {!isLoading && (
        <p className="text-sm text-muted-foreground -mt-4">
          {filtered.length} {filtered.length === 1 ? "guide" : "guides"}
          {category !== "all" && ` in ${CATEGORY_META[category]?.label ?? category}`}
        </p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {isLoading ? (
          Array.from({ length: 6 }).map((_, i) => (
            <Card key={i} className="overflow-hidden">
              <CardHeader className="pb-2">
                <Skeleton className="h-5 w-1/3 mb-3" />
                <Skeleton className="h-6 w-3/4" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-14 w-full mt-2" />
              </CardContent>
              <CardFooter>
                <Skeleton className="h-4 w-1/2" />
              </CardFooter>
            </Card>
          ))
        ) : filtered.length === 0 ? (
          <div className="col-span-full py-16 text-center text-muted-foreground bg-card border border-border rounded-xl">
            <BookOpen className="h-12 w-12 mx-auto mb-4 opacity-30" />
            <p className="font-serif text-lg">No guides found.</p>
            <p className="text-sm mt-1">Try a different category or clear your filters.</p>
          </div>
        ) : (
          filtered.map((guide) => {
            const catKey = guide.category?.toLowerCase() ?? "";
            const catMeta = CATEGORY_META[catKey];
            return (
              <Link key={guide.id} href={`/guides/${guide.id}`}>
                <Card className="h-full border-border/50 bg-card/80 hover:border-primary/40 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 cursor-pointer group flex flex-col overflow-hidden">
                  {/* Top accent bar per category */}
                  <div className={`h-0.5 w-full ${catMeta ? catMeta.color.split(" ").find(c => c.startsWith("bg-")) ?? "bg-primary/30" : "bg-primary/30"}`} />
                  <CardHeader className="pb-2 pt-4">
                    <div className="flex justify-between items-start mb-3">
                      <CategoryBadge category={guide.category ?? ""} />
                      <DifficultyBadge level={guide.difficulty ?? ""} />
                    </div>
                    <CardTitle className="font-serif text-xl group-hover:text-primary transition-colors leading-tight">
                      {guide.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="flex-1 pt-0">
                    <p className="text-sm text-muted-foreground line-clamp-3 leading-relaxed">
                      {guide.summary ?? guide.content.substring(0, 130) + "…"}
                    </p>
                  </CardContent>
                  <CardFooter className="pt-4 border-t border-border/30 mt-auto text-xs text-muted-foreground flex justify-between items-center">
                    <span className="flex items-center gap-1.5 group-hover:text-primary transition-colors">
                      <BookOpen className="h-3.5 w-3.5" /> Read Guide
                    </span>
                    {guide.tips && guide.tips.length > 0 && (
                      <span>{guide.tips.length} tips</span>
                    )}
                  </CardFooter>
                </Card>
              </Link>
            );
          })
        )}
      </div>
    </div>
  );
}