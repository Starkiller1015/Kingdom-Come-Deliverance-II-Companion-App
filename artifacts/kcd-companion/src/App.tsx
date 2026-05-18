import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/ThemeProvider";
import { AppLayout } from "@/components/AppLayout";
import HomePage from "@/pages/home";
import AlchemyPage from "@/pages/alchemy/index";
import PotionDetailPage from "@/pages/alchemy/detail";
import HorsesPage from "@/pages/horses/index";
import HorseDetailPage from "@/pages/horses/detail";
import HerbsPage from "@/pages/herbs/index";
import HerbDetailPage from "@/pages/herbs/detail";
import DicePage from "@/pages/dice/index";
import DieDetailPage from "@/pages/dice/detail";
import NpcsPage from "@/pages/npcs/index";
import NpcDetailPage from "@/pages/npcs/detail";
import MapPage from "@/pages/map/index";
import GuidesPage from "@/pages/guides/index";
import GuideDetailPage from "@/pages/guides/detail";
import FavoritesPage from "@/pages/favorites/index";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: 300000, retry: 1 } } });

function Router() {
  return (
    <AppLayout>
      <Switch>
        <Route path="/" component={HomePage} />
        <Route path="/alchemy" component={AlchemyPage} />
        <Route path="/alchemy/:id" component={PotionDetailPage} />
        <Route path="/horses" component={HorsesPage} />
        <Route path="/horses/:id" component={HorseDetailPage} />
        <Route path="/herbs" component={HerbsPage} />
        <Route path="/herbs/:id" component={HerbDetailPage} />
        <Route path="/dice" component={DicePage} />
        <Route path="/dice/:id" component={DieDetailPage} />
        <Route path="/npcs" component={NpcsPage} />
        <Route path="/npcs/:id" component={NpcDetailPage} />
        <Route path="/map" component={MapPage} />
        <Route path="/guides" component={GuidesPage} />
        <Route path="/guides/:id" component={GuideDetailPage} />
        <Route path="/favorites" component={FavoritesPage} />
        <Route component={NotFound} />
      </Switch>
    </AppLayout>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <ThemeProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
          <Toaster />
        </ThemeProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}