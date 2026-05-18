import { useParams } from "wouter";
import { useGetGuide, getGetGuideQueryKey } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { FavoriteButton } from "@/components/FavoriteButton";
import { Badge } from "@/components/ui/badge";
import { DifficultyBadge } from "@/components/DifficultyBadge";
import { Separator } from "@/components/ui/separator";
import { BookOpen } from "lucide-react";

export default function GuideDetailPage() {
  const params = useParams();
  const id = parseInt(params.id || "0", 10);

  // Assuming useGetGuide exists.
  // We'll map data accordingly. Wait, does useGetGuide exist in api client? Yes, standard pattern.
  const { data: guide, isLoading } = useGetGuide(id, {
    query: { enabled: !!id, queryKey: getGetGuideQueryKey(id) }
  });

  if (isLoading) {
    return (
      <div className="container mx-auto p-4 md:p-8 space-y-8 max-w-3xl">
        <Skeleton className="h-12 w-3/4" />
        <Skeleton className="h-6 w-1/4" />
        <div className="space-y-4 pt-8">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
        </div>
      </div>
    );
  }

  if (!guide) {
    return <div className="p-8 text-center">Guide not found.</div>;
  }

  const paragraphs = guide.content.split('\n').filter((p: string) => p.trim().length > 0);

  return (
    <div className="container mx-auto p-4 md:p-8 space-y-8 max-w-3xl animate-in fade-in slide-in-from-bottom-4 duration-500 pb-24">
      <div className="relative mb-12">
        <div className="absolute top-0 right-0">
          <FavoriteButton entityType="guide" entityId={guide.id} entityName={guide.title} className="h-12 w-12" />
        </div>
        
        <div className="flex items-center gap-2 text-primary mb-4">
          <BookOpen className="h-5 w-5" />
          <span className="font-serif tracking-widest uppercase text-sm">{guide.category}</span>
        </div>
        
        <h1 className="text-4xl md:text-6xl font-serif font-bold text-foreground tracking-tight leading-tight mb-6">
          {guide.title}
        </h1>
        
        <div className="flex items-center gap-4 border-b border-border/50 pb-6">
          <DifficultyBadge level={guide.difficulty} />
        </div>
      </div>

      <article className="prose prose-stone dark:prose-invert prose-lg max-w-none font-sans text-foreground/90">
        {guide.summary && (
          <p className="text-xl italic text-muted-foreground border-l-4 border-primary/50 pl-6 py-2 mb-8 bg-muted/20 rounded-r-lg">
            {guide.summary}
          </p>
        )}
        
        <div className="space-y-6 leading-relaxed">
          {paragraphs.map((p: string, i: number) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      </article>

      {guide.tips && guide.tips.length > 0 && (
        <div className="mt-16 bg-card border border-border/50 rounded-xl p-8 shadow-sm">
          <h2 className="text-2xl font-serif font-semibold mb-6 flex items-center gap-3">
            <span className="text-primary text-3xl">🪶</span> Essential Tips
          </h2>
          <ul className="space-y-4">
            {guide.tips.map((tip: string, i: number) => (
              <li key={i} className="flex items-start gap-4">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-bold border border-primary/20 mt-1">
                  {i + 1}
                </span>
                <span className="text-foreground pt-1">{tip}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}