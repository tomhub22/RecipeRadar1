import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { X, Clock, Users, CheckCircle, ShoppingCart, ChefHat, ArrowRight } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { NutritionInfo } from "./nutrition-info";
import { DietaryBadges } from "./dietary-badges";
import { IngredientSubstitutions } from "./ingredient-substitutions";
// Removed taste profile imports - using only culinary substitution system
import { cleanIngredientName, formatAmount, parseIngredientText, formatUnit } from "@/lib/utils";
import { SubstituteSelection } from "@/components/substitute-selection";

interface IngredientsDisplayProps {
  recipeDetails: any;
  recipe: any;
  substitutionData: any;
  fetchSubstitutionData: (ingredient: string) => void;
  hasIngredient: (ingredient: string) => boolean;
  handleSubstituteSelection: (substitute: any) => void;
}

function IngredientsDisplay({ 
  recipeDetails, 
  recipe, 
  substitutionData, 
  fetchSubstitutionData, 
  hasIngredient, 
  handleSubstituteSelection 
}: IngredientsDisplayProps) {
  // Get ingredients from various sources
  const extendedIngredients = recipeDetails?.extendedIngredients || recipe?.extendedIngredients || [];
  const basicIngredients = recipe?.ingredients || [];
  const usedIngredients = recipe?.usedIngredients || [];
  const missedIngredients = recipe?.missedIngredients || [];
  
  // Determine best ingredients list to display
  let ingredientsList = extendedIngredients;
  if (ingredientsList.length === 0) {
    ingredientsList = basicIngredients;
  }
  if (ingredientsList.length === 0 && (usedIngredients.length > 0 || missedIngredients.length > 0)) {
    ingredientsList = [...usedIngredients, ...missedIngredients];
  }
  
  if (ingredientsList.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500 dark:text-gray-400">
          No ingredients list available for this recipe.
        </p>
      </div>
    );
  }
  
  return (
    <div className="space-y-3">
      {ingredientsList.map((ingredient: any, index: number) => {
        const cleanedName = ingredient.name ? cleanIngredientName(ingredient.name) : ingredient.original || 'Unknown ingredient';
        const hasThisIngredient = hasIngredient(cleanedName);
        const cleanIngredientNameForApi = cleanedName.toLowerCase().replace(/[^a-z\s]/g, '').trim();
        
        // Fetch real substitution data for missing ingredients
        if (!hasThisIngredient && !substitutionData[cleanIngredientNameForApi]) {
          fetchSubstitutionData(cleanIngredientNameForApi);
        }
        
        const realSubstitutes = substitutionData[cleanIngredientNameForApi];
        
        return (
          <div key={index} className="p-3 rounded-lg border bg-gray-50/50 dark:bg-gray-800/50">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm">
                {(() => {
                  // Handle different ingredient data formats
                  if (ingredient.original && (!ingredient.amount || !ingredient.unit)) {
                    // Try to parse measurements from original text
                    const parsed = parseIngredientText(ingredient.original);
                    if (parsed.hasAmount && parsed.amount && parsed.unit) {
                      return (
                        <>
                          <span className="font-medium">{parsed.amount} {parsed.unit} </span>
                          {parsed.name}
                        </>
                      );
                    } else if (parsed.hasAmount && parsed.amount) {
                      // For countable items like eggs, display as "1 egg" or "2 eggs"
                      return (
                        <>
                          <span className="font-medium">{parsed.amount} </span>
                          {parsed.name}
                        </>
                      );
                    } else {
                      // Just use cleaned name with appropriate indicator
                      return (
                        <>
                          {parsed.name}
                          <span className="text-gray-500 ml-1">(as needed)</span>
                        </>
                      );
                    }
                  } else if (ingredient.amount && ingredient.unit) {
                    // Show amount and unit with cleaned name
                    // Handle cases where amount shows "X servings" instead of actual measurements
                    let displayAmount = ingredient.amount;
                    let displayUnit = ingredient.unit;
                    
                    // Check if the unit itself contains "servings" (common issue with scaled recipes)
                    if (typeof displayUnit === 'string' && displayUnit.includes('servings')) {
                      // If unit is "servings", try to extract from original text first
                      if (ingredient.original) {
                        const parsed = parseIngredientText(ingredient.original);
                        if (parsed.hasAmount && parsed.amount && parsed.unit) {
                          displayAmount = parsed.amount;
                          displayUnit = formatUnit(parsed.unit, parsed.amount);
                        } else {
                          displayAmount = 'as needed';
                          displayUnit = '';
                        }
                      } else {
                        displayAmount = 'as needed';
                        displayUnit = '';
                      }
                    } else if (typeof displayAmount === 'string' && displayAmount.includes('servings')) {
                      // If amount is "X servings", use "as needed" or try to extract from original text
                      if (ingredient.original) {
                        const parsed = parseIngredientText(ingredient.original);
                        if (parsed.hasAmount && parsed.amount && parsed.unit) {
                          displayAmount = parsed.amount;
                          displayUnit = formatUnit(parsed.unit, parsed.amount);
                        } else {
                          displayAmount = 'as needed';
                          displayUnit = '';
                        }
                      } else {
                        displayAmount = 'as needed';
                        displayUnit = '';
                      }
                    } else {
                      displayAmount = formatAmount(displayAmount);
                      displayUnit = formatUnit(displayUnit, displayAmount);
                    }
                    
                    return (
                      <>
                        <span className="font-medium">{displayAmount} {displayUnit} </span>
                        {cleanedName}
                      </>
                    );
                  } else {
                    // Fallback to cleaned name with "as needed" indicator
                    return (
                      <>
                        {cleanedName}
                        <span className="text-gray-500 ml-1">(as needed)</span>
                      </>
                    );
                  }
                })()}
              </span>
              <div className="flex items-center gap-2">
                {hasThisIngredient ? (
                  <CheckCircle className="w-4 h-4 text-[hsl(122,39%,49%)] flex-shrink-0" />
                ) : (
                  <ShoppingCart className="w-4 h-4 text-[hsl(38,92%,50%)] flex-shrink-0" />
                )}
              </div>
            </div>
            
            {!hasThisIngredient && realSubstitutes?.substitutes?.length > 0 && (
              <div className="mt-2 pt-2 border-t border-gray-200 dark:border-gray-700">
                <div className="flex items-center gap-2 mb-2">
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    Professional substitutes:
                  </p>
                </div>
                <SubstituteSelection
                  originalIngredient={cleanedName}
                  originalAmount={ingredient.amount && ingredient.unit ? `${formatAmount(ingredient.amount)} ${formatUnit(ingredient.unit, ingredient.amount)}` : undefined}
                  substitutes={realSubstitutes.substitutes}
                  message={realSubstitutes.message}
                  onSelect={handleSubstituteSelection}
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}





interface RecipeModalProps {
  recipe: any;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedIngredients: string[];
}



export function RecipeModal({ recipe, open, onOpenChange, selectedIngredients }: RecipeModalProps) {
  const queryClient = useQueryClient();
  const [substitutions, setSubstitutions] = useState<Record<string, string>>({});
  const [substitutionData, setSubstitutionData] = useState<Record<string, { substitutes: Array<{ name: string; image?: string; }>; message?: string; }>>({});

  // Get detailed recipe information only if the recipe doesn't already have sufficient data
  const needsDetailedInfo = recipe && !recipe.extendedIngredients && !recipe.analyzedInstructions && !String(recipe.id).startsWith('ninjas-') && !String(recipe.id).startsWith('public-');
  const { data: recipeDetails, isLoading } = useQuery({
    queryKey: ["/api/recipes", recipe?.id],
    enabled: !!recipe?.id && open && needsDetailedInfo,
  });

  const addToHistoryMutation = useMutation({
    mutationFn: (recipeData: any) => 
      apiRequest("/api/history", "POST", recipeData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/history"] });
    },
  });

  // Call history mutation when modal opens (using useEffect to prevent infinite loop)
  useEffect(() => {
    if (open && recipe && !addToHistoryMutation.isPending) {
      handleRecipeView();
    }
  }, [open, recipe?.id]); // Only depend on open state and recipe id

  const handleRecipeView = () => {
    if (recipe && recipe.id) {
      const historyData: any = {
        recipeId: recipe.id.toString(),
        recipeName: recipe.title,
        recipeImage: recipe.image,
      };
      
      // For API Ninjas recipes, include extended ingredients for nutrition calculation
      if (String(recipe.id).startsWith('ninjas-') && recipe.extendedIngredients) {
        historyData.extendedIngredients = JSON.stringify(recipe.extendedIngredients);
      }
      
      addToHistoryMutation.mutate(historyData);
    }
  };

  // Early return if recipe is null or undefined - AFTER all hooks are defined
  if (!recipe) {
    return null;
  }

  // Now using properly parsed recipes, no need for complex extraction
  const displayTitle = recipe.title;
  
  console.log('[DEBUG] RecipeModal rendering with recipe:', displayTitle);
  console.log('[DEBUG] Modal open state:', open);
  console.log('[DEBUG] Recipe has extendedIngredients:', !!recipe.extendedIngredients);
  console.log('[DEBUG] Recipe has analyzedInstructions:', !!recipe.analyzedInstructions);



  const hasIngredient = (ingredientName: string) => {
    return selectedIngredients.some(selected => 
      selected.toLowerCase().includes(ingredientName.toLowerCase()) ||
      ingredientName.toLowerCase().includes(selected.toLowerCase())
    );
  };

  const handleSubstituteSelection = (substitute: any) => {
    // Handle substitute selection - this matches the expected interface
    if (substitute && substitute.original && substitute.name) {
      setSubstitutions(prev => ({
        ...prev,
        [substitute.original]: substitute.name
      }));
    }
  };

  // Fetch substitution data for missing ingredients
  const fetchSubstitutionData = async (ingredientName: string) => {
    if (substitutionData[ingredientName]) return;
    
    try {
      const response = await fetch(`/api/ingredients/${encodeURIComponent(ingredientName)}/substitutes`);
      const data = await response.json();
      
      // Only store data if we got valid substitutes or clear failure message
      if (data && data.substitutes?.length > 0) {
        setSubstitutionData(prev => ({
          ...prev,
          [ingredientName]: {
            substitutes: data.substitutes,
            message: data.message
          }
        }));
      } else {
        // Store empty result to prevent repeated API calls and use fallback
        setSubstitutionData(prev => ({
          ...prev,
          [ingredientName]: { 
            substitutes: [], 
            message: data?.message || "No professional substitutes available" 
          }
        }));
      }
    } catch (error) {
      console.error(`Failed to fetch substitutes for ${ingredientName}:`, error);
      setSubstitutionData(prev => ({
        ...prev,
        [ingredientName]: { substitutes: [], message: "Error loading substitutes" }
      }));
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/50" onClick={() => onOpenChange(false)} />
      <div 
        className="relative w-[95vw] max-w-4xl h-[90vh] overflow-hidden flex flex-col bg-white dark:bg-gray-900 rounded-lg shadow-xl border-0 z-10"
        aria-describedby="recipe-description"
      >
        <div id="recipe-description" className="sr-only">
          Recipe dialog showing detailed information for {displayTitle}, including ingredients, instructions, and nutritional information.
        </div>
        
        <div className="flex-shrink-0 border-b p-4 bg-white dark:bg-gray-900">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-medium text-[hsl(20,14.3%,4.1%)] dark:text-white">
              {displayTitle}
            </h2>
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => onOpenChange(false)}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>
        
        <div className="flex-1 overflow-hidden flex flex-col">
          {/* Recipe Image - Better positioned with container constraints */}
          <div className="flex-shrink-0 p-4 pb-0">
            <div className="w-full h-40 overflow-hidden rounded-lg bg-gray-100">
              <img 
                src={recipe.image} 
                alt={displayTitle}
                className="w-full h-full object-cover object-center"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.src = `https://via.placeholder.com/600x400/e2e8f0/64748b?text=${encodeURIComponent(displayTitle.slice(0, 20))}`;
                }}
              />
            </div>
          </div>

          {/* Recipe Info */}
          <div className="flex-shrink-0 p-4">
            <div className="flex items-center space-x-4 mb-4">
              {((recipeDetails as any)?.readyInMinutes || recipe.readyInMinutes) && (
                <Badge variant="outline" className="bg-gray-100">
                  <Clock className="w-3 h-3 mr-1" />
                  {(recipeDetails as any)?.readyInMinutes || recipe.readyInMinutes} min
                </Badge>
              )}
              {((recipeDetails as any)?.servings || recipe.servings) && (
                <Badge variant="outline" className="bg-gray-100">
                  <Users className="w-3 h-3 mr-1" />
                  {(recipeDetails as any)?.servings || recipe.servings} servings
                </Badge>
              )}
            </div>

            {/* Dietary Badges */}
            {(recipeDetails || recipe.diets || recipe.cuisines) && (
              <div className="mb-4">
                <DietaryBadges recipe={recipeDetails || recipe} showAll={true} />
              </div>
            )}
          </div>
          
          {/* Tabs - This should take remaining space */}
          <div className="flex-1 px-4 pb-4 overflow-hidden">
            <Tabs defaultValue="overview" className="w-full h-full flex flex-col">
              <TabsList className="grid w-full grid-cols-3 flex-shrink-0">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="ingredients">Ingredients</TabsTrigger>
                <TabsTrigger value="nutrition">Nutrition</TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="flex-1 overflow-y-auto space-y-4 mt-4">
              {/* Recipe Summary */}
              <div>
                <h3 className="font-medium text-[hsl(20,14.3%,4.1%)] mb-3">Description</h3>
                <div className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
                  {((recipeDetails as any)?.summary || recipe.summary) ? (
                    <div 
                      dangerouslySetInnerHTML={{ 
                        __html: String((recipeDetails as any)?.summary || recipe.summary || '').replace(/<a[^>]*>/g, '').replace(/<\/a>/g, '') 
                      }}
                    />
                  ) : (
                    // Enhanced fallback for recipes without summaries
                    <div className="space-y-3">
                      <p>
                        <strong className="text-[hsl(20,14.3%,4.1%)]">{displayTitle}</strong> is a delicious recipe that combines wonderful flavors and traditional cooking techniques.
                      </p>
                      {((recipeDetails as any)?.extendedIngredients || recipe.extendedIngredients) && ((recipeDetails as any)?.extendedIngredients || recipe.extendedIngredients).length > 0 && (
                        <p>
                          This recipe features ingredients like {((recipeDetails as any)?.extendedIngredients || recipe.extendedIngredients).slice(0, 3).map((ing: any) => ing.name).join(', ')}, 
                          creating a flavorful and satisfying dish perfect for any occasion.
                        </p>
                      )}
                      <p>
                        Ready in approximately {(recipeDetails as any)?.readyInMinutes || recipe.readyInMinutes || 30} minutes and serves {(recipeDetails as any)?.servings || recipe.servings || 4} people, 
                        this recipe is ideal for home cooking and brings authentic flavors to your kitchen.
                      </p>
                      <p className="text-xs text-gray-500 mt-2">
                        Recipe from {(recipeDetails as any)?.sourceTag || recipe.sourceTag || 'our recipe collection'}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Instructions */}
              <div>
                <h3 className="font-medium text-[hsl(20,14.3%,4.1%)] mb-3">Instructions</h3>
                {((recipeDetails as any)?.instructions || recipe.instructions) ? (
                  <div 
                    className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed space-y-2"
                    dangerouslySetInnerHTML={{ 
                      __html: String((recipeDetails as any)?.instructions || recipe.instructions || '').replace(/<a[^>]*>/g, '').replace(/<\/a>/g, '') 
                    }}
                  />
                ) : ((recipeDetails as any)?.analyzedInstructions || recipe.analyzedInstructions) ? (
                  <div className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed space-y-2">
                    {((recipeDetails as any)?.analyzedInstructions || recipe.analyzedInstructions)[0]?.steps?.map((step: any, index: number) => (
                      <div key={index} className="flex gap-3">
                        <span className="font-medium text-[hsl(0,72%,51%)] min-w-[1.5rem]">{step.number}.</span>
                        <span>{step.step}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-gray-500 dark:text-gray-400 italic">
                    Detailed cooking instructions are being loaded. Please check the Ingredients tab for the component list to get started with this recipe.
                  </p>
                )}
              </div>
              </TabsContent>

              <TabsContent value="ingredients" className="flex-1 overflow-y-auto space-y-4 mt-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-medium text-[hsl(20,14.3%,4.1%)]">Ingredients</h3>
                <IngredientSubstitutions 
                  trigger={
                    <Button variant="outline" size="sm">
                      <ChefHat className="w-4 h-4 mr-2" />
                      Find Substitutes
                    </Button>
                  }
                />
              </div>
              <IngredientsDisplay 
                recipeDetails={recipeDetails}
                recipe={recipe}
                substitutionData={substitutionData}
                fetchSubstitutionData={fetchSubstitutionData}
                hasIngredient={hasIngredient}
                handleSubstituteSelection={handleSubstituteSelection}
              />
              </TabsContent>

              <TabsContent value="nutrition" className="flex-1 overflow-y-auto space-y-4 mt-4">
                <NutritionInfo 
                  recipeId={recipe.id} 
                  servings={(recipeDetails as any)?.servings || 1}
                  recipe={recipe}
                />
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </div>
  );
}
