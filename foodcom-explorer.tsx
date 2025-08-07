import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { 
  Database, 
  Search, 
  Star, 
  Clock, 
  Users, 
  TrendingUp, 
  ChefHat,
  Filter,
  BookOpen,
  Heart
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface FoodComRecipe {
  id: string;
  name: string;
  description?: string;
  ingredients: string[];
  steps: string[];
  tags?: string[];
  nutrition?: {
    calories?: number;
    protein?: number;
    fat?: number;
    carbohydrates?: number;
  };
  minutes?: number;
  avgRating?: number;
  reviewCount?: number;
  nIngredients?: number;
}

export function FoodComExplorerPage() {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIngredients, setSelectedIngredients] = useState<string[]>([]);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [maxCookTime, setMaxCookTime] = useState('');
  const [minRating, setMinRating] = useState('');
  const [sortBy, setSortBy] = useState('rating');
  const [currentIngredient, setCurrentIngredient] = useState('');
  const [currentTag, setCurrentTag] = useState('');

  // Search recipes
  const searchMutation = useMutation({
    mutationFn: async (searchParams: any) => {
      const response = await apiRequest("/api/foodcom/search", "POST", searchParams);
      return response.json();
    },
  });

  // Get popular recipes
  const { data: popularRecipes, isLoading: popularLoading } = useQuery({
    queryKey: ["/api/foodcom/popular"],
    queryFn: async () => {
      const response = await fetch("/api/foodcom/popular?limit=20");
      return response.json();
    },
  });

  // Get dataset statistics
  const { data: stats } = useQuery({
    queryKey: ["/api/foodcom/stats"],
  });

  const handleSearch = () => {
    const searchParams = {
      query: searchQuery || undefined,
      ingredients: selectedIngredients.length > 0 ? selectedIngredients : undefined,
      tags: selectedTags.length > 0 ? selectedTags : undefined,
      maxCookTime: maxCookTime ? parseInt(maxCookTime) : undefined,
      minRating: minRating ? parseFloat(minRating) : undefined,
      sortBy,
      limit: 20,
    };

    searchMutation.mutate(searchParams);
  };

  const addIngredient = () => {
    if (currentIngredient.trim() && !selectedIngredients.includes(currentIngredient.trim())) {
      setSelectedIngredients([...selectedIngredients, currentIngredient.trim()]);
      setCurrentIngredient('');
    }
  };

  const addTag = () => {
    if (currentTag.trim() && !selectedTags.includes(currentTag.trim())) {
      setSelectedTags([...selectedTags, currentTag.trim()]);
      setCurrentTag('');
    }
  };

  const removeIngredient = (ingredient: string) => {
    setSelectedIngredients(selectedIngredients.filter(i => i !== ingredient));
  };

  const removeTag = (tag: string) => {
    setSelectedTags(selectedTags.filter(t => t !== tag));
  };

  const formatRating = (rating?: number) => {
    if (!rating) return 'No rating';
    return `${rating.toFixed(1)} ⭐`;
  };

  const formatCookTime = (minutes?: number) => {
    if (!minutes) return 'No time specified';
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Food.com Recipe Explorer</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Explore 180K+ recipes from Food.com with ratings and reviews
          </p>
        </div>
        <div className="flex items-center space-x-2 text-sm text-gray-500">
          <Database className="h-4 w-4" />
          <span>180K+ Recipes</span>
        </div>
      </div>

      {/* Dataset Statistics */}
      {stats && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <TrendingUp className="h-5 w-5" />
              <span>Dataset Overview</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{(stats as any)?.database?.totalRecipes?.toLocaleString() || "0"}</div>
                <div className="text-sm text-gray-500">Total Recipes</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">{(stats as any)?.database?.totalInteractions?.toLocaleString() || "0"}</div>
                <div className="text-sm text-gray-500">Reviews</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-yellow-600">{(stats as any)?.database?.avgRating?.toFixed(1) || "0.0"}⭐</div>
                <div className="text-sm text-gray-500">Avg Rating</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">{(stats as any)?.topTags?.length || 0}</div>
                <div className="text-sm text-gray-500">Categories</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Search Interface */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Filter className="h-5 w-5" />
            <span>Search Food.com Recipes</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Text Search */}
          <div>
            <Label htmlFor="search">Recipe Name or Description</Label>
            <Input
              id="search"
              placeholder="Search for recipes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Ingredient Filter */}
          <div>
            <Label>Filter by Ingredients</Label>
            <div className="flex space-x-2 mb-2">
              <Input
                placeholder="Add ingredient..."
                value={currentIngredient}
                onChange={(e) => setCurrentIngredient(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && addIngredient()}
              />
              <Button onClick={addIngredient} variant="outline">Add</Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {selectedIngredients.map((ingredient) => (
                <Badge key={ingredient} variant="secondary" className="cursor-pointer" onClick={() => removeIngredient(ingredient)}>
                  {ingredient} ×
                </Badge>
              ))}
            </div>
          </div>

          {/* Tag Filter */}
          <div>
            <Label>Filter by Tags/Categories</Label>
            <div className="flex space-x-2 mb-2">
              <Input
                placeholder="Add tag (e.g., vegetarian, dessert)..."
                value={currentTag}
                onChange={(e) => setCurrentTag(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && addTag()}
              />
              <Button onClick={addTag} variant="outline">Add</Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {selectedTags.map((tag) => (
                <Badge key={tag} variant="outline" className="cursor-pointer" onClick={() => removeTag(tag)}>
                  {tag} ×
                </Badge>
              ))}
            </div>
          </div>

          {/* Filters */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="maxCookTime">Max Cook Time (minutes)</Label>
              <Input
                id="maxCookTime"
                type="number"
                placeholder="e.g., 60"
                value={maxCookTime}
                onChange={(e) => setMaxCookTime(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="minRating">Minimum Rating</Label>
              <Select value={minRating} onValueChange={setMinRating}>
                <SelectTrigger>
                  <SelectValue placeholder="Any rating" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="any">Any rating</SelectItem>
                  <SelectItem value="3">3+ stars</SelectItem>
                  <SelectItem value="3.5">3.5+ stars</SelectItem>
                  <SelectItem value="4">4+ stars</SelectItem>
                  <SelectItem value="4.5">4.5+ stars</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="sortBy">Sort By</Label>
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="rating">Rating</SelectItem>
                  <SelectItem value="popularity">Popularity</SelectItem>
                  <SelectItem value="cookTime">Cook Time</SelectItem>
                  <SelectItem value="name">Name</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <Button onClick={handleSearch} disabled={searchMutation.isPending} className="w-full">
            {searchMutation.isPending ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2" />
                Searching...
              </>
            ) : (
              <>
                <Search className="h-4 w-4 mr-2" />
                Search Recipes
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Search Results */}
      {searchMutation.data && (
        <Card>
          <CardHeader>
            <CardTitle>Search Results</CardTitle>
            <p className="text-sm text-gray-500">
              Found {searchMutation.data.recipes?.length || 0} recipes
            </p>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {searchMutation.data.recipes?.map((recipe: FoodComRecipe) => (
                <Card key={recipe.id} className="h-full">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg line-clamp-2">{recipe.name}</CardTitle>
                    <div className="flex items-center justify-between text-sm text-gray-500">
                      <span className="flex items-center space-x-1">
                        <Star className="h-4 w-4 text-yellow-500" />
                        <span>{formatRating(recipe.avgRating)}</span>
                      </span>
                      <span className="flex items-center space-x-1">
                        <Users className="h-4 w-4" />
                        <span>{recipe.reviewCount || 0}</span>
                      </span>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0">
                    {recipe.description && (
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-3 line-clamp-2">
                        {recipe.description}
                      </p>
                    )}
                    
                    <div className="space-y-2 mb-3">
                      <div className="flex items-center justify-between text-sm">
                        <span className="flex items-center space-x-1">
                          <Clock className="h-4 w-4" />
                          <span>{formatCookTime(recipe.minutes)}</span>
                        </span>
                        <span className="flex items-center space-x-1">
                          <ChefHat className="h-4 w-4" />
                          <span>{recipe.nIngredients || recipe.ingredients?.length || 0} ingredients</span>
                        </span>
                      </div>
                      
                      {recipe.nutrition?.calories && (
                        <div className="p-1.5 bg-gray-50 rounded">
                          <div className="flex gap-2 text-xs">
                            <span className="text-blue-600 font-medium">{recipe.nutrition.calories}cal</span>
                            {recipe.nutrition.protein && <span className="text-green-600">{recipe.nutrition.protein}g</span>}
                            {recipe.nutrition.carbohydrates && <span className="text-orange-600">{recipe.nutrition.carbohydrates}g</span>}
                            {recipe.nutrition.fat && <span className="text-purple-600">{recipe.nutrition.fat}g</span>}
                          </div>
                        </div>
                      )}
                    </div>

                    {recipe.tags && recipe.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mb-3">
                        {recipe.tags.slice(0, 3).map((tag) => (
                          <Badge key={tag} variant="outline" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                        {recipe.tags.length > 3 && (
                          <Badge variant="outline" className="text-xs">
                            +{recipe.tags.length - 3} more
                          </Badge>
                        )}
                      </div>
                    )}

                    <Button variant="outline" size="sm" className="w-full">
                      <BookOpen className="h-4 w-4 mr-2" />
                      View Recipe
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Popular Recipes */}
      {!searchMutation.data && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Heart className="h-5 w-5 text-red-500" />
              <span>Most Popular Recipes</span>
            </CardTitle>
            <p className="text-sm text-gray-500">
              Top-rated recipes with the most reviews
            </p>
          </CardHeader>
          <CardContent>
            {popularLoading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-2 border-blue-600 border-t-transparent mx-auto mb-2" />
                <p className="text-gray-500">Loading popular recipes...</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {popularRecipes?.recipes?.map((recipe: FoodComRecipe, index: number) => (
                  <Card key={recipe.id} className="h-full">
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <CardTitle className="text-lg line-clamp-2 flex-grow">{recipe.name}</CardTitle>
                        <Badge variant="secondary" className="ml-2 text-xs">
                          #{index + 1}
                        </Badge>
                      </div>
                      <div className="flex items-center justify-between text-sm text-gray-500">
                        <span className="flex items-center space-x-1">
                          <Star className="h-4 w-4 text-yellow-500" />
                          <span>{formatRating(recipe.avgRating)}</span>
                        </span>
                        <span className="flex items-center space-x-1">
                          <Users className="h-4 w-4" />
                          <span>{recipe.reviewCount || 0} reviews</span>
                        </span>
                      </div>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <div className="flex items-center justify-between text-sm mb-3">
                        <span className="flex items-center space-x-1">
                          <Clock className="h-4 w-4" />
                          <span>{formatCookTime(recipe.minutes)}</span>
                        </span>
                        <span className="flex items-center space-x-1">
                          <ChefHat className="h-4 w-4" />
                          <span>{recipe.nIngredients || recipe.ingredients?.length || 0} ingredients</span>
                        </span>
                      </div>

                      {recipe.tags && recipe.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1 mb-3">
                          {recipe.tags.slice(0, 2).map((tag) => (
                            <Badge key={tag} variant="outline" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      )}

                      <Button variant="outline" size="sm" className="w-full">
                        <BookOpen className="h-4 w-4 mr-2" />
                        View Recipe
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}