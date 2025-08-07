import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Clock, Users, ChefHat } from "lucide-react";
import { Link } from "wouter";

interface CookbookRecipe {
  id: string;
  title: string;
  description?: string;
  ingredients: Array<{
    name: string;
    amount: number;
    unit: string;
    original: string;
  }>;
  instructions: string[];
  servings?: number;
  prepTime?: number;
  cookTime?: number;
  totalTime?: number;
  difficulty?: string;
  cuisine?: string;
  mealType?: string;
  dietaryTags?: string[];
  imageUrl?: string;
  createdAt: string;
  nutrition?: {
    macronutrients?: {
      calories: string;
      protein: string;
      carbs: string;
      fat: string;
      fiber?: string;
      sugar?: string;
      sodium?: string;
    };
    calories?: string;
    protein?: string;
    carbs?: string;
    fat?: string;
    vitamins?: Record<string, any>;
    minerals?: Record<string, any>;
    estimated?: boolean;
  };
}

export default function CookbookRecipes() {
  const { data: recipes = [], isLoading } = useQuery<CookbookRecipe[]>({
    queryKey: ["/api/recipes/public"],
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[hsl(60,4.8%,95.9%)] p-4">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center mb-6">
            <Link href="/">
              <Button variant="ghost" size="sm" className="mr-4">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Recipe Finder
              </Button>
            </Link>
            <h1 className="text-2xl font-semibold">Loading Cookbook Recipes...</h1>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[hsl(60,4.8%,95.9%)] p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center mb-6">
          <Link href="/">
            <Button variant="ghost" size="sm" className="mr-4">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Recipe Finder
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-semibold text-[hsl(20,14.3%,4.1%)]">Community Cookbook</h1>
            <p className="text-[hsl(25,5.3%,44.7%)]">Recipes from uploaded cookbooks</p>
          </div>
        </div>

        {/* Recipe Grid */}
        {recipes.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <ChefHat className="w-12 h-12 mx-auto mb-4 text-[hsl(25,5.3%,44.7%)]" />
              <h3 className="text-lg font-medium text-[hsl(20,14.3%,4.1%)] mb-2">No Public Recipes Yet</h3>
              <p className="text-[hsl(25,5.3%,44.7%)]">
                Upload a cookbook from the main page to add recipes to the community collection.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recipes.map((recipe) => (
              <Card key={recipe.id} className="hover:shadow-lg transition-shadow">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg leading-tight">
                    {recipe.title}
                  </CardTitle>
                  {recipe.description && (
                    <p className="text-sm text-[hsl(25,5.3%,44.7%)] line-clamp-2">
                      {recipe.description}
                    </p>
                  )}
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Recipe Info */}
                  <div className="flex items-center gap-4 text-sm text-[hsl(25,5.3%,44.7%)]">
                    {recipe.servings && (
                      <div className="flex items-center gap-1">
                        <Users className="w-4 h-4" />
                        {recipe.servings}
                      </div>
                    )}
                    {recipe.totalTime && (
                      <div className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        {recipe.totalTime}m
                      </div>
                    )}
                    {recipe.difficulty && (
                      <Badge variant="secondary" className="text-xs">
                        {recipe.difficulty}
                      </Badge>
                    )}
                  </div>

                  {/* Ingredients Preview */}
                  <div>
                    <h4 className="text-sm font-medium text-[hsl(20,14.3%,4.1%)] mb-2">
                      Ingredients ({recipe.ingredients.length})
                    </h4>
                    <div className="space-y-1">
                      {recipe.ingredients.slice(0, 3).map((ingredient, index) => (
                        <div key={index} className="text-xs text-[hsl(25,5.3%,44.7%)]">
                          {ingredient.amount} {ingredient.unit} {ingredient.name}
                        </div>
                      ))}
                      {recipe.ingredients.length > 3 && (
                        <div className="text-xs text-[hsl(25,5.3%,44.7%)] font-medium">
                          +{recipe.ingredients.length - 3} more ingredients
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Nutrition Info - Compact */}
                  {recipe.nutrition && (
                    <div className="p-1.5 bg-gray-50 rounded">
                      <div className="flex gap-2 text-xs">
                        <span className="text-blue-600 font-medium">
                          {recipe.nutrition.macronutrients?.calories || recipe.nutrition.calories || 'N/A'}
                        </span>
                        <span className="text-green-600">
                          {recipe.nutrition.macronutrients?.protein || recipe.nutrition.protein || 'N/A'}
                        </span>
                        <span className="text-orange-600">
                          {recipe.nutrition.macronutrients?.carbs || recipe.nutrition.carbs || 'N/A'}
                        </span>
                        <span className="text-purple-600">
                          {recipe.nutrition.macronutrients?.fat || recipe.nutrition.fat || 'N/A'}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Tags */}
                  {(recipe.cuisine || recipe.mealType || recipe.dietaryTags?.length) && (
                    <div className="flex flex-wrap gap-1">
                      {recipe.cuisine && (
                        <Badge variant="outline" className="text-xs">
                          {recipe.cuisine}
                        </Badge>
                      )}
                      {recipe.mealType && (
                        <Badge variant="outline" className="text-xs">
                          {recipe.mealType}
                        </Badge>
                      )}
                      {recipe.dietaryTags?.slice(0, 2).map((tag) => (
                        <Badge key={tag} variant="outline" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  )}

                  {/* Instructions Preview */}
                  {recipe.instructions?.length > 0 && (
                    <div>
                      <h4 className="text-sm font-medium text-[hsl(20,14.3%,4.1%)] mb-2">
                        Instructions
                      </h4>
                      <p className="text-xs text-[hsl(25,5.3%,44.7%)] line-clamp-3">
                        {recipe.instructions[0]}
                      </p>
                      {recipe.instructions.length > 1 && (
                        <p className="text-xs text-[hsl(25,5.3%,44.7%)] font-medium mt-1">
                          +{recipe.instructions.length - 1} more steps
                        </p>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}