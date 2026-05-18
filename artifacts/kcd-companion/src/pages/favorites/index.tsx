import { useListFavorites, useRemoveFavorite, getListFavoritesQueryKey } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Trash2, Star, Map as MapIcon, Zap, Users, BookOpen, FlaskConical, Leaf, Dices } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";

const getIcon = (type: string) => {
  switch (type.toLowerCase()) {
    case 'potion': return <FlaskConical className="h-5 w-5 text-primary" />;
    case 'horse': return <Zap className="h-5 w-5 text-primary" />;
    case 'npc': return <Users className="h-5 w-5 text-primary" />;
    case 'guide': return <BookOpen className="h-5 w-5 text-primary" />;
    case 'map_marker': return <MapIcon className="h-5 w-5 text-primary" />;
    case 'herb': return <Leaf className="h-5 w-5 text-primary" />;
    case 'die': return <Dices className="h-5 w-5 text-primary" />;
    default: return <Star className="h-5 w-5 text-primary" />;
  }
};

const getPath = (type: string, id: number) => {
  const base = type.toLowerCase() === 'map_marker' ? 'map' : type.toLowerCase() + 's';
  return type.toLowerCase() === 'map_marker' ? '/map' : `/${base}/${id}`;
};

export default function FavoritesPage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const { data: favorites, isLoading } = useListFavorites();
  const removeFavorite = useRemoveFavorite();

  const handleRemove = (id: number, name: string) => {
    removeFavorite.mutate({ id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListFavoritesQueryKey() });
        toast({ description: `Removed ${name} from favorites` });
      }
    });
  };

  if (isLoading) {
    return (
      <div className="container mx-auto p-4 md:p-8 space-y-8">
        <Skeleton className="h-12 w-48 mb-8" />
        <div className="grid gap-4">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
        </div>
      </div>
    );
  }

  // Group by entityType
  const grouped = (favorites || []).reduce((acc: Record<string, typeof favorites>, fav) => {
    if (!acc[fav.entityType]) acc[fav.entityType] = [];
    acc[fav.entityType].push(fav);
    return acc;
  }, {});

  return (
    <div className="container mx-auto p-4 md:p-8 space-y-8 animate-in fade-in duration-500 max-w-5xl">
      <div className="flex flex-col gap-2">
        <h1 className="text-4xl font-serif font-bold text-primary tracking-tight flex items-center gap-3">
          <Star className="h-8 w-8 fill-primary" /> Saved Knowledge
        </h1>
        <p className="text-muted-foreground text-lg">Your personal collection of important locations, lore, and tools.</p>
      </div>

      {!favorites || favorites.length === 0 ? (
        <div className="py-24 text-center border-2 border-dashed border-border rounded-xl bg-card/50">
          <Star className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
          <h3 className="text-xl font-serif text-foreground mb-2">No favorites yet</h3>
          <p className="text-muted-foreground">Click the star icon on any page to save it here for quick access.</p>
          <Link href="/">
            <Button variant="outline" className="mt-6 border-primary/50 text-primary hover:bg-primary/10">
              Return to Codex
            </Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-12">
          {Object.entries(grouped).map(([type, items]) => (
            <div key={type} className="space-y-4">
              <h2 className="text-2xl font-serif font-semibold text-foreground capitalize border-b border-border/50 pb-2 flex items-center gap-2">
                {getIcon(type)} {type.replace('_', ' ')}s
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {items!.map(fav => (
                  <Card key={fav.id} className="group bg-card hover:border-primary/50 transition-colors overflow-hidden">
                    <CardContent className="p-0 flex items-stretch">
                      <Link href={getPath(fav.entityType, fav.entityId)} className="flex-1 p-4 flex flex-col justify-center">
                        <span className="font-medium text-foreground group-hover:text-primary transition-colors text-lg truncate">
                          {fav.entityName}
                        </span>
                        <span className="text-xs text-muted-foreground mt-1">
                          Saved on {new Date(fav.createdAt).toLocaleDateString()}
                        </span>
                      </Link>
                      <div className="flex items-center justify-center p-4 border-l border-border/50 bg-background/50">
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                          onClick={(e) => { e.preventDefault(); handleRemove(fav.id, fav.entityName); }}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}