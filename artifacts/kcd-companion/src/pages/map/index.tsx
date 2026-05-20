import { useState } from "react";
import { useListMapMarkers, useAddFavorite, getListFavoritesQueryKey } from "@workspace/api-client-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { Star, Shield, Zap, ShoppingBag, MapPin, Target } from "lucide-react";

const ICON_MAP: Record<string, string> = {
  treasure: "💰",
  trader: "🛒",
  bath: "🛁",
  horse_trader: "🐎",
  alchemy_table: "⚗️",
  grindstone: "⚙️",
  inn: "🍺",
  quest_giver: "❗",
  point_of_interest: "★",
  hidden_loot: "📦",
  herb_location: "🌿",
  archery_range: "🏹",
  hunting_ground: "🦌",
  tournament: "⚔️",
};

const CATEGORY_LABELS: Record<string, string> = {
  treasure: "Treasure",
  trader: "Trader",
  bath: "Bathhouse",
  horse_trader: "Horse Trader",
  alchemy_table: "Alchemy Table",
  grindstone: "Grindstone",
  inn: "Inn",
  quest_giver: "Quest Giver",
  point_of_interest: "Point of Interest",
  hidden_loot: "Hidden Loot",
  herb_location: "Herb Location",
  archery_range: "Archery Range",
  hunting_ground: "Hunting Ground",
  tournament: "Tournament",
};

type SettlementType = "town" | "castle" | "village" | "ruins" | "farm" | "monastery";

interface Settlement {
  id: string;
  name: string;
  x: number;
  y: number;
  type: SettlementType;
  danger: string;
  pop: string;
  services: string[];
  fastTravel: boolean;
  description: string;
}

const SETTLEMENTS: Settlement[] = [
  { id: "rattay", name: "Rattay", x: 42.5, y: 58.2, type: "town", danger: "Low", pop: "Large", services: ["Apothecary", "Armourer", "Tavern", "Bathhouse", "Combat Trainer"], fastTravel: true, description: "The main town of the region. Seat of Lord Radzig Kobyla and Captain Bernard. All essential services available." },
  { id: "talmberg", name: "Talmberg", x: 28.3, y: 41.5, type: "castle", danger: "Low", pop: "Medium", services: ["Castle Keep", "Stables", "Smithy", "Inn"], fastTravel: true, description: "Castle of Sir Divish of Talmberg. Henry takes refuge here after the Skalitz massacre. Excellent vantage point for the region." },
  { id: "sasau", name: "Sasau", x: 68.2, y: 35.8, type: "town", danger: "Low", pop: "Medium", services: ["Monastery", "Bathhouse", "Market", "Alchemy Bench"], fastTravel: true, description: "A working town surrounding the famous Benedictine monastery. Brother Nicodemus teaches alchemy here." },
  { id: "skalitz", name: "Skalitz", x: 75.6, y: 22.4, type: "ruins", danger: "High", pop: "None (Bandits)", services: [], fastTravel: false, description: "Henry's ruined hometown. Razed by Sigismund's forces during the prologue. Bandits now occupy the ruins — several treasure chests hidden within." },
  { id: "ledetchko", name: "Ledetchko", x: 33.7, y: 29.4, type: "village", danger: "Low", pop: "Small", services: ["Horse Trader", "Merchant"], fastTravel: true, description: "A quiet village in the north. Has a good horse trader and a general merchant. Peaceful area for early exploration." },
  { id: "merhojed", name: "Merhojed", x: 72.1, y: 52.3, type: "village", danger: "Medium", pop: "Small", services: ["Horse Trader (Zora)"], fastTravel: true, description: "A farming village that becomes the centre of the plague questline. Home to Zora the horse trader — sells quality warhorses." },
  { id: "uzhitz", name: "Uzhitz", x: 59.3, y: 44.1, type: "village", danger: "Low", pop: "Small", services: ["Stable", "Inn", "Church"], fastTravel: true, description: "Small village with a church and stable. Excellent herb-hunting in the surrounding forest. Quiet approach to eastern regions." },
  { id: "neuhof", name: "Neuhof", x: 55.4, y: 48.7, type: "farm", danger: "Low", pop: "Small", services: ["Horse Stud Farm", "Stables", "Blacksmith"], fastTravel: true, description: "The finest horse breeding operation in Bohemia. Sells the best mounts — Epona, Rocinante, and Al-Buraq. Scene of an early main quest." },
  { id: "pribyslavitz", name: "Pribyslavitz", x: 83.5, y: 31.2, type: "ruins", danger: "Very High", pop: "Bandits", services: [], fastTravel: false, description: "A ruined village occupied by heavily armed bandits. Key location for the Nest of Vipers main quest. Do not approach until ready for serious combat." },
  { id: "monastery", name: "Monastery", x: 68.5, y: 36.8, type: "monastery", danger: "None", pop: "Monks", services: ["Alchemy Bench", "Hospital", "Library", "Confession"], fastTravel: false, description: "The Sasau Benedictine Monastery. Brother Nicodemus here teaches alchemy and is a key quest giver. Excellent alchemy bench — free with good standing." },
];

