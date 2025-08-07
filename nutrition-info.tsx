import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { useQuery } from "@tanstack/react-query";
import { getNutritionSummary, formatNutritionValue } from "@/hooks/useNutrition";

interface NutritionData {
  calories: string;
  carbs: string;
  fat: string;
  protein: string;
  servingSize?: string;
  totalServings?: number;
  bad: Array<{
    title: string;
    amount: string;
    percentOfDailyNeeds: number;
  }>;
  good: Array<{
    title: string;
    amount: string;
    percentOfDailyNeeds: number;
  }>;
  nutrients: Array<{
    name: string;
    amount: number;
    unit: string;
    percentOfDailyNeeds: number;
  }>;
}

interface NutritionInfoProps {
  recipeId: number;
  servings?: number;
  recipe?: any; // Accept recipe object directly for enhanced nutrition display
}

export function NutritionInfo({ recipeId, servings = 1, recipe }: NutritionInfoProps) {
  // Check if recipe already has enhanced nutrition data
  const nutritionSummary = recipe ? getNutritionSummary(recipe) : null;
  
  const { data: nutrition, isLoading, error } = useQuery<NutritionData>({
    queryKey: ['/api/recipes', recipeId, 'nutrition'],
    enabled: !!recipeId && !nutritionSummary?.hasData
  });

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            🥗 Nutrition Information
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Use enhanced nutrition data if available, otherwise fallback to legacy API
  if (nutritionSummary?.hasData) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            🥗 Comprehensive Nutrition Information
            {nutritionSummary.estimated && (
              <Badge variant="outline" className="text-xs">Estimated</Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Compact Macronutrients */}
            <div className="grid grid-cols-4 gap-2 text-center">
              <div className="p-2 bg-blue-50 rounded">
                <div className="text-lg font-bold text-blue-600">{nutritionSummary.macronutrients.calories}</div>
                <div className="text-xs text-gray-600">Calories</div>
              </div>
              <div className="p-2 bg-green-50 rounded">
                <div className="text-lg font-bold text-green-600">{nutritionSummary.macronutrients.protein}</div>
                <div className="text-xs text-gray-600">Protein</div>
              </div>
              <div className="p-2 bg-orange-50 rounded">
                <div className="text-lg font-bold text-orange-600">{nutritionSummary.macronutrients.carbs}</div>
                <div className="text-xs text-gray-600">Carbs</div>
              </div>
              <div className="p-2 bg-purple-50 rounded">
                <div className="text-lg font-bold text-purple-600">{nutritionSummary.macronutrients.fat}</div>
                <div className="text-xs text-gray-600">Fat</div>
              </div>
            </div>

            {/* Additional Nutrients - Compact */}
            {(nutritionSummary.macronutrients.fiber !== 'N/A' || nutritionSummary.macronutrients.sugar !== 'N/A' || nutritionSummary.macronutrients.sodium !== 'N/A') && (
              <div className="grid grid-cols-3 gap-2 text-center text-sm">
                {nutritionSummary.macronutrients.fiber !== 'N/A' && (
                  <div className="p-1 bg-gray-50 rounded">
                    <span className="font-medium">{nutritionSummary.macronutrients.fiber}</span>
                    <div className="text-xs text-gray-600">Fiber</div>
                  </div>
                )}
                {nutritionSummary.macronutrients.sugar !== 'N/A' && (
                  <div className="p-1 bg-gray-50 rounded">
                    <span className="font-medium">{nutritionSummary.macronutrients.sugar}</span>
                    <div className="text-xs text-gray-600">Sugar</div>
                  </div>
                )}
                {nutritionSummary.macronutrients.sodium !== 'N/A' && (
                  <div className="p-1 bg-gray-50 rounded">
                    <span className="font-medium">{nutritionSummary.macronutrients.sodium}</span>
                    <div className="text-xs text-gray-600">Sodium</div>
                  </div>
                )}
              </div>
            )}

            {/* Vitamins & Minerals - Ultra Compact */}
            {(Object.keys(nutritionSummary.vitamins).length > 0 || Object.keys(nutritionSummary.minerals).length > 0) && (
              <div className="text-xs text-gray-600 space-y-1">
                {Object.keys(nutritionSummary.vitamins).length > 0 && (
                  <div>
                    <span className="font-medium">Vitamins: </span>
                    {Object.entries(nutritionSummary.vitamins).slice(0, 3).map(([key, value]: [string, any], index) => (
                      <span key={key}>
                        {index > 0 && ', '}
                        {key.replace(/([A-Z])/g, ' $1').trim()} ({formatNutritionValue(value.amount, value.unit)})
                      </span>
                    ))}
                    {Object.keys(nutritionSummary.vitamins).length > 3 && <span>, +{Object.keys(nutritionSummary.vitamins).length - 3} more</span>}
                  </div>
                )}
                {Object.keys(nutritionSummary.minerals).length > 0 && (
                  <div>
                    <span className="font-medium">Minerals: </span>
                    {Object.entries(nutritionSummary.minerals).slice(0, 3).map(([key, value]: [string, any], index) => (
                      <span key={key}>
                        {index > 0 && ', '}
                        {key} ({formatNutritionValue(value.amount, value.unit)})
                      </span>
                    ))}
                    {Object.keys(nutritionSummary.minerals).length > 3 && <span>, +{Object.keys(nutritionSummary.minerals).length - 3} more</span>}
                  </div>
                )}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error || !nutrition) {
    // Check if this is an API Ninjas recipe (starts with "ninjas-")
    const isApiNinjasRecipe = String(recipeId).startsWith('ninjas-');
    
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            🥗 Nutrition Information
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {isApiNinjasRecipe ? (
              <div className="space-y-3">
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  Detailed nutrition information is not available for this recipe from our API Ninjas database.
                </p>
                <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                  <h4 className="font-medium text-blue-900 dark:text-blue-100 mb-2">💡 Nutrition Tips</h4>
                  <ul className="text-sm text-blue-800 dark:text-blue-200 space-y-1">
                    <li>• Check the ingredients tab to see what's included</li>
                    <li>• Look for fresh vegetables and lean proteins</li>
                    <li>• Consider portion sizes based on servings listed</li>
                    <li>• Balance with other meals throughout your day</li>
                  </ul>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  For detailed nutrition facts, try recipes from our Spoonacular database or consult a nutrition calculator.
                </p>
              </div>
            ) : (
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Nutrition information not available for this recipe.
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    );
  }

  const macronutrients = [
    { name: "Calories", value: nutrition.calories, color: "bg-red-500" },
    { name: "Carbs", value: nutrition.carbs, color: "bg-blue-500" },
    { name: "Fat", value: nutrition.fat, color: "bg-yellow-500" },
    { name: "Protein", value: nutrition.protein, color: "bg-green-500" }
  ];

  const getDailyValueColor = (percent: number) => {
    if (percent <= 5) return "text-green-600 dark:text-green-400";
    if (percent <= 15) return "text-yellow-600 dark:text-yellow-400";
    return "text-red-600 dark:text-red-400";
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          🥗 Nutrition Facts
          {servings > 1 && (
            <Badge variant="secondary" className="ml-auto">
              Per serving (of {servings})
            </Badge>
          )}
        </CardTitle>
        <div className="space-y-1">
          {nutrition.servingSize && (
            <div className="text-sm text-gray-600 dark:text-gray-300 font-medium">
              Serving Size: {nutrition.servingSize}
            </div>
          )}
          {nutrition.totalServings && (
            <div className="text-sm text-gray-500 dark:text-gray-400">
              Total Servings: {nutrition.totalServings}
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Macronutrients */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {macronutrients.map((macro) => (
            <div key={macro.name} className="text-center">
              <div className={`w-4 h-4 ${macro.color} rounded mx-auto mb-2`}></div>
              <p className="text-sm font-medium">{macro.name}</p>
              <p className="text-lg font-bold">{macro.value}</p>
            </div>
          ))}
        </div>

        <Separator />

        {/* Good Nutrients */}
        {nutrition.good && nutrition.good.length > 0 && (
          <div>
            <h4 className="font-semibold text-green-700 dark:text-green-400 mb-3 flex items-center gap-2">
              ✅ Good Source Of
            </h4>
            <div className="space-y-2">
              {nutrition.good.map((nutrient, index) => (
                <div key={index} className="flex justify-between items-center">
                  <span className="text-sm">{nutrient.title}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">{nutrient.amount}</span>
                    <Badge variant="outline" className="text-xs">
                      {Math.round(nutrient.percentOfDailyNeeds)}% DV
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Nutrients to Watch */}
        {nutrition.bad && nutrition.bad.length > 0 && (
          <div>
            <h4 className="font-semibold text-orange-700 dark:text-orange-400 mb-3 flex items-center gap-2">
              ⚠️ Watch Your Intake
            </h4>
            <div className="space-y-2">
              {nutrition.bad.map((nutrient, index) => (
                <div key={index} className="flex justify-between items-center">
                  <span className="text-sm">{nutrient.title}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">{nutrient.amount}</span>
                    <Badge 
                      variant="outline" 
                      className={`text-xs ${getDailyValueColor(nutrient.percentOfDailyNeeds)}`}
                    >
                      {Math.round(nutrient.percentOfDailyNeeds)}% DV
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Detailed Nutrients */}
        {nutrition.nutrients && nutrition.nutrients.length > 0 && (
          <div>
            <h4 className="font-semibold mb-3">📊 Detailed Breakdown</h4>
            <div className="space-y-3">
              {nutrition.nutrients
                .filter(n => n.percentOfDailyNeeds > 5) // Only show significant nutrients
                .sort((a, b) => b.percentOfDailyNeeds - a.percentOfDailyNeeds)
                .slice(0, 8) // Limit to top 8 nutrients
                .map((nutrient, index) => (
                  <div key={index} className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span>{nutrient.name}</span>
                      <span className="font-medium">
                        {nutrient.amount}{nutrient.unit} ({Math.round(nutrient.percentOfDailyNeeds)}% DV)
                      </span>
                    </div>
                    <Progress 
                      value={Math.min(nutrient.percentOfDailyNeeds, 100)} 
                      className="h-2"
                    />
                  </div>
                ))}
            </div>
          </div>
        )}

        <div className="text-xs text-gray-500 dark:text-gray-400 pt-2 border-t">
          * Percent Daily Values are based on a 2,000 calorie diet.
        </div>
      </CardContent>
    </Card>
  );
}