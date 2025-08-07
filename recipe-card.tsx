import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Bookmark, Share2, Clock, Users, Lightbulb, Heart } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { SCALING_OPTIONS } from "@/lib/constants";
import { DietaryBadges } from "./dietary-badges";
import { getNutritionSummary } from "@/hooks/useNutrition";

interface RecipeCardProps {
  recipe: any;
  onRecipeClick: (recipe: any) => void;
}

export function RecipeCard({ recipe, onRecipeClick }: RecipeCardProps) {
  const [scale, setScale] = useState(1);
  const queryClient = useQueryClient();

  const addToHistoryMutation = useMutation({
    mutationFn: (recipeData: any) => 
      apiRequest("/api/history", "POST", recipeData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/history"] });
    },
  });

  const handleRecipeClick = () => {
    // Add to history with extended ingredients for nutrition calculation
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
    onRecipeClick(recipe);
  };

  const handleShare = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (navigator.share) {
      navigator.share({
        title: recipe.title,
        text: `Check out this recipe: ${recipe.title}`,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
    }
  };

  const getMatchBadge = () => {
    const percentage = recipe.matchPercentage || 0;
    const priorityScore = recipe.priorityScore || 0;
    const regularScore = recipe.regularScore || 0;
    const stapleScore = recipe.stapleScore || 0;
    
    // Show protein priority badge if it has protein matches
    if (recipe.hasProteinMatch && recipe.proteinScore > 0) {
      return (
        <div className="flex gap-2 flex-wrap">
          <Badge className="bg-[hsl(0,72%,51%)] text-white">🥩 Protein Match</Badge>
          {priorityScore > 0 && (
            <Badge className="bg-[hsl(0,72%,51%)] text-white border border-yellow-400">⭐ Important: {priorityScore}%</Badge>
          )}
          {regularScore > 0 && (
            <Badge className="bg-[hsl(268,83%,58%)] text-white">Regular: {regularScore}%</Badge>
          )}
          {stapleScore > 0 && (
            <Badge className="bg-[hsl(220,13%,69%)] text-gray-900">Staples: {stapleScore}%</Badge>
          )}
        </div>
      );
    }
    
    // Show separate scores for different priority levels
    const badges = [];
    
    if (priorityScore > 0) {
      if (priorityScore === 100) {
        badges.push(<Badge key="priority" className="bg-[hsl(0,72%,51%)] text-white border border-yellow-400">⭐ Important: 100%</Badge>);
      } else if (priorityScore >= 80) {
        badges.push(<Badge key="priority" className="bg-[hsl(0,72%,51%)] text-white border border-yellow-400">⭐ Important: {priorityScore}%</Badge>);
      } else {
        badges.push(<Badge key="priority" className="bg-[hsl(0,72%,51%)]/80 text-white border border-yellow-400">⭐ Important: {priorityScore}%</Badge>);
      }
    }
    
    if (regularScore > 0) {
      if (regularScore === 100) {
        badges.push(<Badge key="regular" className="bg-[hsl(122,39%,49%)] text-white">Regular: 100%</Badge>);
      } else if (regularScore >= 80) {
        badges.push(<Badge key="regular" className="bg-[hsl(134,61%,41%)] text-white">Regular: {regularScore}%</Badge>);
      } else {
        badges.push(<Badge key="regular" className="bg-[hsl(268,83%,58%)] text-white">Regular: {regularScore}%</Badge>);
      }
    }
    
    if (stapleScore > 0) {
      badges.push(<Badge key="staple" className="bg-[hsl(220,13%,69%)] text-gray-900">Staples: {stapleScore}%</Badge>);
    }
    
    if (badges.length === 0) {
      // Fallback to overall percentage for recipes without specific scoring
      if (percentage === 100) {
        return <Badge className="bg-[hsl(122,39%,49%)] text-white">100% Match</Badge>;
      } else if (percentage >= 80) {
        return <Badge className="bg-[hsl(134,61%,41%)] text-white">{percentage}% Match</Badge>;
      } else {
        return <Badge className="bg-[hsl(38,92%,50%)] text-white">{percentage}% Match</Badge>;
      }
    }
    
    return <div className="flex gap-2 flex-wrap">{badges}</div>;
  };

  const getMissingIngredients = () => {
    if (!recipe.missedIngredients || recipe.missedIngredients.length === 0) {
      return null;
    }

    // Get the first missing ingredient for substitution suggestion
    const firstMissing = recipe.missedIngredients[0];
    if (!firstMissing) return null;
    
    return (
      <div className="bg-blue-50 border border-blue-200 rounded p-2 text-sm mt-3">
        <div className="flex items-start">
          <Lightbulb className="w-4 h-4 text-blue-600 mr-2 mt-0.5 flex-shrink-0" />
          <span className="text-blue-800">
            <strong>Missing:</strong> {firstMissing.name} - 
            <button 
              className="ml-1 text-blue-600 underline hover:text-blue-800"
              onClick={(e) => {
                e.stopPropagation();
                // TODO: Open substitution modal
                console.log('Find substitutes for:', firstMissing.name);
              }}
            >
              Find substitutes
            </button>
          </span>
        </div>
      </div>
    );
  };

  const nutritionSummary = getNutritionSummary(recipe);

  return (
    <Card 
      className="shadow-[0_2px_4px_rgba(0,0,0,0.1),0_8px_16px_rgba(0,0,0,0.1)] hover:shadow-[0_4px_8px_rgba(0,0,0,0.12),0_12px_24px_rgba(0,0,0,0.15)] transition-shadow cursor-pointer"
      onClick={handleRecipeClick}
    >
      <CardContent className="p-6">
        <div className="flex items-start gap-4 mb-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center space-x-2 mb-2">
              {getMatchBadge()}
              {recipe.readyInMinutes && (
                <Badge variant="outline" className="bg-gray-100 text-[hsl(20,14.3%,4.1%)]">
                  <Clock className="w-3 h-3 mr-1" />
                  {recipe.readyInMinutes} min
                </Badge>
              )}
              {recipe.servings && (
                <Badge variant="outline" className="bg-gray-100 text-[hsl(20,14.3%,4.1%)]">
                  <Users className="w-3 h-3 mr-1" />
                  {recipe.servings} servings
                </Badge>
              )}
              {recipe.sourceTag && (
                <Badge 
                  variant="outline" 
                  className={
                    recipe.sourceTag?.includes("API Ninjas") || recipe.sourceTag?.includes("🥘")
                      ? "bg-blue-100 text-blue-700 border-blue-300" 
                      : recipe.sourceTag?.includes("Tasty") || recipe.sourceTag?.includes("🍳")
                      ? "bg-green-100 text-green-700 border-green-300"
                      : recipe.sourceTag?.includes("Food.com") || recipe.sourceTag?.includes("🍳")
                      ? "bg-purple-100 text-purple-700 border-purple-300"
                      : "bg-orange-100 text-orange-700 border-orange-300"
                  }
                >
                  {recipe.sourceTag}
                </Badge>
              )}
            </div>
            
            {/* Dietary badges */}
            <div className="mb-3">
              <DietaryBadges recipe={recipe} showAll={false} />
            </div>
            
            <h3 className="text-lg font-medium text-[hsl(20,14.3%,4.1%)] mb-2">
              {recipe.title}
            </h3>
            
            {recipe.summary && (
              <p className="text-sm text-[hsl(25,5.3%,44.7%)] mb-3 line-clamp-2">
                {recipe.summary.replace(/<[^>]*>/g, '')}
              </p>
            )}
            
            {/* Used Ingredients */}
            <div className="flex flex-wrap gap-1 mb-3">
              {recipe.usedIngredients?.slice(0, 4).map((ingredient: any, index: number) => (
                <Badge 
                  key={index}
                  className="bg-[hsl(122,39%,49%)]/10 text-[hsl(122,39%,49%)] text-xs"
                >
                  {ingredient.name}
                </Badge>
              ))}
              
              {recipe.missedIngredients?.slice(0, 2).map((ingredient: any, index: number) => (
                <Badge 
                  key={`missed-${index}`}
                  className="bg-red-100 text-red-600 text-xs"
                >
                  {ingredient.name}
                </Badge>
              ))}
              
              {(recipe.usedIngredients?.length > 4 || recipe.missedIngredients?.length > 2) && (
                <Badge variant="outline" className="bg-gray-100 text-[hsl(25,5.3%,44.7%)] text-xs">
                  +{Math.max(0, (recipe.usedIngredients?.length || 0) + (recipe.missedIngredients?.length || 0) - 6)} more
                </Badge>
              )}
            </div>
          </div>
          
          {/* Right Side - Image & Nutrition */}
          <div className="flex flex-col gap-2 flex-shrink-0">
            {/* Recipe Image */}
            {recipe.image ? (
              <img 
                src={recipe.image} 
                alt={recipe.title}
                className="w-24 h-16 object-cover rounded-lg border border-gray-200"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.style.display = 'none';
                  target.nextElementSibling?.classList.remove('hidden');
                }}
              />
            ) : null}
            <div className="w-24 h-16 bg-gray-100 rounded-lg border border-gray-200 flex items-center justify-center text-xs text-gray-500 text-center hidden">
              {recipe.title.slice(0, 20)}...
            </div>
            
            {/* Nutrition Info - Right Side */}
            {nutritionSummary.hasData && (
              <div className="w-24 p-2 bg-gray-50 rounded-lg border border-gray-200">
                <div className="text-xs text-center space-y-1">
                  <div className="text-blue-600 font-bold">{nutritionSummary.macronutrients.calories}</div>
                  <div className="text-green-600 font-medium">{nutritionSummary.macronutrients.protein}</div>
                  <div className="text-orange-600 font-medium">{nutritionSummary.macronutrients.carbs}</div>
                  <div className="text-purple-600 font-medium">{nutritionSummary.macronutrients.fat}</div>
                  {nutritionSummary.estimated && <div className="text-gray-500">*est</div>}
                </div>
              </div>
            )}
          </div>
        </div>
        
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button 
              variant="ghost" 
              size="sm"
              className="text-[hsl(25,5.3%,44.7%)] hover:text-[hsl(134,61%,41%)] transition-colors"
              onClick={(e) => e.stopPropagation()}
            >
              <Bookmark className="w-4 h-4 mr-1" />
              Save
            </Button>
            <Button 
              variant="ghost" 
              size="sm"
              className="text-[hsl(25,5.3%,44.7%)] hover:text-[hsl(134,61%,41%)] transition-colors"
              onClick={handleShare}
            >
              <Share2 className="w-4 h-4 mr-1" />
              Share
            </Button>
          </div>
          
          <div className="flex items-center space-x-2">
            <span className="text-sm text-[hsl(25,5.3%,44.7%)]">Scale:</span>
            <Select value={scale.toString()} onValueChange={(value) => setScale(parseFloat(value))}>
              <SelectTrigger 
                className="w-20 px-2 py-1 border-gray-300 text-sm"
                onClick={(e) => e.stopPropagation()}
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SCALING_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value.toString()}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
