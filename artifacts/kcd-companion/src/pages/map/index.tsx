import { useState, useRef, useEffect, useCallback } from "react";
import { useListMapMarkers, useAddFavorite, getListFavoritesQueryKey } from "@workspace/api-client-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { Star, Shield, Zap, ShoppingBag, MapPin, Target, Plus, Minus } from "lucide-react";
import kcdMapBg from "@assets/IMG_0095_1780882028088.webp";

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
  { name: "Trosky Highlands",      x: 12,  y: 42,  rotate: -8 },
  { name: "Bohemian Midlands",     x: 40,  y: 65,  rotate: -4 },
  { name: "Kuttenberg District",   x: 68,  y: 72,  rotate: 3  },
  { name: "Elbe Valley",           x: 55,  y: 12,  rotate: 0  },
  { name: "Czech-Moravian Border", x: 85,  y: 65,  rotate: 5  },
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

function SettlementMarker({ s, onPointerDown }: { s: Settlement; onPointerDown: (e: React.PointerEvent) => void }) {
  const sizes = SETTLEMENT_SIZES[s.type];
  const dangerColor = DANGER_COLORS[s.danger] || "text-muted-foreground";

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          className="absolute flex flex-col items-center group z-20 cursor-pointer"
          style={{ left: `${s.x}%`, top: `${s.y}%`, transform: "translate(-50%, -50%)" }}
          title={s.name}
          onPointerDown={onPointerDown}
        >
          <div className={`${sizes.dot} ${sizes.ring} rounded-sm group-hover:scale-125 transition-transform shadow-lg`} />
          <span
            className={`font-serif ${sizes.label} text-white group-hover:text-amber-300 transition-colors whitespace-nowrap mt-1 tracking-wide`}
            style={{ textShadow: "0 1px 4px rgba(0,0,0,0.95), 0 0 10px rgba(0,0,0,1)" }}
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
  const [searchQuery, setSearchQuery] = useState("");
  const [scaleState, setScaleState] = useState(1);

  const { toast } = useToast();
  const queryClient = useQueryClient();
  const addFavorite = useAddFavorite();

  // --- Smooth drag/zoom via refs (no re-render during pan) ---
  const containerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const panRef = useRef({ x: 0, y: 0 });
  const scaleRef = useRef(1);
  const isDragging = useRef(false);
  const hasMoved = useRef(false);
  const lastPointer = useRef({ x: 0, y: 0 });
  // touch pinch
  const lastTouchDist = useRef<number | null>(null);

  const applyTransform = useCallback((x: number, y: number, s: number) => {
    if (innerRef.current) {
      innerRef.current.style.transform = `translate(${x}px, ${y}px) scale(${s})`;
    }
  }, []);

  const resetView = useCallback(() => {
    panRef.current = { x: 0, y: 0 };
    scaleRef.current = 1;
    applyTransform(0, 0, 1);
    setScaleState(1);
  }, [applyTransform]);

  const zoom = useCallback((delta: number, originX?: number, originY?: number) => {
    const container = containerRef.current;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    const ox = originX ?? rect.width / 2;
    const oy = originY ?? rect.height / 2;

    const oldScale = scaleRef.current;
    const newScale = Math.min(Math.max(0.3, oldScale * delta), 5);
    const ratio = newScale / oldScale;

    const newPanX = ox - ratio * (ox - panRef.current.x);
    const newPanY = oy - ratio * (oy - panRef.current.y);

    panRef.current = { x: newPanX, y: newPanY };
    scaleRef.current = newScale;
    applyTransform(newPanX, newPanY, newScale);
    setScaleState(newScale);
  }, [applyTransform]);

  // Wheel zoom (non-passive)
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const rect = el.getBoundingClientRect();
      const factor = 1 - e.deltaY * 0.001;
      zoom(factor, e.clientX - rect.left, e.clientY - rect.top);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [zoom]);

  // Pointer drag
  const onPointerDown = useCallback((e: React.PointerEvent, fromMarker = false) => {
    if (e.button !== 0) return;
    // If clicking a marker, only start drag if we detect movement
    isDragging.current = true;
    hasMoved.current = false;
    lastPointer.current = { x: e.clientX, y: e.clientY };
    if (!fromMarker) {
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    }
  }, []);

  const onPointerMove = useCallback((e: React.PointerEvent) => {
    if (!isDragging.current) return;
    const dx = e.clientX - lastPointer.current.x;
    const dy = e.clientY - lastPointer.current.y;
    if (!hasMoved.current && Math.abs(dx) + Math.abs(dy) > 4) hasMoved.current = true;
    if (hasMoved.current) {
      panRef.current = { x: panRef.current.x + dx, y: panRef.current.y + dy };
      applyTransform(panRef.current.x, panRef.current.y, scaleRef.current);
    }
    lastPointer.current = { x: e.clientX, y: e.clientY };
  }, [applyTransform]);

  const onPointerUp = useCallback(() => {
    isDragging.current = false;
  }, []);

  // Touch pinch-to-zoom
  const onTouchStart = useCallback((e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      lastTouchDist.current = Math.hypot(dx, dy);
    }
  }, []);

  const onTouchMove = useCallback((e: React.TouchEvent) => {
    if (e.touches.length === 2 && lastTouchDist.current !== null) {
      e.preventDefault();
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.hypot(dx, dy);
      const factor = dist / lastTouchDist.current;
      const midX = (e.touches[0].clientX + e.touches[1].clientX) / 2;
      const midY = (e.touches[0].clientY + e.touches[1].clientY) / 2;
      const rect = containerRef.current?.getBoundingClientRect();
      if (rect) zoom(factor, midX - rect.left, midY - rect.top);
      lastTouchDist.current = dist;
    }
  }, [zoom]);

  const onTouchEnd = useCallback(() => {
    lastTouchDist.current = null;
  }, []);

  const toggleCategory = (cat: string) => {
    setActiveCategories(prev => {
      const next = new Set(prev);
      if (next.has(cat)) next.delete(cat); else next.add(cat);
      return next;
    });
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

  const isDraggingState = isDragging.current;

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
        ref={containerRef}
        className="w-full h-full overflow-hidden"
        style={{ cursor: isDraggingState ? "grabbing" : "grab", background: "#2a2820" }}
        onPointerDown={(e) => onPointerDown(e)}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerLeave={onPointerUp}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      >
        {/* Inner transform layer — transformOrigin: 0 0 for correct zoom-to-cursor */}
        <div
          ref={innerRef}
          className="absolute will-change-transform"
          style={{
            transformOrigin: "0 0",
            transform: "translate(0px, 0px) scale(1)",
            width: "100%",
            height: "100%",
          }}
        >
          {/* KCD2 Map background image */}
          <img
            src={kcdMapBg}
            alt="Map of Bohemia"
            aria-hidden="true"
            draggable={false}
            className="absolute inset-0 w-full h-full object-cover pointer-events-none"
            style={{ opacity: 0.88 }}
          />

          {/* Dark vignette around edges */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: "radial-gradient(ellipse 90% 85% at 50% 50%, transparent 60%, rgba(0,0,0,0.55) 100%)",
            }}
          />

          {/* SVG layer: settlement labels and roads — kept subtle over the real map */}
          <svg
            className="absolute inset-0 w-full h-full pointer-events-none"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
          >
            {/* Road: Trosky → Bohdaneč → Kuttenberg (dashed) */}
            <path
              d="M 18 22 C 25 28, 30 32, 36 37 C 42 42, 48 44, 56 46 C 63 47, 67 47, 71 48"
              stroke="rgba(220,190,120,0.25)"
              strokeWidth="0.4"
              fill="none"
              strokeDasharray="1.5,1.5"
              strokeLinecap="round"
            />
          </svg>

          {/* Region labels */}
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
                className="font-serif text-xl tracking-[0.35em] uppercase whitespace-nowrap select-none"
                style={{ color: "rgba(220,200,150,0.18)", letterSpacing: "0.4em" }}
              >
                {r.name}
              </span>
            </div>
          ))}

          {/* Settlement markers */}
          {showSettlements && SETTLEMENTS.map(s => (
            <SettlementMarker
              key={s.id}
              s={s}
              onPointerDown={(e) => {
                // Let popover handle click; only propagate drag if hasMoved
                e.stopPropagation();
                onPointerDown(e, true);
              }}
            />
          ))}

          {/* DB Markers */}
          {visibleMarkers.map(marker => (
            <Popover key={marker.id}>
              <PopoverTrigger asChild>
                <button
                  className="absolute flex items-center justify-center w-8 h-8 -ml-4 -mt-4 text-xl hover:scale-125 transition-transform z-10 filter drop-shadow-md"
                  style={{ left: `${marker.x}%`, top: `${marker.y}%` }}
                  onPointerDown={e => { e.stopPropagation(); onPointerDown(e, true); }}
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
          variant="secondary" size="icon"
          className="h-10 w-10 shadow-lg border-border"
          onClick={() => zoom(1.25)}
          title="Zoom in"
        >
          <Plus className="h-4 w-4" />
        </Button>
        <Button
          variant="secondary" size="icon"
          className="h-10 w-10 shadow-lg border-border"
          onClick={() => zoom(0.8)}
          title="Zoom out"
        >
          <Minus className="h-4 w-4" />
        </Button>
        <Button
          variant="secondary" size="icon"
          className="h-10 w-10 shadow-lg border-border mt-1"
          title="Reset view"
          onClick={resetView}
        >
          <Target className="h-4 w-4" />
        </Button>
      </div>

      {/* Scale hint */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 hidden md:block pointer-events-none">
        <div className="bg-card/70 backdrop-blur border border-border rounded px-3 py-1 flex items-center gap-3">
          <div className="w-16 h-0.5 bg-foreground/40" />
          <span className="text-[10px] text-muted-foreground font-mono">~ 5 km</span>
          <div className="w-16 h-0.5 bg-foreground/40" />
        </div>
      </div>

      {/* Mobile drag hint */}
      <div className="absolute top-3 left-3 right-3 z-20 md:hidden">
        <div className="bg-card/85 backdrop-blur border border-border rounded-lg px-3 py-2 text-center">
          <p className="text-[11px] text-muted-foreground">Drag to pan · Pinch to zoom</p>
        </div>
      </div>
    </div>
  );
}
