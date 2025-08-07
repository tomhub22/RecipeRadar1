import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { ChefHat, Clock, Users, Trash2, Edit, BookOpen } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface UserRecipe {
  id: string;
  title: string;
  description?: string;
  ingredients: Array<{
    name: string;
    amount: number;
    unit: string;
    original: string;
  }>;
  instructions: string;
  servings: number;
  prepTime?: number;
  cookTime?: number;
  totalTime?: number;
  difficulty?: string;
  cuisine?: string;
  mealType?: string;
  dietaryTags: string[];
  imageUrl?: string;
  sourceFile?: string;
  createdAt: string;
}

export function UserRecipes() {
  const [selectedRecipe, setSelectedRecipe] = useState<UserRecipe | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Query to fetch user's recipes
  const { data: recipes = [], isLoading } = useQuery<UserRecipe[]>({
    queryKey: ["/api/user-recipes"],
  });

  // Mutation to delete a recipe
  const deleteRecipeMutation = useMutation({
    mutationFn: async (recipeId: string) => {
      return await apiRequest(`/api/user-recipes/${recipeId}`, "DELETE");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/user-recipes"] });
      toast({
        title: "Recipe deleted",
        description: "Your recipe has been successfully deleted.",
      });
    },
    onError: (error) => {
      toast({
        title: "Delete failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleDeleteRecipe = async (recipeId: string) => {
    if (window.confirm("Are you sure you want to delete this recipe?")) {
      await deleteRecipeMutation.mutateAsync(recipeId);
    }
  };

  const formatTime = (minutes?: number) => {
    if (!minutes) return null;
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return remainingMinutes > 0 ? `${hours}h ${remainingMinutes}m` : `${hours}h`;
  };

  const getDifficultyColor = (difficulty?: string) => {
    switch (difficulty?.toLowerCase()) {
      case "easy":
        return "bg-green-100 text-green-800";
      case "medium":
        return "bg-yellow-100 text-yellow-800";
      case "hard":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (recipes.length === 0) {
    return (
      <Card>
        <CardContent className="py-12">
          <div className="text-center space-y-4">
            <BookOpen className="h-12 w-12 text-muted-foreground mx-auto" />
            <div>
              <h3 className="text-lg font-medium">No personal recipes yet</h3>
              <p className="text-muted-foreground">
                Upload a cookbook or create recipes manually to see them here.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Your Recipes</h2>
        <p className="text-muted-foreground">{recipes.length} recipes</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {recipes.map((recipe) => (
          <Card key={recipe.id} className="hover:shadow-md transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <CardTitle className="text-lg line-clamp-2">{recipe.title}</CardTitle>
                <div className="flex gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDeleteRecipe(recipe.id)}
                    disabled={deleteRecipeMutation.isPending}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              {recipe.description && (
                <p className="text-sm text-muted-foreground line-clamp-2">
                  {recipe.description}
                </p>
              )}
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Recipe metadata */}
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                {recipe.servings && (
                  <div className="flex items-center gap-1">
                    <Users className="h-3 w-3" />
                    {recipe.servings}
                  </div>
                )}
                {recipe.totalTime && (
                  <div className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {formatTime(recipe.totalTime)}
                  </div>
                )}
                {recipe.difficulty && (
                  <Badge
                    variant="secondary"
                    className={`text-xs ${getDifficultyColor(recipe.difficulty)}`}
                  >
                    {recipe.difficulty}
                  </Badge>
                )}
              </div>

              {/* Tags */}
              {(recipe.cuisine || recipe.mealType || recipe.dietaryTags.length > 0) && (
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
                  {recipe.dietaryTags.slice(0, 2).map((tag) => (
                    <Badge key={tag} variant="outline" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                  {recipe.dietaryTags.length > 2 && (
                    <Badge variant="outline" className="text-xs">
                      +{recipe.dietaryTags.length - 2} more
                    </Badge>
                  )}
                </div>
              )}

              {/* Source and date */}
              <div className="text-xs text-muted-foreground">
                {recipe.sourceFile && (
                  <p>From: {recipe.sourceFile}</p>
                )}
                <p>Added: {formatDate(recipe.createdAt)}</p>
              </div>

              {/* View recipe button */}
              <Dialog>
                <DialogTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => setSelectedRecipe(recipe)}
                  >
                    <ChefHat className="h-4 w-4 mr-2" />
                    View Recipe
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-3xl max-h-[90vh]">
                  <DialogHeader>
                    <DialogTitle className="text-xl">{selectedRecipe?.title}</DialogTitle>
                  </DialogHeader>
                  
                  {selectedRecipe && (
                    <ScrollArea className="max-h-[70vh]">
                      <div className="space-y-6 pr-4">
                        {/* Recipe info */}
                        <div className="flex items-center gap-6 text-sm">
                          {selectedRecipe.servings && (
                            <div className="flex items-center gap-1">
                              <Users className="h-4 w-4" />
                              <span>{selectedRecipe.servings} servings</span>
                            </div>
                          )}
                          {selectedRecipe.prepTime && (
                            <div className="flex items-center gap-1">
                              <Clock className="h-4 w-4" />
                              <span>Prep: {formatTime(selectedRecipe.prepTime)}</span>
                            </div>
                          )}
                          {selectedRecipe.cookTime && (
                            <div className="flex items-center gap-1">
                              <Clock className="h-4 w-4" />
                              <span>Cook: {formatTime(selectedRecipe.cookTime)}</span>
                            </div>
                          )}
                        </div>

                        {selectedRecipe.description && (
                          <div>
                            <h3 className="font-semibold mb-2">Description</h3>
                            <p className="text-muted-foreground">{selectedRecipe.description}</p>
                          </div>
                        )}

                        {/* Ingredients */}
                        <div>
                          <h3 className="font-semibold mb-3">Ingredients</h3>
                          <ul className="space-y-2">
                            {selectedRecipe.ingredients.map((ingredient, index) => (
                              <li key={index} className="flex">
                                <span className="text-muted-foreground mr-2">•</span>
                                <span>{ingredient.original}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <Separator />

                        {/* Instructions */}
                        <div>
                          <h3 className="font-semibold mb-3">Instructions</h3>
                          <div className="whitespace-pre-wrap text-sm leading-relaxed">
                            {selectedRecipe.instructions}
                          </div>
                        </div>

                        {/* Tags */}
                        {(selectedRecipe.cuisine || selectedRecipe.mealType || selectedRecipe.dietaryTags.length > 0) && (
                          <>
                            <Separator />
                            <div>
                              <h3 className="font-semibold mb-3">Tags</h3>
                              <div className="flex flex-wrap gap-2">
                                {selectedRecipe.cuisine && (
                                  <Badge variant="secondary">{selectedRecipe.cuisine}</Badge>
                                )}
                                {selectedRecipe.mealType && (
                                  <Badge variant="secondary">{selectedRecipe.mealType}</Badge>
                                )}
                                {selectedRecipe.dietaryTags.map((tag) => (
                                  <Badge key={tag} variant="outline">{tag}</Badge>
                                ))}
                              </div>
                            </div>
                          </>
                        )}
                      </div>
                    </ScrollArea>
                  )}
                </DialogContent>
              </Dialog>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}