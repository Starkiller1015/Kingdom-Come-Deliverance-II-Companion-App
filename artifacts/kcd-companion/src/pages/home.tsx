import { useGetAlchemyStats, useListFavorites } from "@workspace/api-client-react";
import { Link } from "wouter";
import { FlaskConical, Zap, Leaf, Dices, Users, Map as MapIcon, BookOpen, Star, Search } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { useState } from "react";
import { GlobalSearchDialog } from "@/components/GlobalSearchDialog";

const sections = [
  { href: "/alchemy",  title: "Alchemy",  description: "Potions, ingredients, and brewing steps",  icon: FlaskConical, image: "/images/heroes/alchemy.png"  },
  { href: "/horses",   title: "Horses",   description: "Mounts, bonding, and stable locations",    icon: Zap,          image: "/images/heroes/horses.png"   },
  { href: "/herbs",    title: "Herbs",    description: "Flora, locations, and uses",               icon: Leaf,         image: "/images/heroes/herbs.png"    },
  { href: "/dice",     title: "Dice",     description: "Loaded and special dice effects",          icon: Dices,        image: "/images/heroes/dice.png"     },
  { href: "/npcs",     title: "NPCs",     description: "Characters, factions, and faces",          icon: Users,        image: "/images/heroes/npcs.png"     },
  { href: "/map",      title: "Map",      description: "Interactive map of Bohemia & Kuttenberg",  icon: MapIcon,      image: "/images/heroes/map-bg.png"   },
  { href: "/guides",   title: "Guides",   description: "Strategies and survival tips for KCD II", icon: BookOpen,     image: "/images/heroes/guides.png"   },
];

const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.07 } }
};

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
};

export default function HomePage() {
  const { data: stats } = useGetAlchemyStats();
  const { data: favorites } = useListFavorites();
  const [searchOpen, setSearchOpen] = useState(false);

  const recentFavorites = favorites?.slice(0, 4) || [];

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Hero Banner */}
      <section className="relative overflow-hidden min-h-[340px] md:min-h-[440px] flex items-end">
        <img
          src="/images/heroes/home.png"
          alt="Kingdom Come: Deliverance II"
          className="absolute inset-0 w-full h-full object-cover"
          loading="eager"
          onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/80 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-background/95 via-transparent to-background/30" />

        <div className="relative z-10 p-6 md:p-12 pb-10 space-y-4 max-w-2xl">
          <div className="flex items-center gap-3 mb-2">
            <img
              src="/images/heroes/sidebar-logo.png"
              alt="KCD Codex crest"
              className="w-12 h-12 rounded-lg object-cover border border-border/50 shadow-md"
              onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
            />
            <span className="text-xs tracking-[0.3em] uppercase text-primary/80 font-sans">Kingdom Come: Deliverance II · 1403</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-serif font-bold text-foreground tracking-tight drop-shadow">
            The Bohemian<br className="hidden md:block" /> Codex II
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground">
            Your complete field guide to surviving Kuttenberg, the silver roads, and everything in between.
          </p>
          <div className="pt-2">
            <Button size="lg" className="gap-2" onClick={() => setSearchOpen(true)}>
              <Search className="w-5 h-5" />
              Search the Codex
            </Button>
          </div>
        </div>
      </section>

      <div className="px-4 md:px-8 space-y-8">
        {/* Stats Row */}
        {stats && (
          <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { value: stats.totalPotions,       label: "Potions"     },
              { value: stats.totalIngredients || 0, label: "Ingredients" },
              { value: "15+",                    label: "Horses"      },
              { value: "200+",                   label: "Locations"   },
            ].map(({ value, label }) => (
              <Card key={label} className="bg-card/50 border-border/50">
                <CardContent className="p-4 text-center">
                  <p className="text-3xl font-serif text-primary">{value}</p>
                  <p className="text-xs text-muted-foreground uppercase tracking-wider mt-1">{label}</p>
                </CardContent>
              </Card>
            ))}
          </section>
        )}

        {/* Sections Grid */}
        <section>
          <h2 className="text-2xl font-serif font-bold mb-4 flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-primary" /> Sections
          </h2>
          <motion.div
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
            variants={containerVariants}
            initial="hidden"
            animate="show"
          >
            {sections.map((section) => (
              <motion.div key={section.href} variants={itemVariants}>
                <Link href={section.href}>
                  <Card className="h-full overflow-hidden cursor-pointer group border-border/40 hover:border-primary/40 transition-all hover:shadow-md">
                    <div className="relative h-32 overflow-hidden">
                      <img
                        src={section.image}
                        alt={section.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-card via-card/40 to-transparent" />
                      <div className="absolute bottom-0 left-0 p-3 flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center">
                          <section.icon className="w-3.5 h-3.5 text-primary" />
                        </div>
                      </div>
                    </div>
                    <CardHeader className="pt-3 pb-3">
                      <CardTitle className="font-serif text-lg group-hover:text-primary transition-colors">
                        {section.title}
                      </CardTitle>
                      <CardDescription className="text-sm">{section.description}</CardDescription>
                    </CardHeader>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </motion.div>
        </section>

        {/* Recent Favorites */}
        {recentFavorites.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-serif font-bold flex items-center gap-2">
                <Star className="w-6 h-6 text-primary" /> Recent Favorites
              </h2>
              <Link href="/favorites" className="text-sm text-primary hover:underline">View All</Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              {recentFavorites.map((fav) => (
                <Link key={fav.id} href={`/${fav.entityType.toLowerCase() === 'map_marker' ? 'map' : fav.entityType.toLowerCase()}s/${fav.entityId}`}>
                  <Card className="hover:border-primary/50 transition-colors cursor-pointer h-full">
                    <CardContent className="p-4 flex items-center gap-3">
                      <Star className="w-4 h-4 fill-primary text-primary flex-shrink-0" />
                      <div className="truncate">
                        <p className="font-medium truncate">{fav.entityName}</p>
                        <p className="text-xs text-muted-foreground capitalize">{fav.entityType.replace('_', ' ')}</p>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>

      <GlobalSearchDialog open={searchOpen} onOpenChange={setSearchOpen} />
    </div>
  );
}
