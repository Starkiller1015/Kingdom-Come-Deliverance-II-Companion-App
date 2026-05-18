import { useState } from "react";
import { Link } from "wouter";
import { useListGuides } from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { DifficultyBadge } from "@/components/DifficultyBadge";
import { Badge } from "@/components/ui/badge";
import { BookOpen } from "lucide-react";

export default function GuidesPage() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string>("all");

  const { data: guides, isLoading } = useListGuides({
    search: search.length > 2 ? search : undefined,
    category: category !== "all" ? category : undefined,
  });

  return (
    <div className="container mx-auto p-4 md:p-8 space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col gap-2">
        <h1 className="text-4xl font-serif font-bold text-primary tracking-tight">Guides & Lore</h1>
        <p className="text-muted-foreground text-lg">Survival knowledge for 1403 Bohemia.</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 items-center bg-card p-4 rounded-lg border border-border shadow-sm">
        <Input
          placeholder="Search guides..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-xs"
        />
        <Select value={category} onValueChange={setCategory}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            <SelectItem value="Combat">Combat</SelectItem>
            <SelectItem value="Stealth">Stealth</SelectItem>
            <SelectItem value="Economy">Economy</SelectItem>
            <SelectItem value="General">General</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          Array.from({ length: 6 }).map((_, i) => (
            <Card key={i} className="overflow-hidden">
              <CardHeader className="pb-2">
                <Skeleton className="h-6 w-3/4 mb-2" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-16 w-full mt-2" />
              </CardContent>
            </Card>
          ))
        ) : guides?.length === 0 ? (
          <div className="col-span-full py-12 text-center text-muted-foreground bg-card border border-border rounded-lg">
            No guides found matching your criteria.
          </div>
        ) : (
          guides?.map((guide) => (
            <Link key={guide.id} href={`/guides/${guide.id}`}>
              <Card className="h-full hover-elevate border-border/50 bg-card/80 backdrop-blur-sm transition-all cursor-pointer group flex flex-col">
                <CardHeader className="pb-2">
                  <div className="flex justify-between items-start mb-2">
                    <Badge variant="outline" className="bg-background">{guide.category}</Badge>
                    <DifficultyBadge level={guide.difficulty} />
                  </div>
                  <CardTitle className="font-serif text-xl group-hover:text-primary transition-colors leading-tight">
                    {guide.title}
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex-1 mt-2">
                  <p className="text-sm text-muted-foreground line-clamp-3">
                    {guide.summary || guide.content.substring(0, 120) + "..."}
                  </p>
                </CardContent>
                <CardFooter className="pt-4 border-t border-border/30 mt-auto text-xs text-muted-foreground flex justify-between items-center bg-card">
                  <span className="flex items-center gap-1">
                    <BookOpen className="h-3 w-3" /> Read Guide
                  </span>
                  {guide.tips && guide.tips.length > 0 && (
                    <span>{guide.tips.length} Tips</span>
                  )}
                </CardFooter>
              </Card>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}