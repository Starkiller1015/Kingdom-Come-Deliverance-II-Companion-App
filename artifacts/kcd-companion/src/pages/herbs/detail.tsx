import { useParams } from "wouter";
import { useGetHerb, getGetHerbQueryKey } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { FavoriteButton } from "@/components/FavoriteButton";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { RarityBadge } from "@/components/RarityBadge";

export default function HerbDetailPage() {
  const params = useParams();
  const id = parseInt(params.id || "0", 10);

  const { data: herb, isLoading } = useGetHerb(id, {
    query: { enabled: !!id, queryKey: getGetHerbQueryKey(id) }
  });

  if (isLoading) {
    return (
      <div className="container mx-auto p-4 md:p-8 space-y-8 max-w-4xl">
        <Skeleton className="h-10 w-1/3" />
        <Skeleton className="h-20 w-full" />
      </div>
    );
  }

  if (!herb) {
    return <div className="p-8 text-center">Herb not found.</div>;
  }

  return (
    <div className="container mx-auto p-4 md:p-8 space-y-8 max-w-4xl animate-in fade-in slide-in-from-bottom-4 duration-500 pb-24">
      <div className="relative">
        <div className="absolute top-0 right-0">
          <FavoriteButton entityType="herb" entityId={herb.id} entityName={herb.name} className="h-12 w-12" />
        </div>
        
        <div className="flex flex-col gap-3">
          <h1 className="text-4xl md:text-5xl font-serif font-bold text-primary tracking-tight">{herb.name}</h1>
          <div className="flex flex-wrap items-center gap-3">
            {herb.rarity && <RarityBadge rarity={herb.rarity} />}
            {herb.regions?.map((region, i) => (
              <Badge key={i} variant="secondary" className="bg-secondary/50">
                {region}
              </Badge>
            ))}
          </div>
          
          {herb.description && (
            <p className="text-lg text-muted-foreground mt-4 leading-relaxed max-w-3xl italic">
              "{herb.description}"
            </p>
          )}
        </div>
      </div>

      <Separator className="my-8 opacity-50" />

      <div className="grid md:grid-cols-2 gap-8">
        {herb.locations && herb.locations.length > 0 && (
          <section className="bg-card border border-border/50 rounded-xl p-6 shadow-sm">
            <h2 className="text-2xl font-serif font-semibold mb-4 text-foreground">Locations</h2>
            <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
              {herb.locations.map((loc, i) => (
                <li key={i}>{loc}</li>
              ))}
            </ul>
          </section>
        )}

        {herb.commonUses && herb.commonUses.length > 0 && (
          <section className="bg-card border border-border/50 rounded-xl p-6 shadow-sm">
            <h2 className="text-2xl font-serif font-semibold mb-4 text-foreground">Common Uses</h2>
            <ul className="space-y-3">
              {herb.commonUses.map((use, i) => (
                <li key={i} className="flex items-center gap-2">
                  <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                  <span>{use}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {herb.nearbyAlchemyBenches && herb.nearbyAlchemyBenches.length > 0 && (
          <section className="bg-card border border-border/50 rounded-xl p-6 shadow-sm md:col-span-2">
            <h2 className="text-2xl font-serif font-semibold mb-4 text-foreground">Nearby Alchemy Benches</h2>
            <div className="flex flex-wrap gap-2">
              {herb.nearbyAlchemyBenches.map((bench, i) => (
                <Badge key={i} variant="outline" className="text-sm py-1 px-3">
                  ⚗️ {bench}
                </Badge>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}