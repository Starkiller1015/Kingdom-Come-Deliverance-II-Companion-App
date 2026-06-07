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
import { SectionHero } from "@/components/SectionHero";

const HERB_IMAGES: Record<string, string> = {
  "Marigold": "/images/herbs/marigold.png",
  "Fly Agaric": "/images/herbs/fly-agaric.png",
  "Belladonna": "/images/herbs/belladonna.png",
  "Valerian": "/images/herbs/valerian.png",
  "Eyebright": "/images/herbs/eyebright.png",
};

const HERB_EMOJI: Record<string, string> = {
  "Common": "🌿",
  "Uncommon": "🌼",
  "Rare": "🌺",
  "Legendary": "✨",
};

function HerbThumbnail({ name, rarity }: { name: string; rarity?: string }) {
  const img = HERB_IMAGES[name];
  const [hasError, setHasError] = useState(false);

  if (img && !hasError) {
    return (
      <div className="w-full h-40 rounded-lg overflow-hidden mb-3">
        <img
          src={img}
          alt={name}
          className="w-full h-full object-cover"
          onError={() => setHasError(true)}
        />
      </div>
    );
  }

  const emoji = HERB_EMOJI[rarity ?? "Common"] ?? "🌿";
  const bgColors: Record<string, string> = {
    "Common": "from-green-900/40 to-emerald-900/20",
    "Uncommon": "from-teal-900/40 to-cyan-900/20",
    "Rare": "from-violet-900/40 to-purple-900/20",
    "Legendary": "from-amber-900/40 to-yellow-900/20",
  };

  return (
    <div
      className={`w-full h-28 rounded-lg mb-3 bg-gradient-to-br ${bgColors[rarity ?? "Common"] ?? bgColors["Common"]} flex items-center justify-center border border-border/30`}
      style={{
        backgroundImage: `radial-gradient(circle at 30% 40%, rgba(255,255,255,0.04) 0%, transparent 60%),
          repeating-linear-gradient(60deg, transparent, transparent 12px, rgba(255,255,255,0.01) 12px, rgba(255,255,255,0.01) 13px)`,
      }}
    >
      <span className="text-4xl select-none">{emoji}</span>
    </div>
  );
}

export default function HerbsPage() {
  const [search, setSearch] = useState("");
  const [region, setRegion] = useState<string>("all");

  const { data: herbs, isLoading } = useListHerbs({
    search: search.length > 2 ? search : undefined,
    region: region !== "all" ? region : undefined,
  });

  return (
    <div className="container mx-auto p-4 md:p-8 space-y-6 animate-in fade-in duration-500">
      <SectionHero
        image="/images/heroes/herbs.png"
        title="Herbs"
        subtitle="Medicinal flora of the Bohemian countryside."
        overlay="side"
      />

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
            <SelectItem value="Trosky">Trosky Highlands</SelectItem>
            <SelectItem value="Kuttenberg">Kuttenberg</SelectItem>
            <SelectItem value="Bohdanec">Bohdaneč</SelectItem>
            <SelectItem value="Highlands">Bohemian Highlands</SelectItem>
            <SelectItem value="Elbe">Elbe Valley</SelectItem>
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
              <Card className="h-full hover-elevate border-border/50 bg-card/80 backdrop-blur-sm transition-all cursor-pointer group overflow-hidden">
                <CardHeader className="pb-0 relative">
                  <div className="absolute top-4 right-4 z-10">
                    <FavoriteButton entityType="herb" entityId={herb.id} entityName={herb.name} />
                  </div>
                  <HerbThumbnail name={herb.name} rarity={herb.rarity ?? undefined} />
                  <CardTitle className="font-serif text-xl group-hover:text-primary transition-colors pr-8">
                    {herb.name}
                  </CardTitle>
                  {herb.rarity && <RarityBadge rarity={herb.rarity} className="w-fit" />}
                </CardHeader>
                <CardContent className="mt-3">
                  <div className="space-y-3">
                    {herb.regions && herb.regions.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {herb.regions.map((r, i) => (
                          <Badge key={i} variant="secondary" className="bg-secondary/50 text-xs">📍 {r}</Badge>
                        ))}
                      </div>
                    )}
                    {herb.locations && herb.locations.length > 0 && (
                      <div className="text-sm text-muted-foreground">
                        <span className="font-semibold text-foreground">Found: </span>
                        {herb.locations.slice(0, 2).join(", ")}
                        {herb.locations.length > 2 && ` +${herb.locations.length - 2} more`}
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
