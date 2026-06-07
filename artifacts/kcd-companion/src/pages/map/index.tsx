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
  mine: "⛏️",
  church: "⛪",
  camp: "🏕️",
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
  mine: "Silver Mine",
  church: "Church / Monastery",
  camp: "Camp",
};

type SettlementType = "town" | "city" | "castle" | "village" | "ruins" | "farm" | "monastery";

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
  {
    id: "kuttenberg", name: "Kuttenberg", x: 71.5, y: 48.2, type: "city",
    danger: "Low", pop: "Very Large",
    services: ["Armourer", "Apothecary", "Cathedral", "Bathhouse", "Silver Exchange", "Combat Trainer", "Alchemy Bench", "Tavern"],
    fastTravel: true,
    description: "The royal mining city of Kutná Hora — seat of wealth and silver in Bohemia. Home to St. Barbara's Cathedral and the Royal Mint. A labyrinth of politics, guilds, and buried treasure.",
  },
  {
    id: "trosky", name: "Trosky Castle", x: 18.5, y: 21.8, type: "castle",
    danger: "Low", pop: "Small",
    services: ["Castle Keep", "Stables", "Armourer", "Tavern"],
    fastTravel: true,
    description: "Iconic twin-towered volcanic ruin and seat of Hans Capon. The two towers — Baba and Panna — overlook the entire Bohemian Highlands. Henry and Hans begin their journey here.",
  },
  {
    id: "bohdanec", name: "Bohdaneč", x: 36.2, y: 36.8, type: "town",
    danger: "Low", pop: "Medium",
    services: ["Apothecary", "Smithy", "Inn", "Bathhouse", "Merchant", "Combat Trainer"],
    fastTravel: true,
    description: "A prosperous market town midway between Trosky and Kuttenberg. Sir Bernard trains here. Well-stocked shops and a busy weekly market.",
  },
  {
    id: "caslavsky-dvur", name: "Čáslavský Dvůr", x: 46.8, y: 28.4, type: "farm",
    danger: "Low", pop: "Small",
    services: ["Horse Stud Farm", "Stables", "Smithy"],
    fastTravel: true,
    description: "Hans Capon's ancestral estate north of Bohdaneč. Finest horse breeding in the region — source of top-tier mounts. Henry visits frequently on Capon's business.",
  },
  {
    id: "zasmuky", name: "Zásmuky", x: 51.3, y: 43.6, type: "village",
    danger: "Low", pop: "Small",
    services: ["Inn", "Merchant", "Church"],
    fastTravel: true,
    description: "A quiet village on the road to Kuttenberg. Good staging point for the journey east. The local inn serves excellent stew.",
  },
  {
    id: "malesov", name: "Malešov", x: 58.4, y: 54.1, type: "village",
    danger: "Medium", pop: "Small",
    services: ["Blacksmith", "Horse Trader"],
    fastTravel: true,
    description: "Site of a fierce skirmish during the campaign. The village blacksmith deals in battle-salvaged equipment at fair prices. Hussite sympathies run quietly here.",
  },
  {
    id: "semine", name: "Semine", x: 29.8, y: 49.5, type: "village",
    danger: "Low", pop: "Small",
    services: ["Inn", "Trader"],
    fastTravel: true,
    description: "Small village in the Bohemian highlands south of Trosky. Good herb-hunting in the surrounding oak forest. Peaceful area rarely troubled by bandits.",
  },
  {
    id: "uhlire-janovice", name: "Uhlíře Janovice", x: 63.5, y: 36.2, type: "village",
    danger: "Low", pop: "Small",
    services: ["Church", "Stable", "Inn"],
    fastTravel: true,
    description: "A charcoal-burners' village on the road to Kuttenberg. The church has an excellent herb garden. A good rest stop before the city.",
  },
  {
    id: "kolin", name: "Kolín", x: 82.5, y: 28.3, type: "town",
    danger: "Low", pop: "Large",
    services: ["Market", "Apothecary", "Armourer", "Horse Trader", "Tavern"],
    fastTravel: true,
    description: "A major river town on the Elbe. Important trade hub for goods moving between Kuttenberg and Prague. Busy docks and competitive merchants.",
  },
  {
    id: "skrivan", name: "Skřivaň", x: 65.2, y: 62.4, type: "farm",
    danger: "Low", pop: "Very Small",
    services: ["Stable"],
    fastTravel: false,
    description: "A remote farmstead south of Kuttenberg, used as a discreet meeting place by couriers and scouts. Small stable keeps fast horses.",
  },
  {
    id: "monastery-sedlec", name: "Sedlec Monastery", x: 74.8, y: 39.5, type: "monastery",
    danger: "None", pop: "Monks",
    services: ["Alchemy Bench", "Hospital", "Library", "Confession", "Herbalist"],
    fastTravel: false,
    description: "The Cistercian monastery north of Kuttenberg, famous for its bone ossuary. Master Gregor teaches advanced alchemy here. The herb garden is exceptional.",
  },
  {
    id: "highland-camp", name: "Bandit Camp", x: 24.5, y: 58.2, type: "ruins",
    danger: "Very High", pop: "Bandits",
    services: [],
    fastTravel: false,
    description: "A fortified bandit encampment in the highland forest south of Trosky. Well-armed mercenaries — approach with a full party or at night with stealth.",
  },
];