const REGIONS = [
  { name: "Rattay District", x: 32, y: 72, rotate: -5 },
  { name: "Talmberg Highlands", x: 15, y: 32, rotate: -8 },
  { name: "Sasau Valley", x: 58, y: 22, rotate: 3 },
  { name: "Eastern Borderlands", x: 72, y: 15, rotate: 5 },
  { name: "Neuhof Plains", x: 52, y: 60, rotate: -3 },
];

const DANGER_COLORS: Record<string, string> = {
  "None": "text-emerald-500",
  "Low": "text-green-500",
  "Medium": "text-yellow-500",
  "High": "text-orange-500",
  "Very High": "text-red-500",
};

const SETTLEMENT_SIZES: Record<SettlementType, { dot: string; label: string; ring: string }> = {
  town:      { dot: "w-4 h-4 bg-amber-500 border-2 border-amber-300", label: "text-sm font-bold", ring: "ring-2 ring-amber-400/30" },
  castle:    { dot: "w-4 h-4 bg-orange-600 border-2 border-orange-300 rotate-45", label: "text-sm font-bold", ring: "ring-2 ring-orange-500/30" },
  village:   { dot: "w-3 h-3 bg-stone-400 border border-stone-200", label: "text-xs font-semibold", ring: "" },
  ruins:     { dot: "w-3 h-3 bg-stone-600 border border-stone-400 opacity-70", label: "text-xs italic opacity-70", ring: "" },
  farm:      { dot: "w-3 h-3 bg-lime-600 border border-lime-400", label: "text-xs font-semibold", ring: "" },
  monastery: { dot: "w-3 h-3 bg-purple-600 border border-purple-300", label: "text-xs font-semibold", ring: "" },
};

