import { useState } from "react";
import { useListMapMarkers, useAddFavorite, getListFavoritesQueryKey } from "@workspace/api-client-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { Star } from "lucide-react";

const ICON_MAP: Record<string, string> = {
  treasure: "💰", trader: "🛒", bath: "🛁", horse_trader: "🐎",
  alchemy_table: "⚗️", grindstone: "⚙️", inn: "🍺", quest_giver: "❗",
  point_of_interest: "★", hidden_loot: "📦", herb_location: "🌿"
};

export default function MapPage() {
  const { data: markers = [] } = useListMapMarkers();
  const [activeCategories, setActiveCategories] = useState<Set<string>>(new Set(Object.keys(ICON_MAP)));
  const [scale, setScale] = useState(1);
  const [panning, setPanning] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const addFavorite = useAddFavorite();

  const toggleCategory = (cat: string) => {
    const newCats = new Set(activeCategories);
    if (newCats.has(cat)) newCats.delete(cat);
    else newCats.add(cat);
    setActiveCategories(newCats);
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX - panning.x, y: e.clientY - panning.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setPanning({ x: e.clientX - dragStart.x, y: e.clientY - dragStart.y });
  };

  const handleMouseUp = () => setIsDragging(false);

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    setScale(s => Math.min(Math.max(0.5, s - e.deltaY * 0.001), 3));
  };

  const handleSaveFavorite = (marker: any) => {
    addFavorite.mutate(
      { data: { entityType: "map_marker", entityId: marker.id, entityName: marker.name } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListFavoritesQueryKey() });
          toast({ description: "Saved to favorites!" });
        }
      }
    );
  };

  const visibleMarkers = markers.filter(m => activeCategories.has(m.category));

  return (
    <div className="flex h-[calc(100vh-4rem)] md:h-screen w-full overflow-hidden relative bg-[hsl(35_20%_18%)] dark:bg-[hsl(24_14%_9%)]">
      
      {/* Sidebar Filter Panel */}
      <div className="absolute top-4 left-4 z-20 w-48 bg-card/95 backdrop-blur border border-border rounded-lg shadow-xl p-4 hidden md:block">
        <h3 className="font-serif font-bold text-lg mb-3 border-b border-border/50 pb-2">Legend</h3>
        <div className="space-y-2 max-h-[60vh] overflow-y-auto pr-2 scrollbar-thin">
          {Object.entries(ICON_MAP).map(([cat, icon]) => {
            const count = markers.filter(m => m.category === cat).length;
            if (count === 0) return null;
            return (
              <div key={cat} className="flex items-center space-x-2">
                <Checkbox 
                  id={cat} 
                  checked={activeCategories.has(cat)} 
                  onCheckedChange={() => toggleCategory(cat)}
                  className="h-4 w-4"
                />
                <label htmlFor={cat} className="text-sm cursor-pointer select-none flex-1 truncate capitalize">
                  {icon} {cat.replace('_', ' ')}
                </label>
                <span className="text-[10px] text-muted-foreground">{count}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Map Area */}
      <div 
        className="w-full h-full cursor-grab active:cursor-grabbing"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onWheel={handleWheel}
      >
        <div 
          className="absolute inset-0 transition-transform duration-75 origin-center will-change-transform"
          style={{ 
            transform: `translate(${panning.x}px, ${panning.y}px) scale(${scale})`,
            backgroundImage: `linear-gradient(to right, rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.05) 1px, transparent 1px)`,
            backgroundSize: `100px 100px`
          }}
        >
          {/* Base Map Layer Simulation */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[2000px] h-[2000px] bg-gradient-to-br from-transparent to-black/20 pointer-events-none rounded-full blur-3xl opacity-50" />

          {/* Markers */}
          {visibleMarkers.map(marker => (
            <Popover key={marker.id}>
              <PopoverTrigger asChild>
                <button 
                  className="absolute w-8 h-8 -ml-4 -mt-4 flex items-center justify-center text-xl hover:scale-125 transition-transform z-10 filter drop-shadow-md"
                  style={{ left: `${marker.x}%`, top: `${marker.y}%` }}
                  title={marker.name}
                >
                  {ICON_MAP[marker.category] || "📍"}
                </button>
              </PopoverTrigger>
              <PopoverContent className="w-64 p-4 shadow-xl border-primary/20 bg-card/95 backdrop-blur z-50">
                <div className="space-y-2">
                  <div className="flex items-start justify-between">
                    <h4 className="font-serif font-bold text-lg leading-tight pr-4">{marker.name}</h4>
                    <span className="text-lg">{ICON_MAP[marker.category]}</span>
                  </div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wide border-b border-border/50 pb-2">
                    {marker.category.replace('_', ' ')} • {marker.region}
                  </p>
                  <p className="text-sm text-foreground/90 py-1">{marker.description}</p>
                  <Button 
                    size="sm" 
                    variant="outline" 
                    className="w-full mt-2 gap-2 bg-background/50 hover:bg-primary hover:text-primary-foreground transition-colors"
                    onClick={() => handleSaveFavorite(marker)}
                  >
                    <Star className="h-3 w-3" /> Save Location
                  </Button>
                </div>
              </PopoverContent>
            </Popover>
          ))}
        </div>
      </div>

      {/* Zoom Controls */}
      <div className="absolute bottom-6 right-6 md:bottom-8 md:right-8 flex flex-col gap-2 z-20">
        <Button variant="secondary" size="icon" className="h-10 w-10 shadow-lg border-border" onClick={() => setScale(s => Math.min(s + 0.2, 3))}>+</Button>
        <Button variant="secondary" size="icon" className="h-10 w-10 shadow-lg border-border" onClick={() => setScale(s => Math.max(s - 0.2, 0.5))}>-</Button>
        <Button variant="secondary" size="icon" className="h-10 w-10 shadow-lg border-border mt-2 text-xs font-mono" onClick={() => { setScale(1); setPanning({x:0, y:0}); }}>RST</Button>
      </div>
    </div>
  );
}