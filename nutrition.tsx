import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { BarChart3, Search, Apple, Zap, Shield, Heart } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export function NutritionPage() {
  const { toast } = useToast();
  const [ingredients, setIngredients] = useState('');
  const [nutritionData, setNutritionData] = useState<any>(null);

  const analyzeNutritionMutation = useMutation({
    mutationFn: async (ingredientList: string[]) => {
      const response = await apiRequest("/api/nutrition/by-ingredients", "POST", {
        ingredients: ingredientList
      });
      return response.json();
    },
    onSuccess: (data) => {
      setNutritionData(data);
      toast({
        title: "Analysis Complete!",
        description: "Comprehensive nutrition data calculated successfully.",
      });
    },
    onError: (error) => {
      toast({
        title: "Analysis Failed",
        description: "Unable to analyze nutrition. Please check your API key.",
        variant: "destructive",
      });
    },
  });

  const handleAnalyze = () => {
    const ingredientList = ingredients
      .split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0);
    
    if (ingredientList.length > 0) {
      analyzeNutritionMutation.mutate(ingredientList);
    }
  };

  const getNutrientColor = (nutrient: string) => {
    const colors: Record<string, string> = {
      'calories': 'text-red-600',
      'protein': 'text-blue-600',
      'fat': 'text-yellow-600',
      'carbohydrates': 'text-green-600',
      'fiber': 'text-purple-600',
      'sugar': 'text-pink-600',
      'sodium': 'text-orange-600',
    };
    return colors[nutrient.toLowerCase()] || 'text-gray-600';
  };

  const formatNutrient = (nutrient: any) => {
    if (!nutrient) return 'N/A';
    const amount = parseFloat(nutrient.amount || nutrient);
    const unit = nutrient.unit || '';
    return `${amount.toFixed(1)}${unit}`;
  };

  const getPercentDV = (nutrient: any) => {
    if (!nutrient?.percentOfDailyNeeds) return null;
    return Math.round(nutrient.percentOfDailyNeeds);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Nutrition Analysis</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Analyze nutritional content with comprehensive data from USDA database
          </p>
        </div>
        <div className="flex items-center space-x-2 text-sm text-gray-500">
          <BarChart3 className="h-4 w-4" />
          <span>150+ Nutrients Tracked</span>
        </div>
      </div>

      {/* Analysis Form */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Apple className="h-5 w-5" />
            <span>Ingredient Analysis</span>
          </CardTitle>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Enter ingredients (one per line) to get detailed nutrition analysis
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="ingredients">Ingredients</Label>
            <Textarea
              id="ingredients"
              placeholder={`1 cup chicken breast
2 tablespoons olive oil
1 medium banana
100g brown rice`}
              value={ingredients}
              onChange={(e) => setIngredients(e.target.value)}
              rows={6}
              className="font-mono text-sm"
            />
          </div>
          <Button
            onClick={handleAnalyze}
            disabled={analyzeNutritionMutation.isPending || !ingredients.trim()}
            className="w-full"
          >
            {analyzeNutritionMutation.isPending ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2" />
                Analyzing Nutrition...
              </>
            ) : (
              <>
                <Search className="h-4 w-4 mr-2" />
                Analyze Ingredients
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Nutrition Results */}
      {nutritionData && (
        <div className="space-y-6">
          {/* Macronutrients Overview */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Zap className="h-5 w-5" />
                <span>Macronutrients</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <div className="text-center">
                  <div className="text-3xl font-bold text-red-600 mb-1">
                    {formatNutrient(nutritionData.calories)}
                  </div>
                  <div className="text-sm text-gray-500">Calories</div>
                  {getPercentDV(nutritionData.calories) && (
                    <div className="text-xs text-gray-400 mt-1">
                      {getPercentDV(nutritionData.calories)}% DV
                    </div>
                  )}
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-blue-600 mb-1">
                    {formatNutrient(nutritionData.protein)}
                  </div>
                  <div className="text-sm text-gray-500">Protein</div>
                  {getPercentDV(nutritionData.protein) && (
                    <div className="text-xs text-gray-400 mt-1">
                      {getPercentDV(nutritionData.protein)}% DV
                    </div>
                  )}
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-yellow-600 mb-1">
                    {formatNutrient(nutritionData.fat)}
                  </div>
                  <div className="text-sm text-gray-500">Total Fat</div>
                  {getPercentDV(nutritionData.fat) && (
                    <div className="text-xs text-gray-400 mt-1">
                      {getPercentDV(nutritionData.fat)}% DV
                    </div>
                  )}
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-green-600 mb-1">
                    {formatNutrient(nutritionData.carbohydrates)}
                  </div>
                  <div className="text-sm text-gray-500">Carbs</div>
                  {getPercentDV(nutritionData.carbohydrates) && (
                    <div className="text-xs text-gray-400 mt-1">
                      {getPercentDV(nutritionData.carbohydrates)}% DV
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Detailed Nutrients */}
          {nutritionData.nutrients && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Shield className="h-5 w-5" />
                  <span>Detailed Nutrition Facts</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4">
                  {nutritionData.nutrients.map((nutrient: any, idx: number) => {
                    const percentDV = getPercentDV(nutrient);
                    return (
                      <div key={idx} className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-800 last:border-b-0">
                        <div className="flex-grow">
                          <div className="font-medium text-gray-900 dark:text-white">
                            {nutrient.name}
                          </div>
                          {percentDV && (
                            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mt-1">
                              <div
                                className="bg-blue-600 h-2 rounded-full transition-all"
                                style={{ width: `${Math.min(percentDV, 100)}%` }}
                              />
                            </div>
                          )}
                        </div>
                        <div className="text-right ml-4">
                          <div className="font-medium">
                            {formatNutrient(nutrient)}
                          </div>
                          {percentDV && (
                            <div className="text-sm text-gray-500">
                              {percentDV}% DV
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Properties & Dietary Info */}
          {nutritionData.properties && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Heart className="h-5 w-5" />
                  <span>Dietary Properties</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {nutritionData.properties.map((property: any, idx: number) => (
                    <div key={idx} className="text-center p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      <div className="text-2xl font-bold text-green-600 mb-1">
                        {formatNutrient(property)}
                      </div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">
                        {property.name}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Flavonoids & Antioxidants */}
          {nutritionData.flavonoids && (
            <Card>
              <CardHeader>
                <CardTitle>Flavonoids & Antioxidants</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-3">
                  {nutritionData.flavonoids.map((flavonoid: any, idx: number) => (
                    <div key={idx} className="flex justify-between items-center">
                      <span className="text-gray-700 dark:text-gray-300">{flavonoid.name}</span>
                      <Badge variant="outline">{formatNutrient(flavonoid)}</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Weight & Calorie Estimate */}
          {nutritionData.weightPerServing && (
            <Card>
              <CardHeader>
                <CardTitle>Serving Information</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4 text-center">
                  <div>
                    <div className="text-2xl font-bold text-gray-900 dark:text-white">
                      {formatNutrient(nutritionData.weightPerServing)}
                    </div>
                    <div className="text-sm text-gray-500">Weight per Serving</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-gray-900 dark:text-white">
                      {formatNutrient(nutritionData.caloricBreakdown?.percentProtein)}%
                    </div>
                    <div className="text-sm text-gray-500">Protein Calories</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Empty State */}
      {!nutritionData && !analyzeNutritionMutation.isPending && (
        <Card>
          <CardContent className="py-12 text-center">
            <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              Comprehensive Nutrition Analysis
            </h3>
            <p className="text-gray-500 dark:text-gray-400 mb-6">
              Get detailed nutritional information for any combination of ingredients with USDA-sourced data.
            </p>
            <div className="flex justify-center space-x-6 text-sm text-gray-500">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                <span>150+ Nutrients</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span>Daily Value %</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                <span>USDA Database</span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}