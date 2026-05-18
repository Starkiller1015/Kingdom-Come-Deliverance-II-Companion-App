import { useGetAlchemyStats, useListFavorites } from "@workspace/api-client-react";
import { Link } from "wouter";
import { FlaskConical, Zap, Leaf, Dices, Users, Map as MapIcon, BookOpen, Star, Search } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { useState } from "react";
import { GlobalSearchDialog } from "@/components/GlobalSearchDialog";

const sections = [
  { href: "/alchemy", title: "Alchemy", description: "Potions, ingredients, and brewing steps", icon: FlaskConical, color: "section-alchemy" },
  { href: "/horses", title: "Horses", description: "Steeds, stats, and stable locations", icon: Zap, color: "section-horses" },
  { href: "/herbs", title: "Herbs", description: "Flora locations and properties", icon: Leaf, color: "section-herbs" },
  { href: "/dice", title: "Dice", description: "Loaded and special dice effects", icon: Dices, color: "section-dice" },
  { href: "/npcs", title: "NPCs", description: "Characters, locations, and roles", icon: Users, color: "section-npcs" },
  { href: "/map", title: "Map", description: "Interactive map of Bohemia", icon: MapIcon, color: "section-map" },
  { href: "/guides", title: "Guides", description: "Tips and strategies for survival", icon: BookOpen, color: "section-guides" },
];

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
};

export default function HomePage() {
  const { data: stats } = useGetAlchemyStats();
  const { data: favorites } = useListFavorites();
  const [searchOpen, setSearchOpen] = useState(false);

  const recentFavorites = favorites?.slice(0, 4) || [];

  return (
    <div className="p-4 md:p-8 max-w-6xl mx-auto space-y-8">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-xl bg-card border border-border p-8 md:p-12 parchment-card">
        <div className="relative z-10 space-y-4 max-w-2xl">
          <h1 className="text-4xl md:text-6xl font-serif font-bold text-foreground tracking-tight">
            The Bohemian <br className="hidden md:block"/> Field Guide
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground">
            A battle-worn codex of knowledge for surviving and thriving in 1403 Bohemia.
          </p>
          <div className="pt-4">
            <Button size="lg" className="w-full md:w-auto gap-2" onClick={() => setSearchOpen(true)}>
              <Search className="w-5 h-5" />
              Search the Codex
            </Button>
          </div>
        </div>
        {/* Decorative background element */}
        <div className="absolute right-0 bottom-0 opacity-10 pointer-events-none translate-x-1/4 translate-y-1/4">
          <BookOpen className="w-96 h-96" />
        </div>
      </section>

      {/* Stats Row */}
      {stats && (
        <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="bg-card/50">
            <CardContent className="p-4 text-center">
              <p className="text-3xl font-serif text-primary">{stats.totalPotions}</p>
              <p className="text-xs text-muted-foreground uppercase tracking-wider mt-1">Potions</p>
            </CardContent>
          </Card>
          <Card className="bg-card/50">
            <CardContent className="p-4 text-center">
              <p className="text-3xl font-serif text-primary">{stats.totalIngredients || 0}</p>
              <p className="text-xs text-muted-foreground uppercase tracking-wider mt-1">Ingredients</p>
            </CardContent>
          </Card>
          <Card className="bg-card/50">
            <CardContent className="p-4 text-center">
              <p className="text-3xl font-serif text-primary">28</p>
              <p className="text-xs text-muted-foreground uppercase tracking-wider mt-1">Horses</p>
            </CardContent>
          </Card>
          <Card className="bg-card/50">
            <CardContent className="p-4 text-center">
              <p className="text-3xl font-serif text-primary">150+</p>
              <p className="text-xs text-muted-foreground uppercase tracking-wider mt-1">Locations</p>
            </CardContent>
          </Card>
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
                <Card className="h-full hover:border-primary/50 hover:bg-card transition-colors cursor-pointer group parchment-card">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 font-serif">
                      <section.icon className={`w-5 h-5 text-primary group-hover:scale-110 transition-transform`} />
                      {section.title}
                    </CardTitle>
                    <CardDescription>{section.description}</CardDescription>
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
            <Link href="/favorites" className="text-sm text-primary hover:underline">
              View All
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            {recentFavorites.map((fav) => (
              <Link key={fav.id} href={`/${fav.entityType.toLowerCase() === 'map_marker' ? 'map' : fav.entityType.toLowerCase()}s/${fav.entityId}`}>
                <Card className="hover:border-primary/50 transition-colors cursor-pointer h-full">
                  <CardContent className="p-4 flex items-center gap-3">
                    <Star className="w-4 h-4 fill-primary text-primary" />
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

      <GlobalSearchDialog open={searchOpen} onOpenChange={setSearchOpen} />
    </div>
  );
}