import { useState, useEffect } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Grid, List } from "lucide-react";
import { FiltersBar } from "./filters-bar";
import { RecipeCard } from "./recipe-card";
import { RecipeModal } from "./recipe-modal";
import { apiRequest } from "@/lib/queryClient";

interface RecipeResultsProps {
  selectedIngredients: string[];
  priorityIngredients?: string[];
  searchTrigger?: number; // Used to trigger search from parent
}

export function RecipeResults({ selectedIngredients, priorityIngredients = [], searchTrigger }: RecipeResultsProps) {
  const [recipes, setRecipes] = useState<any[]>([]);
  const [isGridView, setIsGridView] = useState(true);
  const [selectedRecipe, setSelectedRecipe] = useState<any>(null);
  const [showRecipeModal, setShowRecipeModal] = useState(false);
  const [currentOffset, setCurrentOffset] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  
  // Filter states
  const [mealType, setMealType] = useState("");
  const [cuisine, setCuisine] = useState<string[]>([]);
  const [cookingMethod, setCookingMethod] = useState<string[]>([]);
  const [diet, setDiet] = useState("");

  // Get user staples for background ingredients
  const { data: staples = [] } = useQuery<any[]>({
    queryKey: ["/api/staples"],
  });

  // Search recipes when searchTrigger changes
  useEffect(() => {
    if (searchTrigger && selectedIngredients.length > 0) {
      searchRecipes();
    }
  }, [searchTrigger]);

  const searchRecipes = () => {
    if (selectedIngredients.length === 0) return;
    
    // Separate staples from actively selected ingredients
    const stapleNames = staples
      .filter(s => s.ingredient)
      .map(s => s.ingredient.name);
    
    const searchParams = {
      ingredients: selectedIngredients,
      priorityIngredients: priorityIngredients,
      staples: stapleNames,
      mealType: mealType || undefined,
      cuisine: cuisine.length > 0 ? cuisine.join(',') : undefined,
      cookingMethod: cookingMethod.length > 0 ? cookingMethod.join(',') : undefined,
      diet: diet || undefined,
      number: 30,
    };

    searchRecipesMutation.mutate(searchParams);
  };

  const searchRecipesMutation = useMutation({
    mutationFn: async (searchParams: any) => {
      const response = await apiRequest("/api/recipes/search", "POST", searchParams);
      return await response.json();
    },
    onSuccess: (data) => {
      console.log('[DEBUG Frontend] Consolidated search successful, received:', data?.length || 0, 'recipes');
      console.log('[DEBUG Frontend] Raw data received:', data);
      // Sort recipes by protein priority, then by match scores
      const sortedRecipes = (data || []).sort((a: any, b: any) => {
        // Protein matches get highest priority
        if (a.hasProteinMatch !== b.hasProteinMatch) {
          return b.hasProteinMatch ? 1 : -1;
        }
        
        // Priority ingredient score
        if ((a.priorityScore || 0) !== (b.priorityScore || 0)) {
          return (b.priorityScore || 0) - (a.priorityScore || 0);
        }
        
        // Overall match percentage
        if ((a.matchPercentage || 0) !== (b.matchPercentage || 0)) {
          return (b.matchPercentage || 0) - (a.matchPercentage || 0);
        }
        
        // Final tiebreaker: total score
        return (b.totalScore || 0) - (a.totalScore || 0);
      });
      
      console.log('[DEBUG Frontend] Setting recipes state with sorted recipes:', sortedRecipes.length);
      setRecipes(sortedRecipes);
      setCurrentOffset(0);
      setHasMore((data || []).length >= 30); // Only show Load More if we got 30+ recipes
    },
    onError: (error) => {
      console.error('[ERROR Frontend] Search failed:', error);
      setRecipes([]);
    },
  });





  const handleRecipeClick = (recipe: any) => {
    console.log('[DEBUG] Recipe card clicked:', recipe.title);
    console.log('[DEBUG] Recipe object:', recipe);
    setSelectedRecipe(recipe);
    setShowRecipeModal(true);
    console.log('[DEBUG] Modal state set - showRecipeModal:', true, 'selectedRecipe:', recipe?.title);
  };

  const loadMoreRecipesMutation = useMutation({
    mutationFn: async (searchParams: any) => {
      const response = await apiRequest("/api/recipes/search", "POST", searchParams);
      return await response.json();
    },
    onSuccess: (data) => {
      console.log('[DEBUG Frontend] Load more successful, received:', data?.length || 0, 'additional recipes');
      setRecipes(prevRecipes => [...prevRecipes, ...(data || [])]);
      setCurrentOffset(prev => prev + 30);
      setHasMore((data || []).length >= 30); // Only show Load More if we got 30+ recipes
      setIsLoadingMore(false);
    },
    onError: (error) => {
      console.error('[ERROR Frontend] Load more failed:', error);
      setIsLoadingMore(false);
    },
  });

  const loadMoreRecipes = () => {
    if (selectedIngredients.length === 0 || isLoadingMore || !hasMore) return;
    
    setIsLoadingMore(true);
    console.log("Loading more recipes...");
    
    // Separate staples from actively selected ingredients
    const stapleNames = staples
      .filter(s => s.ingredient)
      .map(s => s.ingredient.name);
    
    const searchParams = {
      ingredients: selectedIngredients,
      priorityIngredients: priorityIngredients,
      staples: stapleNames,
      mealType: mealType || undefined,
      cuisine: cuisine.length > 0 ? cuisine.join(',') : undefined,
      cookingMethod: cookingMethod.length > 0 ? cookingMethod.join(',') : undefined,
      diet: diet || undefined,
      number: 30,
      offset: currentOffset + 30, // Load next batch
    };

    loadMoreRecipesMutation.mutate(searchParams);
  };

  return (
    <>
      <div className="space-y-6">
        {/* Filters */}
        <FiltersBar
          mealType={mealType}
          cuisine={cuisine}
          cookingMethod={cookingMethod}
          diet={diet}
          onMealTypeChange={setMealType}
          onCuisineChange={setCuisine}
          onCookingMethodChange={setCookingMethod}
          onDietChange={setDiet}
        />



        {/* Results Header */}
        {(recipes.length > 0 || searchRecipesMutation.isPending) && (
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-medium text-[hsl(20,14.3%,4.1%)]">
                {searchRecipesMutation.isPending 
                  ? "Searching..." 
                  : `Found ${recipes.length} recipes`}
              </h2>
              <p className="text-sm text-[hsl(25,5.3%,44.7%)]">
                {selectedIngredients.some(ing => {
                  const proteinKeywords = ['chicken', 'beef', 'pork', 'salmon', 'fish', 'turkey', 'tofu', 'beans', 'eggs', 'shrimp', 'crab', 'duck', 'ham', 'bacon'];
                  return proteinKeywords.some(protein => ing.toLowerCase().includes(protein));
                }) ? (
                  <>🥩 Protein recipes prioritized, then sorted by ingredient match</>
                ) : (
                  <>Sorted by ingredient match</>
                )}
              </p>
            </div>
            <div className="flex items-center space-x-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsGridView(true)}
                className={isGridView ? "bg-gray-100" : ""}
              >
                <Grid className="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsGridView(false)}
                className={!isGridView ? "bg-gray-100" : ""}
              >
                <List className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}

        {/* Loading State */}
        {searchRecipesMutation.isPending && (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <Card key={i} className="shadow-[0_2px_4px_rgba(0,0,0,0.1),0_8px_16px_rgba(0,0,0,0.1)]">
                <CardContent className="p-6">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <Skeleton className="h-5 w-20" />
                        <Skeleton className="h-5 w-16" />
                        <Skeleton className="h-5 w-20" />
                      </div>
                      <Skeleton className="h-6 w-3/4 mb-2" />
                      <Skeleton className="h-4 w-full mb-3" />
                      <div className="flex space-x-2">
                        <Skeleton className="h-6 w-16" />
                        <Skeleton className="h-6 w-16" />
                        <Skeleton className="h-6 w-16" />
                      </div>
                    </div>
                    <Skeleton className="w-24 h-16 ml-4" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Recipe Results */}
        {recipes.length > 0 && (
          <div className={isGridView ? "grid grid-cols-1 lg:grid-cols-2 gap-4" : "space-y-4"}>
            {recipes.map((recipe) => (
              <RecipeCard
                key={recipe.id}
                recipe={recipe}
                onRecipeClick={handleRecipeClick}
              />
            ))}
          </div>
        )}

        {/* Load More */}
        {recipes.length > 0 && hasMore && (
          <div className="text-center">
            <Button 
              variant="outline"
              className="px-6 py-3 border-[hsl(134,61%,41%)] text-[hsl(134,61%,41%)] font-medium hover:bg-[hsl(134,61%,41%)]/5 transition-colors"
              onClick={loadMoreRecipes}
              disabled={isLoadingMore || loadMoreRecipesMutation.isPending}
            >
              {isLoadingMore || loadMoreRecipesMutation.isPending ? "Loading More..." : "Load More Recipes"}
            </Button>
          </div>
        )}

        {/* Empty State */}
        {recipes.length === 0 && !searchRecipesMutation.isPending && selectedIngredients.length > 0 && (
          <Card className="shadow-[0_2px_4px_rgba(0,0,0,0.1),0_8px_16px_rgba(0,0,0,0.1)]">
            <CardContent className="p-8 text-center">
              <h3 className="text-lg font-medium text-[hsl(20,14.3%,4.1%)] mb-2">
                No recipes found
              </h3>
              <p className="text-[hsl(25,5.3%,44.7%)]">
                Try adjusting your ingredients or filters to find more recipes.
              </p>
            </CardContent>
          </Card>
        )}

        {/* Initial State */}
        {selectedIngredients.length === 0 && (
          <Card className="shadow-[0_2px_4px_rgba(0,0,0,0.1),0_8px_16px_rgba(0,0,0,0.1)]">
            <CardContent className="p-8 text-center">
              <h3 className="text-lg font-medium text-[hsl(20,14.3%,4.1%)] mb-2">
                Select ingredients to find recipes
              </h3>
              <p className="text-[hsl(25,5.3%,44.7%)]">
                Choose from the ingredients panel to discover recipes you can make.
              </p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Recipe Modal */}
      <RecipeModal
        recipe={selectedRecipe}
        open={showRecipeModal}
        onOpenChange={setShowRecipeModal}
        selectedIngredients={selectedIngredients}
      />
    </>
  );
}
