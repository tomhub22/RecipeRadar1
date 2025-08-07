import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock, Users, Utensils, Plus, ShoppingCart, BarChart3 } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export function MealPlanningPage() {
  const { toast } = useToast();
  const [timeFrame, setTimeFrame] = useState<'day' | 'week'>('week');
  const [targetCalories, setTargetCalories] = useState('');
  const [diet, setDiet] = useState('');
  const [exclude, setExclude] = useState('');
  const [generatedPlan, setGeneratedPlan] = useState<any>(null);

  const generateMealPlanMutation = useMutation({
    mutationFn: async (params: any) => {
      const response = await apiRequest("/api/meal-plan/generate", "POST", params);
      return response.json();
    },
    onSuccess: (data) => {
      setGeneratedPlan(data);
      toast({
        title: "Meal Plan Generated!",
        description: `Your ${timeFrame} meal plan is ready with balanced nutrition.`,
      });
    },
    onError: (error) => {
      toast({
        title: "Generation Failed",
        description: "Unable to generate meal plan. Please check your API key.",
        variant: "destructive",
      });
    },
  });

  const handleGeneratePlan = () => {
    const params: any = { timeFrame };
    if (targetCalories) params.targetCalories = parseInt(targetCalories);
    if (diet && diet !== 'any') params.diet = diet;
    if (exclude) params.exclude = exclude;
    
    generateMealPlanMutation.mutate(params);
  };

  const formatNutrient = (nutrient: any) => {
    if (!nutrient) return 'N/A';
    return `${Math.round(nutrient.amount)}${nutrient.unit}`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Meal Planning</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Generate personalized meal plans with automatic nutrition calculation
          </p>
        </div>
        <div className="flex items-center space-x-2 text-sm text-gray-500">
          <Calendar className="h-4 w-4" />
          <span>Powered by Spoonacular</span>
        </div>
      </div>

      {/* Generation Form */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Utensils className="h-5 w-5" />
            <span>Generate Meal Plan</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <Label htmlFor="timeFrame">Time Frame</Label>
              <Select value={timeFrame} onValueChange={(value: 'day' | 'week') => setTimeFrame(value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="day">Single Day</SelectItem>
                  <SelectItem value="week">Full Week</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="calories">Target Calories (optional)</Label>
              <Input
                id="calories"
                type="number"
                placeholder="e.g., 2000"
                value={targetCalories}
                onChange={(e) => setTargetCalories(e.target.value)}
              />
            </div>

            <div>
              <Label htmlFor="diet">Diet Type (optional)</Label>
              <Select value={diet} onValueChange={setDiet}>
                <SelectTrigger>
                  <SelectValue placeholder="Select diet" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="any">Any Diet</SelectItem>
                  <SelectItem value="vegetarian">Vegetarian</SelectItem>
                  <SelectItem value="vegan">Vegan</SelectItem>
                  <SelectItem value="ketogenic">Ketogenic</SelectItem>
                  <SelectItem value="paleo">Paleo</SelectItem>
                  <SelectItem value="primal">Primal</SelectItem>
                  <SelectItem value="whole30">Whole30</SelectItem>
                  <SelectItem value="gluten free">Gluten Free</SelectItem>
                  <SelectItem value="dairy free">Dairy Free</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="exclude">Exclude Ingredients</Label>
              <Input
                id="exclude"
                placeholder="e.g., nuts, shellfish"
                value={exclude}
                onChange={(e) => setExclude(e.target.value)}
              />
            </div>
          </div>

          <Button
            onClick={handleGeneratePlan}
            disabled={generateMealPlanMutation.isPending}
            className="w-full"
          >
            {generateMealPlanMutation.isPending ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2" />
                Generating Meal Plan...
              </>
            ) : (
              <>
                <Calendar className="h-4 w-4 mr-2" />
                Generate {timeFrame === 'week' ? 'Weekly' : 'Daily'} Meal Plan
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Generated Meal Plan */}
      {generatedPlan && (
        <div className="space-y-6">


          {/* Meal Plan Content */}
          {timeFrame === 'week' && generatedPlan.week ? (
            // Weekly Plan - Two Column Grid
            <div className="grid gap-6">
              {Object.entries(generatedPlan.week).map(([day, dayData]: [string, any]) => (
                <Card key={day}>
                  <CardHeader>
                    <CardTitle className="capitalize">{day}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid lg:grid-cols-2 gap-4">
                      {dayData.meals?.map((meal: any, idx: number) => (
                        <div key={idx} className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                          <div className="flex items-start gap-4">
                            {/* Left Side - Meal Info */}
                            <div className="flex-1">
                              <div className="flex items-center space-x-3 mb-2">
                                <div className="w-10 h-10 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center justify-center">
                                  <Utensils className="h-5 w-5 text-green-600" />
                                </div>
                                <div>
                                  <h4 className="font-medium text-sm">{meal.title}</h4>
                                  <div className="flex items-center space-x-3 text-xs text-gray-500 mt-1">
                                    <span className="flex items-center space-x-1">
                                      <Clock className="h-3 w-3" />
                                      <span>{meal.readyInMinutes} min</span>
                                    </span>
                                    <span className="flex items-center space-x-1">
                                      <Users className="h-3 w-3" />
                                      <span>{meal.servings}</span>
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </div>
                            
                            {/* Right Side - Nutrition Info */}
                            {meal.nutrition?.macronutrients && (
                              <div className="flex-shrink-0 w-20 p-2 bg-white dark:bg-gray-700 rounded-lg border">
                                <div className="text-xs text-center space-y-1">
                                  <div className="text-blue-600 font-bold">
                                    {meal.calories || meal.nutrition.macronutrients.calories || 'N/A'}
                                  </div>
                                  <div className="text-green-600 font-medium">{meal.nutrition.macronutrients.protein || 0}g</div>
                                  <div className="text-orange-600 font-medium">{meal.nutrition.macronutrients.carbs || 0}g</div>
                                  <div className="text-purple-600 font-medium">{meal.nutrition.macronutrients.fat || 0}g</div>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            // Daily Plan - Two Column Grid
            generatedPlan.meals && (
              <Card>
                <CardHeader>
                  <CardTitle>Today's Meals</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid lg:grid-cols-2 gap-4">
                    {generatedPlan.meals.map((meal: any, idx: number) => (
                      <div key={idx} className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                        <div className="flex items-start gap-4">
                          {/* Left Side - Meal Info */}
                          <div className="flex-1">
                            <div className="flex items-center space-x-3 mb-2">
                              <div className="w-12 h-12 bg-gray-200 dark:bg-gray-700 rounded-lg flex items-center justify-center">
                                {meal.image ? (
                                  <img src={meal.image} alt={meal.title} className="w-full h-full object-cover rounded-lg" />
                                ) : (
                                  <Utensils className="h-6 w-6 text-gray-400" />
                                )}
                              </div>
                              <div>
                                <h4 className="font-medium text-sm">{meal.title}</h4>
                                <div className="flex items-center space-x-3 text-xs text-gray-500 mt-1">
                                  <span className="flex items-center space-x-1">
                                    <Clock className="h-3 w-3" />
                                    <span>{meal.readyInMinutes} min</span>
                                  </span>
                                  <span className="flex items-center space-x-1">
                                    <Users className="h-3 w-3" />
                                    <span>{meal.servings}</span>
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>
                          
                          {/* Right Side - Nutrition Info */}
                          {meal.nutrition?.macronutrients && (
                            <div className="flex-shrink-0 w-20 p-2 bg-white dark:bg-gray-700 rounded-lg border">
                              <div className="text-xs text-center space-y-1">
                                <div className="text-blue-600 font-bold">
                                  {meal.calories || meal.nutrition.macronutrients.calories || 'N/A'}
                                </div>
                                <div className="text-green-600 font-medium">{meal.nutrition.macronutrients.protein || 0}g</div>
                                <div className="text-orange-600 font-medium">{meal.nutrition.macronutrients.carbs || 0}g</div>
                                <div className="text-purple-600 font-medium">{meal.nutrition.macronutrients.fat || 0}g</div>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )
          )}

          {/* Action Buttons */}
          <div className="flex space-x-4">
            <Button variant="outline" className="flex-1">
              <ShoppingCart className="h-4 w-4 mr-2" />
              Generate Shopping List
            </Button>
            <Button variant="outline" className="flex-1">
              <Calendar className="h-4 w-4 mr-2" />
              Save to Calendar
            </Button>
          </div>
        </div>
      )}

      {/* Empty State */}
      {!generatedPlan && !generateMealPlanMutation.isPending && (
        <Card>
          <CardContent className="py-12 text-center">
            <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              Ready to Plan Your Meals?
            </h3>
            <p className="text-gray-500 dark:text-gray-400 mb-6">
              Generate personalized meal plans with balanced nutrition and automatic shopping lists.
            </p>
            <div className="flex justify-center space-x-6 text-sm text-gray-500">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span>Balanced Nutrition</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                <span>Dietary Preferences</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                <span>Auto Shopping Lists</span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}