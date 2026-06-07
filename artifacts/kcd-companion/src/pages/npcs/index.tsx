import { useState } from "react";
import { Link } from "wouter";
import { useListNpcs } from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { FavoriteButton } from "@/components/FavoriteButton";
import { Badge } from "@/components/ui/badge";
import { SectionHero } from "@/components/SectionHero";
import { NpcAvatar } from "@/components/NpcAvatar";

export default function NpcsPage() {
  const [search, setSearch] = useState("");
  const [locationFilter, setLocationFilter] = useState<string>("all");

  const { data: npcs, isLoading } = useListNpcs({
    search: search.length > 2 ? search : undefined,
    location: locationFilter !== "all" ? locationFilter : undefined,
  });

  return (
    <div className="container mx-auto p-4 md:p-8 space-y-6 animate-in fade-in duration-500">
      <SectionHero
        image="/images/heroes/npcs.png"
        title="People of Bohemia"
        subtitle="Characters, factions, and faces of 1403."
        overlay="side"
      />

      <div className="flex flex-col sm:flex-row gap-4 items-center bg-card p-4 rounded-lg border border-border shadow-sm">
        <Input
          placeholder="Search characters..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-xs"
        />
        <Select value={locationFilter} onValueChange={setLocationFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Location" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Locations</SelectItem>
            <SelectItem value="Trosky">Trosky</SelectItem>
            <SelectItem value="Kuttenberg">Kuttenberg</SelectItem>
            <SelectItem value="Bohdanec">Bohdaneč</SelectItem>
            <SelectItem value="Zasmuky">Zásmuky</SelectItem>
            <SelectItem value="Malesov">Malešov</SelectItem>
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
        ) : npcs?.length === 0 ? (
          <div className="col-span-full py-12 text-center text-muted-foreground bg-card border border-border rounded-lg">
            No characters found matching your criteria.
          </div>
        ) : (
          npcs?.map((npc) => (
            <Link key={npc.id} href={`/npcs/${npc.id}`}>
              <Card className="h-full hover-elevate border-border/50 bg-card/80 backdrop-blur-sm transition-all cursor-pointer group">
                <CardHeader className="pb-2 relative">
                  <div className="absolute top-4 right-4 z-10">
                    <FavoriteButton entityType="npc" entityId={npc.id} entityName={npc.name} />
                  </div>
                  <div className="flex items-start gap-3 pr-8">
                    <NpcAvatar name={npc.name} size="md" />
                    <div className="min-w-0">
                      <CardTitle className="font-serif text-lg group-hover:text-primary transition-colors leading-snug">
                        {npc.name}
                      </CardTitle>
                      <div className="flex flex-wrap items-center gap-2 mt-1">
                        <Badge variant="outline" className="font-normal text-xs">{npc.role}</Badge>
                        {npc.isShopkeeper && <Badge variant="secondary" className="font-normal text-xs bg-secondary/50">🛒</Badge>}
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="mt-1 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1 mb-1">
                    <span>📍</span> {npc.location}
                  </div>
                  {npc.faction && (
                    <div className="text-xs text-muted-foreground/70">
                      {npc.faction}
                    </div>
                  )}
                </CardContent>
              </Card>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
