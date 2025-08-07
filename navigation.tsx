import { useState } from "react";
import { Link, useLocation } from "wouter";
import { 
  Home, 
  Search, 
  Calendar, 
  ShoppingCart, 
  BarChart3, 
  Wine, 
  Lightbulb, 
  Smile, 
  Store, 
  ChefHat,
  Utensils,
  Coffee,
  Menu,
  X,
  Database
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const navigationItems = [
  { path: "/", icon: Home, label: "Home", description: "Recipe discovery and ingredient search" },
  { path: "/meal-planning", icon: Calendar, label: "Meal Planning", description: "Generate weekly meal plans" },
  { path: "/shopping", icon: ShoppingCart, label: "Shopping Lists", description: "Auto-generated grocery lists" },
  { path: "/nutrition", icon: BarChart3, label: "Nutrition", description: "Analyze nutrition data" },
  { path: "/wine-pairing", icon: Wine, label: "Wine Pairing", description: "Find perfect wine matches" },
  { path: "/products", icon: Store, label: "Grocery Products", description: "Search and compare products" },
  { path: "/restaurants", icon: Utensils, label: "Restaurant Menus", description: "Explore restaurant dishes" },
  { path: "/recipe-tools", icon: ChefHat, label: "Recipe Tools", description: "Analyze and classify recipes" },
  { path: "/food-chat", icon: Coffee, label: "Food Chat", description: "AI food assistant" },

  { path: "/fun", icon: Smile, label: "Food Fun", description: "Trivia and jokes" },
];

export function Navigation() {
  const [location] = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <>
      {/* Mobile Header */}
      <div className="lg:hidden bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <ChefHat className="h-6 w-6 text-green-600" />
          <span className="font-bold text-lg text-gray-900 dark:text-white">Recipe Master</span>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        >
          {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </Button>
      </div>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 bg-black bg-opacity-50" onClick={() => setIsMobileMenuOpen(false)}>
          <div className="w-80 h-full bg-white dark:bg-gray-900 overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="p-4 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center space-x-2">
                <ChefHat className="h-6 w-6 text-green-600" />
                <span className="font-bold text-lg text-gray-900 dark:text-white">Recipe Master</span>
              </div>
            </div>
            <nav className="p-4 space-y-2">
              {navigationItems.map((item) => {
                const Icon = item.icon;
                const isActive = location === item.path;
                
                return (
                  <Link key={item.path} href={item.path} onClick={() => setIsMobileMenuOpen(false)}>
                    <div className={cn(
                      "flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors",
                      isActive 
                        ? "bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-300"
                        : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
                    )}>
                      <Icon className="h-5 w-5" />
                      <div>
                        <div className="font-medium">{item.label}</div>
                        <div className="text-sm text-gray-500 dark:text-gray-400">{item.description}</div>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>
      )}

      {/* Desktop Sidebar */}
      <div className="hidden lg:flex lg:w-80 lg:flex-col lg:fixed lg:inset-y-0 lg:z-50 lg:bg-white lg:dark:bg-gray-900 lg:border-r lg:border-gray-200 lg:dark:border-gray-700">
        <div className="flex flex-col flex-grow overflow-y-auto">
          {/* Logo */}
          <div className="flex items-center px-6 py-4 border-b border-gray-200 dark:border-gray-700">
            <ChefHat className="h-8 w-8 text-green-600" />
            <span className="ml-3 font-bold text-xl text-gray-900 dark:text-white">Recipe Master</span>
            <div className="ml-auto">
              <div className="px-2 py-1 bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-300 text-xs font-medium rounded-full">
                Pro Features
              </div>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-grow px-6 py-4 space-y-2">
            {navigationItems.map((item) => {
              const Icon = item.icon;
              const isActive = location === item.path;
              
              return (
                <Link key={item.path} href={item.path}>
                  <div className={cn(
                    "flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors group cursor-pointer",
                    isActive 
                      ? "bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-300"
                      : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
                  )}>
                    <Icon className="h-5 w-5" />
                    <div className="flex-grow">
                      <div className="font-medium">{item.label}</div>
                      <div className="text-sm text-gray-500 dark:text-gray-400 group-hover:text-gray-600 dark:group-hover:text-gray-300">
                        {item.description}
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </nav>

          {/* Footer */}
          <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700">
            <div className="text-xs text-gray-500 dark:text-gray-400">
              Powered by Spoonacular API
              <br />
              365,000+ recipes • Complete nutrition data
            </div>
          </div>
        </div>
      </div>
    </>
  );
}