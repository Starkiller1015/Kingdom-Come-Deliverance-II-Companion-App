import { useParams } from "wouter";
import { useGetHorse, getGetHorseQueryKey } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { FavoriteButton } from "@/components/FavoriteButton";
import { Badge } from "@/components/ui/badge";
import { StatBar } from "@/components/StatBar";
import { Separator } from "@/components/ui/separator";

export default function HorseDetailPage() {
  const params = useParams();
  const id = parseInt(params.id || "0", 10);

  const { data: horse, isLoading } = useGetHorse(id, {
    query: { enabled: !!id, queryKey: getGetHorseQueryKey(id) }
  });

  if (isLoading) {
    return (
      <div className="container mx-auto p-4 md:p-8 space-y-8 max-w-4xl">
        <div className="space-y-4">
          <Skeleton className="h-10 w-1/3" />
          <Skeleton className="h-6 w-1/4" />
          <Skeleton className="h-20 w-full" />
        </div>
      </div>
    );
  }

  if (!horse) {
    return <div className="p-8 text-center">Horse not found.</div>;
  }

  return (
    <div className="container mx-auto p-4 md:p-8 space-y-8 max-w-4xl animate-in fade-in slide-in-from-bottom-4 duration-500 pb-24">
      <div className="relative">
        <div className="absolute top-0 right-0">
          <FavoriteButton entityType="horse" entityId={horse.id} entityName={horse.name} className="h-12 w-12" />
        </div>
        
        <div className="flex flex-col gap-3">
          <h1 className="text-4xl md:text-5xl font-serif font-bold text-primary tracking-tight">{horse.name}</h1>
          <div className="flex flex-wrap items-center gap-3">
            {horse.location && (
              <Badge variant="secondary" className="bg-secondary/50">
                📍 {horse.location}
              </Badge>
            )}
            {horse.acquireMethod && (
              <Badge variant="outline">
                {horse.acquireMethod}
              </Badge>
            )}
            {horse.price && (
              <Badge variant="outline" className="text-amber-600 dark:text-amber-400 border-amber-500/30">
                💰 {horse.price} groschen
              </Badge>
            )}
            {horse.coat && (
              <Badge variant="outline" className="text-slate-600 dark:text-slate-400 border-slate-500/30">
                Coat: {horse.coat}
              </Badge>
            )}
          </div>
          
          {horse.description && (
            <p className="text-lg text-muted-foreground mt-4 leading-relaxed max-w-3xl italic">
              "{horse.description}"
            </p>
          )}
        </div>
      </div>

      <Separator className="my-8 opacity-50" />

      <section className="bg-card border border-border/50 rounded-xl p-6 shadow-sm">
        <h2 className="text-2xl font-serif font-semibold mb-6 text-foreground border-b border-border/50 pb-2">Stats</h2>
        <div className="grid md:grid-cols-2 gap-8">
          <StatBar label="Speed" value={horse.speed} maxValue={50} />
          <StatBar label="Capacity" value={horse.capacity} maxValue={350} />
          <StatBar label="Courage" value={horse.courage} maxValue={20} />
          <StatBar label="Stamina" value={horse.stamina} maxValue={500} />
        </div>
      </section>
    </div>
  );
}