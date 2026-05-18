import { Star } from "lucide-react";
import { Button } from "./ui/button";
import { useListFavorites, useAddFavorite, useRemoveFavorite, getListFavoritesQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

interface FavoriteButtonProps {
  entityType: string;
  entityId: number;
  entityName: string;
  className?: string;
}

export function FavoriteButton({ entityType, entityId, entityName, className }: FavoriteButtonProps) {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { data: favorites = [] } = useListFavorites();
  
  const favorite = favorites.find(f => f.entityType === entityType && f.entityId === entityId);
  const isFavorite = !!favorite;

  const addFavorite = useAddFavorite();
  const removeFavorite = useRemoveFavorite();

  const toggleFavorite = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (isFavorite) {
      removeFavorite.mutate(
        { id: favorite.id },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: getListFavoritesQueryKey() });
            toast({ description: `Removed ${entityName} from favorites` });
          }
        }
      );
    } else {
      addFavorite.mutate(
        { data: { entityType, entityId, entityName } },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: getListFavoritesQueryKey() });
            toast({ description: `Added ${entityName} to favorites` });
          }
        }
      );
    }
  };

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggleFavorite}
      className={`text-muted-foreground hover:text-primary ${isFavorite ? "text-primary hover:text-primary/80" : ""} ${className}`}
      data-testid={`btn-favorite-${entityType}-${entityId}`}
    >
      <Star className={`h-5 w-5 ${isFavorite ? "fill-current" : ""}`} />
      <span className="sr-only">Toggle favorite</span>
    </Button>
  );
}