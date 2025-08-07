import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Navigation } from "@/components/navigation";
import Home from "@/pages/home";
import CookbooksPage from "@/pages/cookbooks";
import CookbookRecipes from "@/pages/cookbook-recipes";
import { MealPlanningPage } from "@/pages/meal-planning";
import { ShoppingPage } from "@/pages/shopping";
import { WinePairingPage } from "@/pages/wine-pairing";
import { NutritionPage } from "@/pages/nutrition";
import { ProductsPage } from "@/pages/products";
import { FoodChatPage } from "@/pages/food-chat";
import { FoodComExplorerPage } from "@/pages/foodcom-explorer";
import EnhancedAITestPage from "@/pages/enhanced-ai-test";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-gray-900">
      <Navigation />
      <div className="flex-1 lg:ml-80">
        <main className="p-6">
          <Switch>
            <Route path="/" component={Home} />
            <Route path="/meal-planning" component={MealPlanningPage} />
            <Route path="/shopping" component={ShoppingPage} />
            <Route path="/nutrition" component={NutritionPage} />
            <Route path="/wine-pairing" component={WinePairingPage} />
            <Route path="/products" component={ProductsPage} />
            <Route path="/restaurants" component={ProductsPage} />
            <Route path="/recipe-tools" component={Home} />
            <Route path="/food-chat" component={FoodChatPage} />
            <Route path="/fun" component={FoodChatPage} />

            <Route path="/cookbooks" component={CookbooksPage} />
            <Route path="/cookbook-recipes" component={CookbookRecipes} />
            <Route path="/enhanced-ai-test" component={EnhancedAITestPage} />
            <Route component={NotFound} />
          </Switch>
        </main>
      </div>
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
