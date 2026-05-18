import { useState } from "react";
import { Link } from "wouter";
import { useListHerbs } from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { FavoriteButton } from "@/components/FavoriteButton";
import { Badge } from "@/components/ui/badge";
import { RarityBadge } from "@/components/RarityBadge";

export default function HerbsPage() {
  const [search, setSearch] = useState("");
  const [region, setRegion] = useState<string>("all");

  const { data: herbs, isLoading } = useListHerbs({
    search: search.length > 2 ? search : undefined,
    region: region !== "all" ? region : undefined,
  });

  return (
    <div className="container mx-auto p-4 md:p-8 space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col gap-2">
        <h1 className="text-4xl font-serif font-bold text-primary tracking-tight">Herbs</h1>
        <p className="text-muted-foreground text-lg">Flora of Bohemia.</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 items-center bg-card p-4 rounded-lg border border-border shadow-sm">
        <Input
          placeholder="Search herbs..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-xs"
        />
        <Select value={region} onValueChange={setRegion}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Region" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Regions</SelectItem>
            <SelectItem value="Rattay">Rattay</SelectItem>
            <SelectItem value="Sasau">Sasau</SelectItem>
            <SelectItem value="Talmberg">Talmberg</SelectItem>
            <SelectItem value="Uzhitz">Uzhitz</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          Array.from({ length: 6 }).map((_, i) => (
            <Card key={i} className="overflow-hidden">
              <CardHeader className="pb-2">
                <Skeleton className="h-6 w-3/4 mb-2" />
              </CardHeader>
              <CardContent>
                <div className="space-y-2 mt-4">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-4/5" />
                </div>
              </CardContent>
            </Card>
          ))
        ) : herbs?.length === 0 ? (
          <div className="col-span-full py-12 text-center text-muted-foreground bg-card border border-border rounded-lg">
            No herbs found matching your criteria.
          </div>
        ) : (
          herbs?.map((herb) => (
            <Link key={herb.id} href={`/herbs/${herb.id}`}>
              <Card className="h-full hover-elevate border-border/50 bg-card/80 backdrop-blur-sm transition-all cursor-pointer group">
                <CardHeader className="pb-2 relative">
                  <div className="absolute top-4 right-4 z-10">
                    <FavoriteButton entityType="herb" entityId={herb.id} entityName={herb.name} />
                  </div>
                  <CardTitle className="font-serif text-xl group-hover:text-primary transition-colors pr-8">
                    {herb.name}
                  </CardTitle>
                  {herb.rarity && <RarityBadge rarity={herb.rarity} className="w-fit" />}
                </CardHeader>
                <CardContent className="mt-4">
                  <div className="space-y-4">
                    {herb.regions && herb.regions.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {herb.regions.map((r, i) => (
                          <Badge key={i} variant="secondary" className="bg-secondary/50">{r}</Badge>
                        ))}
                      </div>
                    )}
                    
                    {herb.locations && herb.locations.length > 0 && (
                      <div className="text-sm text-muted-foreground">
                        <span className="font-semibold text-foreground">Locations: </span>
                        {herb.locations.slice(0, 2).join(", ")}
                        {herb.locations.length > 2 && "..."}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}