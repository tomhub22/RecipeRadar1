import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Shuffle, History, Settings, Camera, ListChecks, BookOpen } from "lucide-react";
import { IngredientSelection } from "@/components/ingredient-selection";
import { RecipeResults } from "@/components/recipe-results";
import { FoodRecognition } from "@/components/food-recognition";

export default function Home() {
  const [selectedIngredients, setSelectedIngredients] = useState<string[]>([]);
  const [priorityIngredients, setPriorityIngredients] = useState<string[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [searchTrigger, setSearchTrigger] = useState(0);

  const handleIngredientsDetected = (detectedIngredients: string[]) => {
    // Add detected ingredients to the selected ingredients list
    const newIngredients = [...selectedIngredients];
    detectedIngredients.forEach(ingredient => {
      if (!newIngredients.includes(ingredient)) {
        newIngredients.push(ingredient);
      }
    });
    setSelectedIngredients(newIngredients);
  };

  // Get recipe history
  const { data: history = [] } = useQuery<any[]>({
    queryKey: ["/api/history"],
  });

  const handleSearchRecipes = () => {
    console.log("Searching with ingredients:", selectedIngredients);
    // Trigger search in RecipeResults component
    setSearchTrigger(prev => prev + 1);
    // Scroll to results section after a brief delay
    setTimeout(() => {
      const resultsSection = document.querySelector('[data-results-section]');
      if (resultsSection) {
        resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 300);
  };

  const handleRandomRecipe = () => {
    console.log("Getting random recipe");
    // Scroll to results section for random recipe too
    setTimeout(() => {
      const resultsSection = document.querySelector('[data-results-section]');
      if (resultsSection) {
        resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 300);
  };

  return (
    <div className="min-h-screen bg-[hsl(60,4.8%,95.9%)]">
      {/* Header */}
      <header className="bg-white shadow-[0_2px_4px_rgba(0,0,0,0.1),0_8px_16px_rgba(0,0,0,0.1)] sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-[hsl(134,61%,41%)] rounded-full flex items-center justify-center">
                <span className="text-white text-xl">🍽️</span>
              </div>
              <div>
                <h1 className="text-xl font-medium text-[hsl(20,14.3%,4.1%)]">Recipe Finder</h1>
                <p className="text-sm text-[hsl(25,5.3%,44.7%)]">Cook with what you have</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <div className="flex items-center space-x-1">
                <Link href="/cookbook-recipes">
                  <Button 
                    variant="ghost"
                    size="sm"
                    className="p-2 rounded-full hover:bg-gray-100 transition-colors"
                    title="View Cookbook Recipes"
                  >
                    <BookOpen className="w-5 h-5 text-[hsl(25,5.3%,44.7%)]" />
                  </Button>
                </Link>
                <Link href="/cookbooks">
                  <Button 
                    variant="ghost"
                    size="sm"
                    className="p-2 rounded-full hover:bg-gray-100 transition-colors"
                    title="Upload Cookbooks"
                  >
                    <span className="w-5 h-5 text-[hsl(25,5.3%,44.7%)] text-sm">📁</span>
                  </Button>
                </Link>
              </div>
              <Button 
                variant="ghost"
                size="sm"
                className="p-2 rounded-full hover:bg-gray-100 transition-colors"
                onClick={() => setShowHistory(!showHistory)}
              >
                <History className="w-5 h-5 text-[hsl(25,5.3%,44.7%)]" />
              </Button>
              <Button 
                variant="ghost"
                size="sm"
                className="p-2 rounded-full hover:bg-gray-100 transition-colors"
              >
                <Settings className="w-5 h-5 text-[hsl(25,5.3%,44.7%)]" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-4 py-6">
        {/* History Panel */}
        {showHistory && (
          <div className="mb-6 bg-white rounded-lg shadow-[0_2px_4px_rgba(0,0,0,0.1),0_8px_16px_rgba(0,0,0,0.1)] p-6">
            <h2 className="text-lg font-medium text-[hsl(20,14.3%,4.1%)] mb-4">Recipe History</h2>
            {history.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {history.slice(0, 6).map((item, index) => (
                  <div key={index} className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-gray-50 cursor-pointer">
                    <img 
                      src={item.recipeImage} 
                      alt={item.recipeName}
                      className="w-12 h-12 object-cover rounded"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.src = `https://via.placeholder.com/48x48/e2e8f0/64748b?text=${encodeURIComponent(item.recipeName.slice(0, 2))}`;
                      }}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-[hsl(20,14.3%,4.1%)] truncate">
                        {item.recipeName}
                      </p>
                      <p className="text-xs text-[hsl(25,5.3%,44.7%)]">
                        {new Date(item.viewedAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-[hsl(25,5.3%,44.7%)] text-center py-8">
                No recipes viewed yet. Start exploring!
              </p>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Ingredient Selection Panel */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-[0_2px_4px_rgba(0,0,0,0.1),0_8px_16px_rgba(0,0,0,0.1)] p-6">
              <Tabs defaultValue="manual" className="w-full">
                <TabsList className="grid w-full grid-cols-2 mb-4">
                  <TabsTrigger value="manual" className="flex items-center gap-2">
                    <ListChecks className="h-4 w-4" />
                    Manual
                  </TabsTrigger>
                  <TabsTrigger value="camera" className="flex items-center gap-2">
                    <Camera className="h-4 w-4" />
                    AI Camera
                  </TabsTrigger>
                </TabsList>
                
                <TabsContent value="manual" className="mt-0">
                  <IngredientSelection
                    selectedIngredients={selectedIngredients}
                    priorityIngredients={priorityIngredients}
                    onIngredientsChange={setSelectedIngredients}
                    onPriorityIngredientsChange={setPriorityIngredients}
                    onSearchRecipes={handleSearchRecipes}
                    onRandomRecipe={handleRandomRecipe}
                  />
                </TabsContent>
                
                <TabsContent value="camera" className="mt-0">
                  <FoodRecognition onIngredientsDetected={handleIngredientsDetected} />
                </TabsContent>
              </Tabs>
            </div>
          </div>

          {/* Recipe Results Panel */}
          <div className="lg:col-span-2" data-results-section>
            <RecipeResults 
              selectedIngredients={selectedIngredients} 
              priorityIngredients={priorityIngredients}
              searchTrigger={searchTrigger}
            />
          </div>
        </div>
      </div>

      {/* Floating Action Button */}
      <div className="fixed bottom-6 right-6">
        <Button 
          size="lg"
          className="w-14 h-14 bg-[hsl(38,92%,50%)] text-white rounded-full shadow-[0_4px_8px_rgba(0,0,0,0.12),0_12px_24px_rgba(0,0,0,0.15)] hover:shadow-xl transition-all hover:scale-105"
          onClick={handleRandomRecipe}
        >
          <Shuffle className="w-6 h-6" />
        </Button>
      </div>
    </div>
  );
}