function SettlementMarker({ s }: { s: Settlement }) {
  const sizes = SETTLEMENT_SIZES[s.type];
  const dangerColor = DANGER_COLORS[s.danger] || "text-muted-foreground";

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          className="absolute flex flex-col items-center group z-20 cursor-pointer"
          style={{ left: `${s.x}%`, top: `${s.y}%`, transform: "translate(-50%, -50%)" }}
          title={s.name}
        >
          <div className={`${sizes.dot} ${sizes.ring} rounded-sm group-hover:scale-125 transition-transform shadow-lg`} />
          <span
            className={`font-serif ${sizes.label} text-foreground/90 group-hover:text-primary transition-colors whitespace-nowrap mt-1 drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)] tracking-wide`}
            style={{ textShadow: "0 1px 4px rgba(0,0,0,0.9), 0 0 8px rgba(0,0,0,0.8)" }}
          >
            {s.name}
          </span>
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-72 p-0 shadow-2xl border-border bg-card/98 backdrop-blur z-50 overflow-hidden">
        <div className="bg-primary/10 border-b border-border px-4 py-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h4 className="font-serif font-bold text-lg leading-tight">{s.name}</h4>
              <p className="text-xs text-muted-foreground uppercase tracking-widest mt-0.5 capitalize">{s.type}</p>
            </div>
            <MapPin className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
          </div>
        </div>
        <div className="p-4 space-y-3">
          <p className="text-sm text-foreground/90 leading-relaxed">{s.description}</p>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="flex items-center gap-1.5">
              <Shield className="h-3 w-3 text-muted-foreground" />
              <span className="text-muted-foreground">Danger:</span>
              <span className={`font-semibold ${dangerColor}`}>{s.danger}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Zap className="h-3 w-3 text-muted-foreground" />
              <span className="text-muted-foreground">Fast Travel:</span>
              <span className={s.fastTravel ? "text-emerald-500 font-semibold" : "text-muted-foreground"}>{s.fastTravel ? "Yes" : "No"}</span>
            </div>
          </div>
          {s.services.length > 0 && (
            <div>
              <div className="flex items-center gap-1.5 mb-1.5">
                <ShoppingBag className="h-3 w-3 text-muted-foreground" />
                <span className="text-xs text-muted-foreground uppercase tracking-wide">Services</span>
              </div>
              <div className="flex flex-wrap gap-1">
                {s.services.map(svc => (
                  <Badge key={svc} variant="secondary" className="text-[10px] px-1.5 py-0">{svc}</Badge>
                ))}
              </div>
            </div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}

export default function MapPage() {
  const { data: markers = [] } = useListMapMarkers();
  const [activeCategories, setActiveCategories] = useState<Set<string>>(new Set(Object.keys(ICON_MAP)));
  const [showSettlements, setShowSettlements] = useState(true);
  const [showRegions, setShowRegions] = useState(true);
  const [scale, setScale] = useState(1);
  const [panning, setPanning] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [searchQuery, setSearchQuery] = useState("");

  const { toast } = useToast();
  const queryClient = useQueryClient();
  const addFavorite = useAddFavorite();

  const toggleCategory = (cat: string) => {
    setActiveCategories(prev => {
      const next = new Set(prev);
      if (next.has(cat)) next.delete(cat); else next.add(cat);
      return next;
    });
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest("[data-popover-trigger]")) return;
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
    setScale(s => Math.min(Math.max(0.4, s - e.deltaY * 0.001), 4));
  };

  const handleSaveFavorite = (marker: { id: number; name: string }) => {
    addFavorite.mutate(
      { data: { entityType: "map_marker", entityId: marker.id, entityName: marker.name } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListFavoritesQueryKey() });
          toast({ description: `${marker.name} saved to favorites!` });
        },
      }
    );
  };

  const allCategories = [...new Set(markers.map(m => m.category))].sort();
  const visibleMarkers = markers.filter(m => {
    if (!activeCategories.has(m.category)) return false;
    if (searchQuery.length > 1 && !m.name.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="flex h-[calc(100vh-4rem)] md:h-screen w-full overflow-hidden relative select-none">

      {/* Legend & Filter Panel */}
      <div className="absolute top-3 left-3 z-30 w-52 bg-card/96 backdrop-blur-sm border border-border rounded-lg shadow-2xl overflow-hidden hidden md:block">
        <div className="bg-primary/10 border-b border-border px-3 py-2.5">
          <h3 className="font-serif font-bold text-base tracking-wide">Map Legend</h3>
        </div>

        {/* Search */}
        <div className="px-3 py-2 border-b border-border/50">
          <input
            type="text"
            placeholder="Search locations..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full text-xs bg-background border border-input rounded px-2 py-1.5 focus:outline-none focus:ring-1 focus:ring-primary placeholder:text-muted-foreground"
          />
        </div>

        {/* Overlays */}
        <div className="px-3 py-2 border-b border-border/40 space-y-1.5">
          <p className="text-[10px] uppercase tracking-widest text-muted-foreground mb-1">Overlays</p>
          <div className="flex items-center gap-2">
            <Checkbox id="ov-settlements" checked={showSettlements} onCheckedChange={v => setShowSettlements(!!v)} className="h-3.5 w-3.5" />
            <label htmlFor="ov-settlements" className="text-xs cursor-pointer">City & Town Labels</label>
          </div>
          <div className="flex items-center gap-2">
            <Checkbox id="ov-regions" checked={showRegions} onCheckedChange={v => setShowRegions(!!v)} className="h-3.5 w-3.5" />
            <label htmlFor="ov-regions" className="text-xs cursor-pointer">Region Names</label>
          </div>
        </div>

        {/* Category Filters */}
        <div className="px-3 py-2 max-h-[45vh] overflow-y-auto">
          <p className="text-[10px] uppercase tracking-widest text-muted-foreground mb-2">Markers</p>
          <div className="space-y-1.5">
            {allCategories.map(cat => {
              const count = markers.filter(m => m.category === cat).length;
              return (
                <div key={cat} className="flex items-center gap-2">
                  <Checkbox
                    id={`cat-${cat}`}
                    checked={activeCategories.has(cat)}
                    onCheckedChange={() => toggleCategory(cat)}
                    className="h-3.5 w-3.5"
                  />
                  <label htmlFor={`cat-${cat}`} className="text-xs cursor-pointer flex-1 truncate">
                    {ICON_MAP[cat] || "📍"} {CATEGORY_LABELS[cat] || cat}
                  </label>
                  <span className="text-[10px] text-muted-foreground tabular-nums">{count}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Settlement Legend */}
        <div className="px-3 py-2 border-t border-border/40">
          <p className="text-[10px] uppercase tracking-widest text-muted-foreground mb-1.5">Settlements</p>
          <div className="grid grid-cols-2 gap-x-2 gap-y-1">
            {(["town","castle","village","ruins","farm","monastery"] as SettlementType[]).map(t => (
              <div key={t} className="flex items-center gap-1.5">
                <div className={`${SETTLEMENT_SIZES[t].dot} rounded-sm flex-shrink-0`} style={{ width: 10, height: 10 }} />
                <span className="text-[10px] capitalize text-muted-foreground">{t}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Map Canvas */}
      <div
        className={`w-full h-full ${isDragging ? "cursor-grabbing" : "cursor-grab"}`}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onWheel={handleWheel}
      >
        <div
          className="absolute inset-0 will-change-transform"
          style={{
            transform: `translate(${panning.x}px, ${panning.y}px) scale(${scale})`,
            transformOrigin: "center center",
            transition: isDragging ? "none" : "transform 0.05s ease-out",
          }}
        >
          {/* Parchment map background image */}
          <img
            src="/images/heroes/map-bg.png"
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover pointer-events-none"
            style={{ opacity: 0.18 }}
            onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
          />

          {/* Terrain Background */}
          <div
            className="absolute inset-0"
            style={{
              background: `
                radial-gradient(ellipse 55% 35% at 28% 38%, rgba(40,75,35,0.28) 0%, transparent 100%),
                radial-gradient(ellipse 45% 40% at 72% 30%, rgba(35,70,30,0.25) 0%, transparent 100%),
                radial-gradient(ellipse 80% 20% at 50% 8%, rgba(90,75,55,0.45) 0%, transparent 100%),
                radial-gradient(ellipse 70% 55% at 50% 62%, rgba(165,148,95,0.12) 0%, transparent 100%),
                radial-gradient(ellipse 30% 25% at 85% 25%, rgba(90,75,55,0.35) 0%, transparent 100%),
                hsl(30 18% 13%)
              `,
            }}
          />

          {/* Grid overlay */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              backgroundImage: `
                linear-gradient(to right, rgba(255,255,255,0.04) 1px, transparent 1px),
                linear-gradient(to bottom, rgba(255,255,255,0.04) 1px, transparent 1px)
              `,
              backgroundSize: "80px 80px",
            }}
          />

          {/* SVG layer: rivers + terrain contours */}
          <svg
            className="absolute inset-0 w-full h-full pointer-events-none"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
          >
            {/* Sázava River — main river flowing roughly NW to SE */}
            <path
              d="M 28 10 C 32 20, 35 30, 38 42 C 40 50, 42 56, 43 62 C 44 68, 46 75, 50 82"
              stroke="rgba(80,130,200,0.45)"
              strokeWidth="0.6"
              fill="none"
              strokeLinecap="round"
            />
            {/* Rattay tributary */}
            <path
              d="M 43 62 C 46 62, 52 63, 58 61"
              stroke="rgba(80,130,200,0.35)"
              strokeWidth="0.35"
              fill="none"
              strokeLinecap="round"
            />
            {/* River label */}
            <text
              fontSize="1.6"
              fill="rgba(100,160,220,0.55)"
              fontStyle="italic"
            >
              <textPath href="#sazava-path" startOffset="20%">Sázava</textPath>
            </text>
            <path id="sazava-path" d="M 28 10 C 32 20, 35 30, 38 42 C 40 50, 42 56, 43 62 C 44 68, 46 75, 50 82" fill="none" />

            {/* Northern mountain range marks */}
            <path d="M 60 8 L 63 4 L 66 8" stroke="rgba(200,180,140,0.3)" strokeWidth="0.4" fill="rgba(200,180,140,0.08)" />
            <path d="M 65 7 L 68 3 L 71 7" stroke="rgba(200,180,140,0.3)" strokeWidth="0.4" fill="rgba(200,180,140,0.08)" />
            <path d="M 70 9 L 73 5 L 76 9" stroke="rgba(200,180,140,0.3)" strokeWidth="0.4" fill="rgba(200,180,140,0.08)" />
            <path d="M 75 8 L 78 4 L 81 8" stroke="rgba(200,180,140,0.3)" strokeWidth="0.4" fill="rgba(200,180,140,0.08)" />

            {/* Forest dots — Talmberg forest */}
            {[[24,36],[22,39],[26,34],[23,43],[27,40]].map(([fx,fy],i) => (
              <circle key={i} cx={fx} cy={fy} r="1.2" fill="rgba(40,80,35,0.35)" />
            ))}
            {/* Forest dots — Sasau forest */}
            {[[64,28],[62,32],[66,30],[65,26],[68,32]].map(([fx,fy],i) => (
              <circle key={i} cx={fx} cy={fy} r="1.1" fill="rgba(40,80,35,0.3)" />
            ))}
          </svg>

          {/* Region labels — large faint background text */}
          {showRegions && REGIONS.map(r => (
            <div
              key={r.name}
              className="absolute pointer-events-none"
              style={{
                left: `${r.x}%`,
                top: `${r.y}%`,
                transform: `translate(-50%, -50%) rotate(${r.rotate}deg)`,
              }}
            >
              <span
                className="font-serif text-2xl tracking-[0.35em] uppercase whitespace-nowrap select-none"
                style={{
                  color: "rgba(200,180,130,0.14)",
                  letterSpacing: "0.4em",
                  textShadow: "none",
                }}
              >
                {r.name}
              </span>
            </div>
          ))}

          {/* Settlement markers with labels */}
          {showSettlements && SETTLEMENTS.map(s => (
            <SettlementMarker key={s.id} s={s} />
          ))}

          {/* DB Markers */}
          {visibleMarkers.map(marker => (
            <Popover key={marker.id}>
              <PopoverTrigger asChild>
                <button
                  data-popover-trigger
                  className="absolute flex items-center justify-center w-8 h-8 -ml-4 -mt-4 text-xl hover:scale-125 transition-transform z-10 filter drop-shadow-md"
                  style={{ left: `${marker.x}%`, top: `${marker.y}%` }}
                >
                  <span className="pointer-events-none">{ICON_MAP[marker.category] || "📍"}</span>
                </button>
              </PopoverTrigger>
              <PopoverContent className="w-72 p-0 shadow-2xl border-border bg-card/98 backdrop-blur z-50 overflow-hidden">
                <div className="bg-primary/10 border-b border-border px-4 py-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="font-serif font-bold text-base leading-tight">{marker.name}</h4>
                      <p className="text-[10px] text-muted-foreground uppercase tracking-widest mt-0.5">
                        {CATEGORY_LABELS[marker.category] || marker.category} · {marker.region}
                      </p>
                    </div>
                    <span className="text-xl leading-none flex-shrink-0">{ICON_MAP[marker.category]}</span>
                  </div>
                </div>
                <div className="p-4 space-y-3">
                  <p className="text-sm text-foreground/90 leading-relaxed">{marker.description}</p>
                  <Button
                    size="sm"
                    variant="outline"
                    className="w-full gap-2 hover:bg-primary hover:text-primary-foreground transition-colors"
                    onClick={() => handleSaveFavorite(marker)}
                  >
                    <Star className="h-3.5 w-3.5" /> Save to Favorites
                  </Button>
                </div>
              </PopoverContent>
            </Popover>
          ))}
        </div>
      </div>

      {/* Zoom Controls */}
      <div className="absolute bottom-6 right-6 flex flex-col gap-2 z-20">
        <Button
          variant="secondary"
          size="icon"
          className="h-10 w-10 shadow-lg border-border text-lg font-bold"
          onClick={() => setScale(s => Math.min(s + 0.25, 4))}
          title="Zoom in"
        >
          +
        </Button>
        <Button
          variant="secondary"
          size="icon"
          className="h-10 w-10 shadow-lg border-border text-lg font-bold"
          onClick={() => setScale(s => Math.max(s - 0.25, 0.4))}
          title="Zoom out"
        >
          −
        </Button>
        <Button
          variant="secondary"
          size="icon"
          className="h-10 w-10 shadow-lg border-border mt-1"
          title="Reset view"
          onClick={() => { setScale(1); setPanning({ x: 0, y: 0 }); }}
        >
          <Target className="h-4 w-4" />
        </Button>
      </div>

      {/* Scale indicator */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 hidden md:block">
        <div className="bg-card/80 backdrop-blur border border-border rounded px-3 py-1 flex items-center gap-3">
          <div className="w-16 h-0.5 bg-foreground/40" />
          <span className="text-[10px] text-muted-foreground font-mono">~ 5 km</span>
          <div className="w-16 h-0.5 bg-foreground/40" />
        </div>
      </div>
    </div>
  );
}
