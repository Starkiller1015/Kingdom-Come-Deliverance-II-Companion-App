import { useEffect, useState, useRef } from "react";
import { Link, useLocation } from "wouter";
import { Moon, Sun, Volume2, VolumeX, Search, Menu, Home, FlaskConical, Zap, Leaf, Dices, Users, Map as MapIcon, BookOpen, Star, X } from "lucide-react";
import { useTheme } from "./ThemeProvider";
import { Button } from "./ui/button";
import { GlobalSearchDialog } from "./GlobalSearchDialog";
import { Sheet, SheetContent, SheetTrigger } from "./ui/sheet";

interface AppLayoutProps {
  children: React.ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  const { theme, setTheme } = useTheme();
  const [location] = useLocation();
  const [soundEnabled, setSoundEnabled] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const oscillatorRef = useRef<OscillatorNode | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const toggleSound = () => {
    if (!soundEnabled) {
      try {
        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        if (AudioContextClass && !audioContextRef.current) {
          const ctx = new AudioContextClass();
          audioContextRef.current = ctx;
          
          const oscillator = ctx.createOscillator();
          const gainNode = ctx.createGain();
          
          oscillator.type = "sine";
          oscillator.frequency.setValueAtTime(50, ctx.currentTime);
          
          gainNode.gain.setValueAtTime(0.02, ctx.currentTime);
          
          oscillator.connect(gainNode);
          gainNode.connect(ctx.destination);
          
          oscillator.start();
          oscillatorRef.current = oscillator;
        } else if (audioContextRef.current?.state === "suspended") {
          audioContextRef.current.resume();
        }
        setSoundEnabled(true);
      } catch (e) {
        console.error("Failed to start audio", e);
      }
    } else {
      if (audioContextRef.current?.state === "running") {
        audioContextRef.current.suspend();
      }
      setSoundEnabled(false);
    }
  };

  const navLinks = [
    { href: "/", label: "Home", icon: Home },
    { href: "/alchemy", label: "Alchemy", icon: FlaskConical },
    { href: "/horses", label: "Horses", icon: Zap },
    { href: "/herbs", label: "Herbs", icon: Leaf },
    { href: "/dice", label: "Dice", icon: Dices },
    { href: "/npcs", label: "NPCs", icon: Users },
    { href: "/map", label: "Map", icon: MapIcon },
    { href: "/guides", label: "Guides", icon: BookOpen },
    { href: "/favorites", label: "Favorites", icon: Star },
  ];

  return (
    <div className="flex min-h-[100dvh] w-full flex-col md:flex-row bg-background">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-60 flex-col border-r border-border bg-sidebar h-[100dvh] sticky top-0">
        <div className="p-4 pb-2">
          <Link href="/" className="flex flex-col gap-2">
            <img
              src="/images/heroes/sidebar-logo.png"
              alt="KCD Codex"
              className="w-full h-20 object-cover rounded-lg border border-border/40 shadow-sm"
              onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
            />
            <span className="font-serif text-2xl font-bold text-primary px-1">KCD Codex</span>
          </Link>
        </div>
        
        <div className="px-4 pb-4">
          <Button 
            variant="outline" 
            className="w-full justify-between text-muted-foreground bg-background/50 border-border/50"
            onClick={() => setSearchOpen(true)}
            data-testid="button-search-desktop"
          >
            <span className="flex items-center gap-2">
              <Search className="h-4 w-4" />
              <span>Search...</span>
            </span>
            <kbd className="hidden md:inline-flex h-5 items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium opacity-100">
              <span className="text-xs">⌘</span>K
            </kbd>
          </Button>
        </div>

        <nav className="flex-1 px-4 space-y-1 overflow-y-auto scrollbar-thin">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = location === link.href || (link.href !== "/" && location.startsWith(link.href));
            return (
              <Link 
                key={link.href} 
                href={link.href}
                className={`flex items-center gap-3 px-3 py-2 rounded-md transition-colors ${
                  isActive 
                    ? "bg-primary/10 text-primary font-medium" 
                    : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                }`}
                data-testid={`link-nav-${link.label.toLowerCase()}`}
              >
                <Icon className="h-4 w-4" />
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 mt-auto border-t border-border flex items-center justify-between">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="text-muted-foreground hover:text-foreground"
            data-testid="button-toggle-theme"
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={toggleSound}
            className="text-muted-foreground hover:text-foreground"
            data-testid="button-toggle-sound"
          >
            {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </Button>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="md:hidden flex items-center justify-between p-4 border-b border-border bg-sidebar sticky top-0 z-10">
        <Link href="/">
          <span className="font-serif text-xl font-bold text-primary">KCD Codex</span>
        </Link>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={() => setSearchOpen(true)}>
            <Search className="h-5 w-5" />
          </Button>
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[80vw] bg-sidebar p-0 border-l-border">
              <div className="p-6 pb-2">
                <span className="font-serif text-xl font-bold text-primary">KCD Codex</span>
              </div>
              <nav className="p-4 space-y-1">
                {navLinks.map((link) => {
                  const Icon = link.icon;
                  const isActive = location === link.href || (link.href !== "/" && location.startsWith(link.href));
                  return (
                    <Link 
                      key={link.href} 
                      href={link.href}
                      className={`flex items-center gap-3 px-3 py-3 rounded-md transition-colors ${
                        isActive 
                          ? "bg-primary/10 text-primary font-medium" 
                          : "text-sidebar-foreground"
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                      {link.label}
                    </Link>
                  );
                })}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-x-hidden pb-16 md:pb-0 relative">
        {children}
      </main>

      {/* Mobile Bottom Tab Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-sidebar border-t border-border flex items-center justify-around px-2 z-50">
        {[
          { href: "/", icon: Home, label: "Home" },
          { href: "/alchemy", icon: FlaskConical, label: "Alchemy" },
          { href: "/map", icon: MapIcon, label: "Map" },
          { href: "/npcs", icon: Users, label: "NPCs" },
          { href: "/guides", icon: BookOpen, label: "Guides" }
        ].map((link) => {
          const Icon = link.icon;
          const isActive = location === link.href || (link.href !== "/" && location.startsWith(link.href));
          return (
            <Link 
              key={link.href} 
              href={link.href}
              className={`flex flex-col items-center justify-center w-full h-full space-y-1 ${
                isActive ? "text-primary" : "text-muted-foreground"
              }`}
            >
              <Icon className="h-5 w-5" />
              <span className="text-[10px] font-medium">{link.label}</span>
            </Link>
          );
        })}
      </nav>

      <GlobalSearchDialog open={searchOpen} onOpenChange={setSearchOpen} />
    </div>
  );
}