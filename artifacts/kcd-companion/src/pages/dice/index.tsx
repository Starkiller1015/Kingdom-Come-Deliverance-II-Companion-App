import { useState } from "react";
import { Link } from "wouter";
import { useListDice } from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { RarityBadge } from "@/components/RarityBadge";
import { Badge } from "@/components/ui/badge";

export default function DicePage() {
  const [search, setSearch] = useState("");
  const [rarity, setRarity] = useState<string>("all");

  const { data: dice, isLoading } = useListDice({
    search: search.length > 2 ? search : undefined,
    rarity: rarity !== "all" ? rarity : undefined,
  });

  return (
    <div className="container mx-auto p-4 md:p-8 space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col gap-2">
        <h1 className="text-4xl font-serif font-bold text-primary tracking-tight">Dice</h1>
        <p className="text-muted-foreground text-lg">Special and loaded dice.</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 items-center bg-card p-4 rounded-lg border border-border shadow-sm">
        <Input
          placeholder="Search dice..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-xs"
        />
        <Select value={rarity} onValueChange={setRarity}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Rarity" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Rarities</SelectItem>
            <SelectItem value="Common">Common</SelectItem>
            <SelectItem value="Uncommon">Uncommon</SelectItem>
            <SelectItem value="Rare">Rare</SelectItem>
            <SelectItem value="Legendary">Legendary</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {isLoading ? (
          Array.from({ length: 8 }).map((_, i) => (
            <Card key={i} className="overflow-hidden">
              <CardHeader className="pb-2">
                <Skeleton className="h-6 w-3/4 mb-2" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-4 w-full mt-4" />
              </CardContent>
            </Card>
          ))
        ) : dice?.length === 0 ? (
          <div className="col-span-full py-12 text-center text-muted-foreground bg-card border border-border rounded-lg">
            No dice found matching your criteria.
          </div>
        ) : (
          dice?.map((die) => (
            <Link key={die.id} href={`/dice/${die.id}`}>
              <Card className={`h-full hover-elevate border-border/50 bg-card/80 backdrop-blur-sm transition-all cursor-pointer group ${die.rarity.toLowerCase() === 'legendary' ? 'rarity-legendary border-amber-500/30 bg-amber-500/5' : ''}`}>
                <CardHeader className="pb-2">
                  <CardTitle className="font-serif text-xl group-hover:text-primary transition-colors">
                    {die.name}
                  </CardTitle>
                  <RarityBadge rarity={die.rarity} className="w-fit" />
                </CardHeader>
                <CardContent className="mt-2 text-sm text-muted-foreground line-clamp-2 min-h-[40px]">
                  {die.effects.length > 0 ? die.effects[0] : die.description}
                </CardContent>
                {die.obtainedFrom && (
                  <CardFooter className="pt-0 text-xs text-muted-foreground mt-4 pb-4">
                    <Badge variant="secondary" className="bg-background/50 font-normal border-border/50">
                      From: {die.obtainedFrom}
                    </Badge>
                  </CardFooter>
                )}
              </Card>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}