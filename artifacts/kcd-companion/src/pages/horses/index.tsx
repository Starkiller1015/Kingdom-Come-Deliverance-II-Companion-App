import { useState } from "react";
import { Link } from "wouter";
import { useListHorses } from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { StatBar } from "@/components/StatBar";
import { FavoriteButton } from "@/components/FavoriteButton";
import { Badge } from "@/components/ui/badge";
import { SectionHero } from "@/components/SectionHero";

export default function HorsesPage() {
  const [search, setSearch] = useState("");
  const [acquireMethod, setAcquireMethod] = useState<string>("all");

  const { data: horses, isLoading } = useListHorses({
    search: search.length > 2 ? search : undefined,
    acquireMethod: acquireMethod !== "all" ? acquireMethod : undefined,
  });

  return (
    <div className="container mx-auto p-4 md:p-8 space-y-6 animate-in fade-in duration-500">
      <SectionHero
        image="/images/heroes/horses.png"
        title="Horses"
        subtitle="Mounts, stats, and stables across Bohemia."
        overlay="side"
      />

      <div className="flex flex-col sm:flex-row gap-4 items-center bg-card p-4 rounded-lg border border-border shadow-sm">
        <Input
          placeholder="Search horses..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-xs"
        />
        <Select value={acquireMethod} onValueChange={setAcquireMethod}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="How to get" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Sources</SelectItem>
            <SelectItem value="Buy">Buy</SelectItem>
            <SelectItem value="Quest">Quest</SelectItem>
            <SelectItem value="Steal">Steal</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {isLoading ? (
          Array.from({ length: 6 }).map((_, i) => (
            <Card key={i} className="overflow-hidden">
              <CardHeader className="pb-2">
                <Skeleton className="h-6 w-1/2 mb-2" />
                <Skeleton className="h-4 w-1/3" />
              </CardHeader>
              <CardContent className="space-y-4 mt-2">
                <Skeleton className="h-8 w-full" />
                <Skeleton className="h-8 w-full" />
                <Skeleton className="h-8 w-full" />
                <Skeleton className="h-8 w-full" />
              </CardContent>
            </Card>
          ))
        ) : horses?.length === 0 ? (
          <div className="col-span-full py-12 text-center text-muted-foreground bg-card border border-border rounded-lg">
            No horses found matching your criteria.
          </div>
        ) : (
          horses?.map((horse) => (
            <Link key={horse.id} href={`/horses/${horse.id}`}>
              <Card className="h-full hover-elevate border-border/50 bg-card/80 backdrop-blur-sm transition-all cursor-pointer group">
                <CardHeader className="pb-2 relative">
                  <div className="absolute top-4 right-4 z-10">
                    <FavoriteButton entityType="horse" entityId={horse.id} entityName={horse.name} />
                  </div>
                  <CardTitle className="font-serif text-2xl group-hover:text-primary transition-colors flex items-center gap-2">
                    {horse.name}
                  </CardTitle>
                  <div className="flex gap-2 items-center flex-wrap">
                    {horse.location && (
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        📍 {horse.location}
                      </span>
                    )}
                    {horse.acquireMethod && (
                      <Badge variant="outline" className="text-[10px] py-0">
                        {horse.acquireMethod}
                      </Badge>
                    )}
                    {horse.price && (
                      <span className="text-xs text-amber-600 dark:text-amber-400 font-medium ml-auto">
                        💰 {horse.price} gr
                      </span>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="space-y-4 mt-4">
                  <div className="grid grid-cols-2 gap-x-6 gap-y-4 bg-background p-4 rounded-lg border border-border/30">
                    <StatBar label="Speed" value={horse.speed} maxValue={50} />
                    <StatBar label="Capacity" value={horse.capacity} maxValue={350} />
                    <StatBar label="Courage" value={horse.courage} maxValue={20} />
                    <StatBar label="Stamina" value={horse.stamina} maxValue={500} />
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
