import { useParams } from "wouter";
import { useGetPotion, getGetPotionQueryKey } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { DifficultyBadge } from "@/components/DifficultyBadge";
import { FavoriteButton } from "@/components/FavoriteButton";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

export default function PotionDetailPage() {
  const params = useParams();
  const id = parseInt(params.id || "0", 10);

  const { data: potion, isLoading } = useGetPotion(id, {
    query: { enabled: !!id, queryKey: getGetPotionQueryKey(id) }
  });

  if (isLoading) {
    return (
      <div className="container mx-auto p-4 md:p-8 space-y-8 max-w-4xl">
        <div className="space-y-4">
          <Skeleton className="h-10 w-1/3" />
          <Skeleton className="h-6 w-1/4" />
          <Skeleton className="h-20 w-full" />
        </div>
        <div className="grid md:grid-cols-2 gap-8">
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    );
  }

  if (!potion) {
    return <div className="p-8 text-center">Potion not found.</div>;
  }

  return (
    <div className="container mx-auto p-4 md:p-8 space-y-8 max-w-4xl animate-in fade-in slide-in-from-bottom-4 duration-500 pb-24">
      <div className="relative">
        <div className="absolute top-0 right-0">
          <FavoriteButton entityType="potion" entityId={potion.id} entityName={potion.name} className="h-12 w-12" />
        </div>
        
        <div className="flex flex-col gap-3">
          <h1 className="text-4xl md:text-5xl font-serif font-bold text-primary tracking-tight">{potion.name}</h1>
          <div className="flex flex-wrap items-center gap-3">
            <DifficultyBadge level={potion.difficulty} />
            {potion.value && (
              <Badge variant="outline" className="text-amber-600 dark:text-amber-400 border-amber-500/30">
                Value: {potion.value} groschen
              </Badge>
            )}
            {potion.duration && (
              <Badge variant="outline" className="text-blue-600 dark:text-blue-400 border-blue-500/30">
                Duration: {potion.duration}
              </Badge>
            )}
          </div>
          
          {potion.description && (
            <p className="text-lg text-muted-foreground mt-4 leading-relaxed max-w-3xl italic">
              "{potion.description}"
            </p>
          )}
        </div>
      </div>

      <Separator className="my-8 opacity-50" />

      <div className="grid md:grid-cols-12 gap-8">
        <div className="md:col-span-5 space-y-6">
          <section className="bg-card border border-border/50 rounded-xl p-6 shadow-sm">
            <h2 className="text-2xl font-serif font-semibold mb-4 text-foreground flex items-center gap-2">
              <span className="text-primary">⚗️</span> Ingredients
            </h2>
            <ul className="space-y-3">
              {potion.ingredients.map((ing, i) => (
                <li key={i} className="flex justify-between items-center py-2 border-b border-border/30 last:border-0">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-foreground">{ing.name}</span>
                    {ing.base && (
                      <Badge variant="secondary" className="text-[10px] uppercase py-0 px-1.5 h-4 bg-primary/20 text-primary">Base</Badge>
                    )}
                  </div>
                  <span className="text-muted-foreground bg-muted px-2 py-0.5 rounded text-sm">x{ing.quantity}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="bg-card border border-border/50 rounded-xl p-6 shadow-sm">
            <h2 className="text-xl font-serif font-semibold mb-4 text-foreground">Effects</h2>
            <div className="flex flex-col gap-2">
              {potion.effects.map((effect, i) => (
                <div key={i} className="flex items-start gap-2 bg-background p-3 rounded-lg border border-border/50">
                  <div className="h-2 w-2 rounded-full bg-primary mt-2 flex-shrink-0" />
                  <span className="text-sm">{effect}</span>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="md:col-span-7 space-y-6">
          <section className="bg-card border border-border/50 rounded-xl p-6 shadow-sm h-full">
            <h2 className="text-2xl font-serif font-semibold mb-6 text-foreground border-b border-border/50 pb-2">Brewing Instructions</h2>
            <ol className="space-y-6">
              {potion.brewingSteps.map((step, i) => (
                <li key={i} className="flex gap-4">
                  <div className="flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary font-serif font-bold border border-primary/20">
                    {i + 1}
                  </div>
                  <p className="text-foreground leading-relaxed pt-1">{step}</p>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>
    </div>
  );
}
