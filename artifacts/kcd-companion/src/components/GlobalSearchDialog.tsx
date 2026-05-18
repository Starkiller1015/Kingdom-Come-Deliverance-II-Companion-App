import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Dialog, DialogContent, DialogTitle } from "./ui/dialog";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "./ui/command";
import { useGlobalSearch } from "@workspace/api-client-react";
import { FlaskConical, Zap, Leaf, Dices, Users, BookOpen } from "lucide-react";

interface GlobalSearchDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function GlobalSearchDialog({ open, onOpenChange }: GlobalSearchDialogProps) {
  const [, setLocation] = useLocation();
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  const { data: results, isLoading } = useGlobalSearch(
    { q: debouncedSearch },
    { query: { enabled: debouncedSearch.length > 1 } }
  );

  const handleSelect = (path: string) => {
    setLocation(path);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="p-0 border-border bg-card max-w-2xl gap-0 overflow-hidden shadow-2xl">
        <DialogTitle className="sr-only">Search</DialogTitle>
        <Command shouldFilter={false} className="bg-transparent">
          <CommandInput 
            placeholder="Search codex..." 
            value={search} 
            onValueChange={setSearch} 
            className="border-none focus:ring-0 text-lg font-serif"
          />
          <CommandList className="max-h-[60vh] overflow-y-auto">
            {isLoading && <div className="p-4 text-center text-muted-foreground text-sm">Searching...</div>}
            
            {!isLoading && debouncedSearch.length > 1 && (!results || (
              results.potions.length === 0 && 
              results.horses.length === 0 && 
              results.herbs.length === 0 && 
              results.dice.length === 0 && 
              results.npcs.length === 0 && 
              results.guides.length === 0
            )) && (
              <CommandEmpty>No results found in the codex.</CommandEmpty>
            )}

            {results && (
              <>
                {results.potions.length > 0 && (
                  <CommandGroup heading="Alchemy">
                    {results.potions.map(potion => (
                      <CommandItem key={`potion-${potion.id}`} onSelect={() => handleSelect(`/alchemy/${potion.id}`)} className="cursor-pointer">
                        <FlaskConical className="mr-2 h-4 w-4 text-primary" />
                        <span>{potion.name}</span>
                      </CommandItem>
                    ))}
                  </CommandGroup>
                )}
                
                {results.horses.length > 0 && (
                  <CommandGroup heading="Horses">
                    {results.horses.map(horse => (
                      <CommandItem key={`horse-${horse.id}`} onSelect={() => handleSelect(`/horses/${horse.id}`)} className="cursor-pointer">
                        <Zap className="mr-2 h-4 w-4 text-primary" />
                        <span>{horse.name}</span>
                      </CommandItem>
                    ))}
                  </CommandGroup>
                )}

                {results.herbs.length > 0 && (
                  <CommandGroup heading="Herbs">
                    {results.herbs.map(herb => (
                      <CommandItem key={`herb-${herb.id}`} onSelect={() => handleSelect(`/herbs/${herb.id}`)} className="cursor-pointer">
                        <Leaf className="mr-2 h-4 w-4 text-primary" />
                        <span>{herb.name}</span>
                      </CommandItem>
                    ))}
                  </CommandGroup>
                )}

                {results.dice.length > 0 && (
                  <CommandGroup heading="Dice">
                    {results.dice.map(die => (
                      <CommandItem key={`die-${die.id}`} onSelect={() => handleSelect(`/dice/${die.id}`)} className="cursor-pointer">
                        <Dices className="mr-2 h-4 w-4 text-primary" />
                        <span>{die.name}</span>
                      </CommandItem>
                    ))}
                  </CommandGroup>
                )}

                {results.npcs.length > 0 && (
                  <CommandGroup heading="NPCs">
                    {results.npcs.map(npc => (
                      <CommandItem key={`npc-${npc.id}`} onSelect={() => handleSelect(`/npcs/${npc.id}`)} className="cursor-pointer">
                        <Users className="mr-2 h-4 w-4 text-primary" />
                        <span>{npc.name}</span>
                      </CommandItem>
                    ))}
                  </CommandGroup>
                )}

                {results.guides.length > 0 && (
                  <CommandGroup heading="Guides">
                    {results.guides.map(guide => (
                      <CommandItem key={`guide-${guide.id}`} onSelect={() => handleSelect(`/guides/${guide.id}`)} className="cursor-pointer">
                        <BookOpen className="mr-2 h-4 w-4 text-primary" />
                        <span>{guide.title}</span>
                      </CommandItem>
                    ))}
                  </CommandGroup>
                )}
              </>
            )}
          </CommandList>
        </Command>
      </DialogContent>
    </Dialog>
  );
}