const REGIONS = [
  { name: "Trosky Highlands",     x: 12,  y: 42,  rotate: -8 },
  { name: "Bohemian Midlands",    x: 40,  y: 65,  rotate: -4 },
  { name: "Kuttenberg District",  x: 68,  y: 72,  rotate: 3  },
  { name: "Elbe Valley",          x: 55,  y: 12,  rotate: 0  },
  { name: "Czech-Moravian Border",x: 85,  y: 65,  rotate: 5  },
];

const DANGER_COLORS: Record<string, string> = {
  "None":      "text-emerald-500",
  "Low":       "text-green-500",
  "Medium":    "text-yellow-500",
  "High":      "text-orange-500",
  "Very High": "text-red-500",
};

const SETTLEMENT_SIZES: Record<SettlementType, { dot: string; label: string; ring: string }> = {
  city:      { dot: "w-5 h-5 bg-amber-400 border-2 border-amber-200", label: "text-base font-bold", ring: "ring-2 ring-amber-400/40" },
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
          <p className="text-[10px] text-muted-foreground mt-0.5">Kingdom Come: Deliverance II</p>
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
        <div className="px-3 py-2 max-h-[40vh] overflow-y-auto">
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
            {(["city","town","castle","village","ruins","farm","monastery"] as SettlementType[]).map(t => (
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

          {/* Terrain Background — KCD2 palette: highlands NW, farmland centre, city/river E */}
          <div
            className="absolute inset-0"
            style={{
              background: `
                radial-gradient(ellipse 40% 35% at 18% 25%, rgba(60,90,50,0.32) 0%, transparent 100%),
                radial-gradient(ellipse 35% 30% at 12% 55%, rgba(50,75,40,0.28) 0%, transparent 100%),
                radial-gradient(ellipse 55% 40% at 45% 50%, rgba(165,148,95,0.10) 0%, transparent 100%),
                radial-gradient(ellipse 45% 35% at 72% 48%, rgba(140,120,75,0.15) 0%, transparent 100%),
                radial-gradient(ellipse 70% 15% at 55% 8%,  rgba(80,120,170,0.22) 0%, transparent 100%),
                radial-gradient(ellipse 30% 20% at 82% 28%, rgba(90,130,180,0.18) 0%, transparent 100%),
                hsl(30 18% 13%)
              `,
            }}
          />

          {/* Grid overlay */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              backgroundImage: `
                linear-gradient(to right, rgba(255,255,255,0.035) 1px, transparent 1px),
                linear-gradient(to bottom, rgba(255,255,255,0.035) 1px, transparent 1px)
              `,
              backgroundSize: "80px 80px",
            }}
          />

          {/* SVG layer: rivers, roads, terrain */}
          <svg
            className="absolute inset-0 w-full h-full pointer-events-none"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
          >
            {/* Elbe (Labe) — major river flowing W to E across the north */}
            <path
              d="M 5 18 C 15 16, 28 14, 40 15 C 52 16, 62 17, 72 19 C 80 21, 88 24, 95 22"
              stroke="rgba(80,130,200,0.50)"
              strokeWidth="0.8"
              fill="none"
              strokeLinecap="round"
            />
            <text fontSize="1.7" fill="rgba(100,160,220,0.55)" fontStyle="italic">
              <textPath href="#elbe-path" startOffset="30%">Labe (Elbe)</textPath>
            </text>
            <path id="elbe-path" d="M 5 18 C 15 16, 28 14, 40 15 C 52 16, 62 17, 72 19 C 80 21, 88 24, 95 22" fill="none" />

            {/* Vrchlice river — flows through Kuttenberg N to S */}
            <path
              d="M 72 19 C 72 28, 71 38, 71 48 C 71 55, 71.5 62, 72 70"
              stroke="rgba(80,130,200,0.38)"
              strokeWidth="0.45"
              fill="none"
              strokeLinecap="round"
            />
            <text fontSize="1.4" fill="rgba(100,160,220,0.45)" fontStyle="italic">
              <textPath href="#vrchlice-path" startOffset="15%">Vrchlice</textPath>
            </text>
            <path id="vrchlice-path" d="M 72 19 C 72 28, 71 38, 71 48 C 71 55, 71.5 62, 72 70" fill="none" />

            {/* Doubrava river — west of Kuttenberg */}
            <path
              d="M 58 14 C 58 22, 57 32, 56 42 C 55 52, 55 60, 56 70"
              stroke="rgba(80,130,200,0.30)"
              strokeWidth="0.35"
              fill="none"
              strokeLinecap="round"
            />

            {/* Highland mountain marks — NW near Trosky */}
            <path d="M 8  18 L 11 12 L 14 18" stroke="rgba(200,180,140,0.32)" strokeWidth="0.4" fill="rgba(200,180,140,0.08)" />
            <path d="M 13 16 L 16 10 L 19 16" stroke="rgba(200,180,140,0.32)" strokeWidth="0.4" fill="rgba(200,180,140,0.08)" />
            <path d="M 6  25 L 9  19 L 12 25" stroke="rgba(200,180,140,0.28)" strokeWidth="0.4" fill="rgba(200,180,140,0.07)" />

            {/* Forest dots — Trosky highland forest */}
            {[[14,35],[12,40],[16,38],[10,45],[18,42],[14,48]].map(([fx,fy],i) => (
              <circle key={`tf${i}`} cx={fx} cy={fy} r="1.3" fill="rgba(40,80,35,0.38)" />
            ))}
            {/* Forest dots — south of Bohdaneč */}
            {[[32,52],[30,56],[35,54],[28,60],[33,60]].map(([fx,fy],i) => (
              <circle key={`bf${i}`} cx={fx} cy={fy} r="1.1" fill="rgba(40,80,35,0.30)" />
            ))}
            {/* Forest dots — Highlands south */}
            {[[20,65],[24,68],[18,72],[22,74]].map(([fx,fy],i) => (
              <circle key={`hf${i}`} cx={fx} cy={fy} r="1.2" fill="rgba(40,80,35,0.28)" />
            ))}

            {/* Road: Trosky → Bohdaneč → Kuttenberg (dashed) */}
            <path
              d="M 18 22 C 25 28, 30 32, 36 37 C 42 42, 48 44, 56 46 C 63 47, 67 47, 71 48"
              stroke="rgba(200,170,100,0.20)"
              strokeWidth="0.5"
              fill="none"
              strokeDasharray="2,2"
              strokeLinecap="round"
            />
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
                style={{ color: "rgba(200,180,130,0.13)", letterSpacing: "0.4em" }}
              >
                {r.name}
              </span>
            </div>
          ))}

          {/* Settlement markers */}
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
        <Button variant="secondary" size="icon" className="h-10 w-10 shadow-lg border-border text-lg font-bold"
          onClick={() => setScale(s => Math.min(s + 0.25, 4))} title="Zoom in">+</Button>
        <Button variant="secondary" size="icon" className="h-10 w-10 shadow-lg border-border text-lg font-bold"
          onClick={() => setScale(s => Math.max(s - 0.25, 0.4))} title="Zoom out">−</Button>
        <Button variant="secondary" size="icon" className="h-10 w-10 shadow-lg border-border mt-1" title="Reset view"
          onClick={() => { setScale(1); setPanning({ x: 0, y: 0 }); }}>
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
