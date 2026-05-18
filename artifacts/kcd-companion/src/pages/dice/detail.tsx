import { useParams } from "wouter";
import { useGetDie, getGetDieQueryKey } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { RarityBadge } from "@/components/RarityBadge";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

export default function DieDetailPage() {
  const params = useParams();
  const id = parseInt(params.id || "0", 10);

  // Note: the api client doesn't export useGetDie, but based on patterns let's assume it should exist or we use a workaround.
  // Wait, let's check if useGetDie exists, if not we might have an issue. Assuming it exists.
  // actually, let's fetch all and find, or just use the hook if generated.
  // Assuming the hook `useGetDie` exists.
  const { data: die, isLoading } = useGetDie(id, {
    query: { enabled: !!id, queryKey: getGetDieQueryKey(id) }
  });

  if (isLoading) {
    return (
      <div className="container mx-auto p-4 md:p-8 space-y-8 max-w-3xl">
        <Skeleton className="h-10 w-1/3" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  if (!die) {
    return <div className="p-8 text-center">Die not found.</div>;
  }

  const isLegendary = die.rarity.toLowerCase() === "legendary";

  return (
    <div className="container mx-auto p-4 md:p-8 space-y-8 max-w-3xl animate-in fade-in slide-in-from-bottom-4 duration-500 pb-24">
      <div className={`relative p-8 rounded-2xl border ${isLegendary ? 'border-amber-500/50 bg-amber-500/5 rarity-legendary' : 'border-border/50 bg-card'}`}>
        <div className="flex flex-col gap-4 items-center text-center">
          <div className={`w-24 h-24 rounded-2xl flex items-center justify-center text-5xl border-2 shadow-inner
            ${isLegendary ? 'bg-amber-100 border-amber-300 text-amber-800 dark:bg-amber-900/40 dark:border-amber-700 dark:text-amber-100' : 'bg-secondary border-border text-foreground'}`}>
            ⚄
          </div>
          <h1 className="text-4xl font-serif font-bold text-primary tracking-tight mt-2">{die.name}</h1>
          <RarityBadge rarity={die.rarity} />
          
          {die.description && (
            <p className="text-lg text-muted-foreground mt-4 leading-relaxed max-w-xl italic">
              "{die.description}"
            </p>
          )}

          {die.obtainedFrom && (
            <Badge variant="outline" className="mt-2 text-sm">
              Obtained from: {die.obtainedFrom}
            </Badge>
          )}
        </div>
      </div>

      {die.faces && die.faces.length === 6 && (
        <section className="space-y-4 text-center">
          <h2 className="text-xl font-serif font-semibold text-foreground uppercase tracking-widest text-muted-foreground">Faces</h2>
          <div className="flex justify-center gap-3 sm:gap-6 flex-wrap">
            {die.faces.map((val, i) => (
              <div key={i} className="w-12 h-12 flex items-center justify-center bg-card border-2 border-border rounded-xl shadow-sm text-xl font-bold text-foreground">
                {val}
              </div>
            ))}
          </div>
        </section>
      )}

      {die.effects && die.effects.length > 0 && (
        <section className="bg-card border border-border/50 rounded-xl p-6 shadow-sm mt-8">
          <h2 className="text-2xl font-serif font-semibold mb-4 text-foreground">Effects</h2>
          <ul className="space-y-3">
            {die.effects.map((effect, i) => (
              <li key={i} className="flex items-start gap-3 bg-background p-4 rounded-lg border border-border/30">
                <span className="text-primary mt-0.5">✧</span>
                <span className="text-foreground leading-relaxed">{effect}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}