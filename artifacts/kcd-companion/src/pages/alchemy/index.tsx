import { useState } from "react";
import { Link } from "wouter";
import { useListPotions } from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { DifficultyBadge } from "@/components/DifficultyBadge";
import { FavoriteButton } from "@/components/FavoriteButton";
import { Badge } from "@/components/ui/badge";
import { SectionHero } from "@/components/SectionHero";

const POTION_COLORS: Record<string, string> = {
  "Beginner": "from-emerald-900/30 to-card",
  "Intermediate": "from-amber-900/30 to-card",
  "Advanced": "from-orange-900/30 to-card",
  "Expert": "from-red-900/30 to-card",
};

export default function AlchemyPage() {
  const [search, setSearch] = useState("");
  const [difficulty, setDifficulty] = useState<string>("all");

  const { data: potions, isLoading } = useListPotions({
    search: search.length > 2 ? search : undefined,
    difficulty: difficulty !== "all" ? difficulty : undefined,
  });

  return (
    <div className="container mx-auto p-4 md:p-8 space-y-6 animate-in fade-in duration-500">
      <SectionHero
        image="/images/heroes/alchemy.png"
        title="Alchemy"
        subtitle="Master the art of potion brewing in 1403 Bohemia."
        overlay="side"
      />

      <div className="flex flex-col sm:flex-row gap-4 items-center bg-card p-4 rounded-lg border border-border shadow-sm">
        <Input
          placeholder="Search potions..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-xs"
        />
        <Select value={difficulty} onValueChange={setDifficulty}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Difficulty" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Difficulties</SelectItem>
            <SelectItem value="Beginner">Beginner</SelectItem>
            <SelectItem value="Intermediate">Intermediate</SelectItem>
            <SelectItem value="Advanced">Advanced</SelectItem>
            <SelectItem value="Expert">Expert</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          Array.from({ length: 6 }).map((_, i) => (
            <Card key={i} className="overflow-hidden">
              <CardHeader className="pb-2">
                <Skeleton className="h-6 w-3/4 mb-2" />
                <Skeleton className="h-5 w-1/4" />
              </CardHeader>
              <CardContent>
                <div className="space-y-2 mt-4">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-4/5" />
                </div>
              </CardContent>
            </Card>
          ))
        ) : potions?.length === 0 ? (
          <div className="col-span-full py-12 text-center text-muted-foreground bg-card border border-border rounded-lg">
            No potions found matching your criteria.
          </div>
        ) : (
          potions?.map((potion) => (
            <Link key={potion.id} href={`/alchemy/${potion.id}`}>
              <Card className={`h-full hover-elevate border-border/50 transition-all cursor-pointer group overflow-hidden bg-gradient-to-b ${POTION_COLORS[potion.difficulty] ?? "from-card to-card"}`}>
                <CardHeader className="pb-2 relative">
                  <div className="absolute top-4 right-4 z-10">
                    <FavoriteButton entityType="potion" entityId={potion.id} entityName={potion.name} />
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-lg flex-shrink-0">
                      🧪
                    </div>
                    <div>
                      <CardTitle className="font-serif text-xl group-hover:text-primary transition-colors">
                        {potion.name}
                      </CardTitle>
                      <DifficultyBadge level={potion.difficulty} className="w-fit mt-1" />
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground line-clamp-2 min-h-[40px]">
                    {potion.description}
                  </p>
                  <div className="flex flex-wrap gap-2 mt-4">
                    {potion.effects.slice(0, 2).map((effect, i) => (
                      <Badge key={i} variant="secondary" className="text-xs">
                        {effect}
                      </Badge>
                    ))}
                    {potion.effects.length > 2 && (
                      <Badge variant="outline" className="text-xs">
                        +{potion.effects.length - 2} more
                      </Badge>
                    )}
                  </div>
                </CardContent>
                <CardFooter className="pt-0 text-xs text-muted-foreground border-t border-border/50 mt-4 px-6 py-3 flex justify-between">
                  <span>Ingredients: {potion.ingredients.length}</span>
                  {potion.value && <span className="flex items-center gap-1">💰 {potion.value}</span>}
                </CardFooter>
              </Card>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
