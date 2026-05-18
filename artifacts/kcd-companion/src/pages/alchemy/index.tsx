import { useState } from "react";
import { Link } from "wouter";
import { useListPotions, getListPotionsQueryKey } from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { DifficultyBadge } from "@/components/DifficultyBadge";
import { FavoriteButton } from "@/components/FavoriteButton";
import { Badge } from "@/components/ui/badge";

export default function AlchemyPage() {
  const [search, setSearch] = useState("");
  const [difficulty, setDifficulty] = useState<string>("all");

  const { data: potions, isLoading } = useListPotions({
    search: search.length > 2 ? search : undefined,
    difficulty: difficulty !== "all" ? difficulty : undefined,
  });

  return (
    <div className="container mx-auto p-4 md:p-8 space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col gap-2">
        <h1 className="text-4xl font-serif font-bold text-primary tracking-tight">Alchemy</h1>
        <p className="text-muted-foreground text-lg">Master the art of potion brewing.</p>
      </div>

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
              <Card className="h-full hover-elevate border-border/50 bg-card/80 backdrop-blur-sm transition-all cursor-pointer group">
                <CardHeader className="pb-2 relative">
                  <div className="absolute top-4 right-4 z-10">
                    <FavoriteButton entityType="potion" entityId={potion.id} entityName={potion.name} />
                  </div>
                  <CardTitle className="font-serif text-xl group-hover:text-primary transition-colors">
                    {potion.name}
                  </CardTitle>
                  <DifficultyBadge level={potion.difficulty} className="w-fit" />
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
