import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Search, Plus, X, ChevronDown, ChevronRight, Shuffle, Settings, Check, ChefHat } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { INGREDIENT_CATEGORIES, PROTEIN_SUBSECTIONS, GRAINS_SUBSECTIONS, DAIRY_SUBSECTIONS, PANTRY_SUBSECTIONS } from "@/lib/constants";
import { StaplesModal } from "@/components/staples-modal";
import { IngredientSubstitutions } from "@/components/ingredient-substitutions";

interface Ingredient {
  id: string;
  name: string;
  category: string;
}

interface IngredientSelectionProps {
  selectedIngredients: string[];
  priorityIngredients: string[];
  onIngredientsChange: (ingredients: string[]) => void;
  onPriorityIngredientsChange: (ingredients: string[]) => void;
  onSearchRecipes: () => void;
  onRandomRecipe: () => void;
}

export function IngredientSelection({ 
  selectedIngredients, 
  priorityIngredients,
  onIngredientsChange, 
  onPriorityIngredientsChange,
  onSearchRecipes,
  onRandomRecipe 
}: IngredientSelectionProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedCategories, setExpandedCategories] = useState<string[]>(['proteins', 'dairy', 'pantry']); // Pre-expand frequently used categories
  const [expandedProteinSections, setExpandedProteinSections] = useState<string[]>(['plantBased', 'chicken']); // Pre-expand plant-based proteins
  const [expandedGrainsSections, setExpandedGrainsSections] = useState<string[]>(['pasta', 'rice']);
  const [expandedDairySections, setExpandedDairySections] = useState<string[]>(['dairy', 'nonDairyMilk']);
  const [expandedPantrySections, setExpandedPantrySections] = useState<string[]>(['oils', 'spices']);
  const [showStaplesModal, setShowStaplesModal] = useState(false);
  const queryClient = useQueryClient();

  // Get all ingredients
  const { data: allIngredients = [] } = useQuery<Ingredient[]>({
    queryKey: ["/api/ingredients"],
  });

  // Get user staples
  const { data: staples = [] } = useQuery<any[]>({
    queryKey: ["/api/staples"],
  });

  // Search ingredients
  const { data: searchResults = [] } = useQuery<Ingredient[]>({
    queryKey: ["/api/ingredients/search", { q: searchQuery }],
    enabled: searchQuery.length > 2,
  });

  // Add staple mutation
  const addStapleMutation = useMutation({
    mutationFn: (ingredientId: string) => 
      apiRequest("POST", "/api/staples", { ingredientId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/staples"] });
    },
  });

  // Remove staple mutation  
  const removeStapleMutation = useMutation({
    mutationFn: (ingredientId: string) => 
      apiRequest("DELETE", `/api/staples/${ingredientId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/staples"] });
    },
  });

  // Note: Staples are no longer auto-included in selected ingredients
  // They are kept separate to be treated as low-priority background ingredients

  const toggleCategory = (categoryId: string) => {
    setExpandedCategories(prev => 
      prev.includes(categoryId) 
        ? prev.filter(id => id !== categoryId)
        : [...prev, categoryId]
    );
  };

  // Functions for adding all ingredients from categories removed - simplified interface without "+All" buttons

  // Add all ingredients from a dairy subsection to selection
  const addAllFromDairySection = (sectionId: string, availableItems: string[]) => {
    const newIngredients = [...selectedIngredients];
    
    availableItems.forEach(itemName => {
      if (!newIngredients.includes(itemName)) {
        newIngredients.push(itemName);
      }
    });
    
    onIngredientsChange(newIngredients);
  };

  const toggleProteinSection = (sectionId: string) => {
    setExpandedProteinSections(prev => 
      prev.includes(sectionId) 
        ? prev.filter(id => id !== sectionId)
        : [...prev, sectionId]
    );
  };

  const toggleGrainsSection = (sectionId: string) => {
    setExpandedGrainsSections(prev => 
      prev.includes(sectionId) 
        ? prev.filter(id => id !== sectionId)
        : [...prev, sectionId]
    );
  };

  const toggleDairySection = (sectionId: string) => {
    setExpandedDairySections(prev => 
      prev.includes(sectionId) 
        ? prev.filter(id => id !== sectionId)
        : [...prev, sectionId]
    );
  };

  const togglePantrySection = (sectionId: string) => {
    setExpandedPantrySections(prev => 
      prev.includes(sectionId) 
        ? prev.filter(id => id !== sectionId)
        : [...prev, sectionId]
    );
  };

  // Expand/Collapse All functionality
  const expandAllSections = () => {
    setExpandedCategories(['proteins', 'vegetables', 'grains', 'dairy', 'pantry', 'fruits', 'nuts', 'herbs']);
    setExpandedProteinSections(Object.keys(PROTEIN_SUBSECTIONS));
    setExpandedGrainsSections(Object.keys(GRAINS_SUBSECTIONS));
    setExpandedDairySections(Object.keys(DAIRY_SUBSECTIONS));
    setExpandedPantrySections(Object.keys(PANTRY_SUBSECTIONS));
  };

  const collapseAllSections = () => {
    setExpandedCategories([]);
    setExpandedProteinSections([]);
    setExpandedGrainsSections([]);
    setExpandedDairySections([]);
    setExpandedPantrySections([]);
  };

  const addIngredient = (ingredientName: string) => {
    if (!selectedIngredients.includes(ingredientName)) {
      onIngredientsChange([...selectedIngredients, ingredientName]);
    }
    setSearchQuery("");
  };

  const removeIngredient = (ingredientName: string) => {
    onIngredientsChange(selectedIngredients.filter(name => name !== ingredientName));
    // Also remove from priority if it was marked as priority
    if (priorityIngredients?.includes(ingredientName)) {
      onPriorityIngredientsChange(priorityIngredients.filter(ing => ing !== ingredientName));
    }
  };

  const togglePriorityIngredient = (ingredientName: string) => {
    // Can only mark selected ingredients as priority
    if (!selectedIngredients.includes(ingredientName)) return;
    
    if (priorityIngredients?.includes(ingredientName)) {
      onPriorityIngredientsChange(priorityIngredients.filter(ing => ing !== ingredientName));
    } else {
      onPriorityIngredientsChange([...(priorityIngredients || []), ingredientName]);
    }
  };

  const isStaple = (ingredientName: string) => {
    return staples.some(s => s.ingredient?.name === ingredientName);
  };

  const getCategoryCount = (categoryId: string) => {
    return allIngredients.filter(ing => ing.category === categoryId).length;
  };

  const displayIngredients = searchQuery.length > 2 ? searchResults : allIngredients;

  return (
    <>
      <Card className="shadow-[0_2px_4px_rgba(0,0,0,0.1),0_8px_16px_rgba(0,0,0,0.1)]">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-medium text-[hsl(25,5.3%,44.7%)]">My Ingredients</h2>
            <Button 
              variant="ghost" 
              className="text-[hsl(134,61%,41%)] hover:text-[hsl(134,61%,31%)] text-sm font-medium"
              onClick={() => setShowStaplesModal(true)}
            >
              <Settings className="w-4 h-4 mr-1" />
              Manage Staples
            </Button>
          </div>

          {/* Search Input */}
          <div className="relative mb-4">
            <Search className="absolute left-3 top-3 w-4 h-4 text-[hsl(25,5.3%,44.7%)]" />
            <Input
              placeholder="Search ingredients..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 py-3 border-[hsl(20,5.9%,90%)] focus:ring-2 focus:ring-[hsl(134,61%,41%)] focus:border-transparent"
            />
          </div>

          {/* Search Results */}
          {searchQuery.length > 2 && (
            <div className="mb-4">
              <h3 className="text-sm font-medium text-[hsl(25,5.3%,44.7%)] mb-2">Search Results</h3>
              <div className="space-y-1 max-h-32 overflow-y-auto">
                {searchResults.map((ingredient) => {
                  const isSelected = selectedIngredients.includes(ingredient.name);
                  return (
                    <Button
                      key={ingredient.id}
                      variant="ghost"
                      size="sm"
                      className={`w-full justify-start text-left ${
                        isSelected 
                          ? "bg-[hsl(134,61%,41%)]/10 text-[hsl(134,61%,41%)] hover:bg-[hsl(134,61%,41%)]/20" 
                          : "hover:bg-gray-100"
                      }`}
                      onClick={() => 
                        isSelected 
                          ? removeIngredient(ingredient.name)
                          : addIngredient(ingredient.name)
                      }
                    >
                      {isSelected ? (
                        <Check className="w-3 h-3 mr-2 text-[hsl(134,61%,41%)]" />
                      ) : (
                        <Plus className="w-3 h-3 mr-2" />
                      )}
                      {ingredient.name}
                    </Button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Selected Ingredients */}
          <div className="mb-4">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-[hsl(25,5.3%,44.7%)]">Selected Ingredients</h3>
              <div className="text-xs text-[hsl(25,5.3%,44.7%)]">
                Click ⭐ to mark as important
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {selectedIngredients.map((ingredient) => {
                const isPriority = priorityIngredients?.includes(ingredient) || false;
                const isStapleIngredient = isStaple(ingredient);
                
                return (
                  <div key={ingredient} className="flex items-center gap-1">
                    <Badge
                      variant={isStapleIngredient ? "default" : "secondary"}
                      className={
                        isPriority
                          ? "bg-[hsl(0,72%,51%)]/10 text-[hsl(0,72%,51%)] hover:bg-[hsl(0,72%,51%)]/20 border border-[hsl(0,72%,51%)]/30"
                          : isStapleIngredient
                          ? "bg-[hsl(122,39%,49%)]/10 text-[hsl(122,39%,49%)] hover:bg-[hsl(122,39%,49%)]/20"
                          : "bg-[hsl(134,61%,41%)]/10 text-[hsl(134,61%,41%)] hover:bg-[hsl(134,61%,41%)]/20"
                      }
                    >
                      {isStapleIngredient && <span className="mr-1">📌</span>}
                      {isPriority && <span className="mr-1">⭐</span>}
                      {ingredient}
                      {!isStapleIngredient && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="ml-1 h-auto p-0 hover:bg-transparent"
                          onClick={() => removeIngredient(ingredient)}
                        >
                          <X className="w-3 h-3" />
                        </Button>
                      )}
                    </Badge>
                    {!isStapleIngredient && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className={`h-6 w-6 p-0 rounded-full ${
                          isPriority 
                            ? "text-[hsl(0,72%,51%)] hover:bg-[hsl(0,72%,51%)]/10" 
                            : "text-gray-400 hover:text-[hsl(0,72%,51%)] hover:bg-[hsl(0,72%,51%)]/10"
                        }`}
                        onClick={() => togglePriorityIngredient(ingredient)}
                        title={isPriority ? "Remove from important" : "Mark as important"}
                      >
                        ⭐
                      </Button>
                    )}
                  </div>
                );
              })}
            </div>
            {priorityIngredients && priorityIngredients.length > 0 && (
              <div className="mt-2 text-xs text-[hsl(0,72%,51%)]">
                Important ingredients: {priorityIngredients.join(", ")}
              </div>
            )}
          </div>

          {/* Ingredient Categories */}
          {searchQuery.length <= 2 && (
            <div className="mb-4">
              <div className="flex justify-between items-center mb-2">
                <h3 className="text-sm font-medium text-[hsl(25,5.3%,44.7%)]">Quick Add</h3>
                <div className="flex gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-6 px-2 text-xs text-[hsl(25,5.3%,44.7%)] hover:text-[hsl(134,61%,41%)]"
                    onClick={expandAllSections}
                  >
                    Expand All
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-6 px-2 text-xs text-[hsl(25,5.3%,44.7%)] hover:text-[hsl(134,61%,41%)]"
                    onClick={collapseAllSections}
                  >
                    Collapse All
                  </Button>
                </div>
              </div>
              <div className="space-y-2">
                {INGREDIENT_CATEGORIES.map((category) => {
                  const isExpanded = expandedCategories.includes(category.id);
                  const categoryIngredients = allIngredients.filter(
                    ing => ing.category === category.id
                  );
                  
                  return (
                    <Collapsible key={category.id} open={isExpanded}>
                      <CollapsibleTrigger
                        className="flex items-center text-left text-sm text-[hsl(20,14.3%,4.1%)] hover:text-[hsl(134,61%,41%)] transition-colors py-1 w-full"
                        onClick={() => toggleCategory(category.id)}
                      >
                        {isExpanded ? (
                          <ChevronDown className="w-4 h-4 mr-1" />
                        ) : (
                          <ChevronRight className="w-4 h-4 mr-1" />
                        )}
                        {category.name} ({getCategoryCount(category.id)})
                      </CollapsibleTrigger>
                      <CollapsibleContent className="space-y-1 mt-1 ml-5">
                        {category.id === "proteins" ? (
                          // Render protein subsections
                          <div className="space-y-2">
                            {Object.entries(PROTEIN_SUBSECTIONS).map(([sectionId, section]) => {
                              const isSectionExpanded = expandedProteinSections.includes(sectionId);
                              const availableItems = section.items.filter(item => 
                                categoryIngredients.some(ing => ing.name === item)
                              );
                              
                              if (availableItems.length === 0) return null;
                              
                              return (
                                <Collapsible key={sectionId} open={isSectionExpanded}>
                                  <CollapsibleTrigger
                                    className="flex items-center text-left text-sm text-[hsl(20,14.3%,4.1%)] hover:text-[hsl(134,61%,41%)] transition-colors py-1 pl-2 w-full"
                                    onClick={() => toggleProteinSection(sectionId)}
                                  >
                                    {isSectionExpanded ? (
                                      <ChevronDown className="w-3 h-3 mr-1" />
                                    ) : (
                                      <ChevronRight className="w-3 h-3 mr-1" />
                                    )}
                                    <span className="mr-1">{section.icon}</span>
                                    {section.name} ({availableItems.length})
                                  </CollapsibleTrigger>
                                  <CollapsibleContent className="space-y-1 mt-1 ml-6">
                                    {availableItems.map((itemName) => {
                                      const ingredient = categoryIngredients.find(ing => ing.name === itemName);
                                      if (!ingredient) return null;
                                      
                                      const isSelected = selectedIngredients.includes(ingredient.name);
                                      return (
                                        <Button
                                          key={ingredient.id}
                                          variant="ghost"
                                          size="sm"
                                          className={`w-full justify-start text-left ${
                                            isSelected 
                                              ? "bg-[hsl(134,61%,41%)]/10 text-[hsl(134,61%,41%)] hover:bg-[hsl(134,61%,41%)]/20" 
                                              : "hover:bg-gray-100"
                                          }`}
                                          onClick={() => 
                                            isSelected 
                                              ? removeIngredient(ingredient.name)
                                              : addIngredient(ingredient.name)
                                          }
                                        >
                                          {isSelected ? (
                                            <Check className="w-3 h-3 mr-2 text-[hsl(134,61%,41%)]" />
                                          ) : (
                                            <Plus className="w-3 h-3 mr-2" />
                                          )}
                                          {ingredient.name}
                                        </Button>
                                      );
                                    })}
                                  </CollapsibleContent>
                                </Collapsible>
                              );
                            })}
                          </div>
                        ) : category.id === "grains" ? (
                          // Render grains subsections
                          <div className="space-y-2">
                            {Object.entries(GRAINS_SUBSECTIONS).map(([sectionId, section]) => {
                              const isSectionExpanded = expandedGrainsSections.includes(sectionId);
                              const availableItems = section.items.filter(item => 
                                categoryIngredients.some(ing => ing.name === item)
                              );
                              
                              if (availableItems.length === 0) return null;
                              
                              return (
                                <Collapsible key={sectionId} open={isSectionExpanded}>
                                  <CollapsibleTrigger
                                    className="flex items-center text-left text-sm text-[hsl(20,14.3%,4.1%)] hover:text-[hsl(134,61%,41%)] transition-colors py-1 pl-2 w-full"
                                    onClick={() => toggleGrainsSection(sectionId)}
                                  >
                                    {isSectionExpanded ? (
                                      <ChevronDown className="w-3 h-3 mr-1" />
                                    ) : (
                                      <ChevronRight className="w-3 h-3 mr-1" />
                                    )}
                                    <span className="mr-1">{section.icon}</span>
                                    {section.name} ({availableItems.length})
                                  </CollapsibleTrigger>
                                  <CollapsibleContent className="space-y-1 mt-1 ml-6">
                                    {availableItems.map((itemName) => {
                                      const ingredient = categoryIngredients.find(ing => ing.name === itemName);
                                      if (!ingredient) return null;
                                      
                                      const isSelected = selectedIngredients.includes(ingredient.name);
                                      return (
                                        <Button
                                          key={ingredient.id}
                                          variant="ghost"
                                          size="sm"
                                          className={`w-full justify-start text-left ${
                                            isSelected 
                                              ? "bg-[hsl(134,61%,41%)]/10 text-[hsl(134,61%,41%)] hover:bg-[hsl(134,61%,41%)]/20" 
                                              : "hover:bg-gray-100"
                                          }`}
                                          onClick={() => 
                                            isSelected 
                                              ? removeIngredient(ingredient.name)
                                              : addIngredient(ingredient.name)
                                          }
                                        >
                                          {isSelected ? (
                                            <Check className="w-3 h-3 mr-2 text-[hsl(134,61%,41%)]" />
                                          ) : (
                                            <Plus className="w-3 h-3 mr-2" />
                                          )}
                                          {ingredient.name}
                                        </Button>
                                      );
                                    })}
                                  </CollapsibleContent>
                                </Collapsible>
                              );
                            })}
                          </div>
                        ) : category.id === "dairy" ? (
                          // Render dairy subsections
                          <div className="space-y-2">
                            {Object.entries(DAIRY_SUBSECTIONS).map(([sectionId, section]) => {
                              const isSectionExpanded = expandedDairySections.includes(sectionId);
                              const availableItems = section.items.filter(item => 
                                categoryIngredients.some(ing => ing.name === item)
                              );
                              
                              if (availableItems.length === 0) return null;
                              
                              return (
                                <Collapsible key={sectionId} open={isSectionExpanded}>
                                  <CollapsibleTrigger
                                    className="flex items-center w-full text-left text-sm text-[hsl(20,14.3%,4.1%)] hover:text-[hsl(134,61%,41%)] transition-colors py-1 pl-2"
                                    onClick={() => toggleDairySection(sectionId)}
                                  >
                                    {isSectionExpanded ? (
                                      <ChevronDown className="w-3 h-3 mr-1" />
                                    ) : (
                                      <ChevronRight className="w-3 h-3 mr-1" />
                                    )}
                                    <span className="mr-1">{section.icon}</span>
                                    {section.name} ({availableItems.length})
                                  </CollapsibleTrigger>
                                  <CollapsibleContent className="space-y-1 mt-1 ml-6">
                                    {availableItems.map((itemName) => {
                                      const ingredient = categoryIngredients.find(ing => ing.name === itemName);
                                      if (!ingredient) return null;
                                      
                                      const isSelected = selectedIngredients.includes(ingredient.name);
                                      return (
                                        <Button
                                          key={ingredient.id}
                                          variant="ghost"
                                          size="sm"
                                          className={`w-full justify-start text-left ${
                                            isSelected 
                                              ? "bg-[hsl(134,61%,41%)]/10 text-[hsl(134,61%,41%)] hover:bg-[hsl(134,61%,41%)]/20" 
                                              : "hover:bg-gray-100"
                                          }`}
                                          onClick={() => 
                                            isSelected 
                                              ? removeIngredient(ingredient.name)
                                              : addIngredient(ingredient.name)
                                          }
                                        >
                                          {isSelected ? (
                                            <Check className="w-3 h-3 mr-2 text-[hsl(134,61%,41%)]" />
                                          ) : (
                                            <Plus className="w-3 h-3 mr-2" />
                                          )}
                                          {ingredient.name}
                                        </Button>
                                      );
                                    })}
                                  </CollapsibleContent>
                                </Collapsible>
                              );
                            })}
                          </div>
                        ) : category.id === "pantry" ? (
                          // Render pantry subsections
                          <div className="space-y-2">
                            {Object.entries(PANTRY_SUBSECTIONS).map(([sectionId, section]) => {
                              const isSectionExpanded = expandedPantrySections.includes(sectionId);
                              const availableItems = section.items.filter(item => 
                                categoryIngredients.some(ing => ing.name === item)
                              );
                              
                              if (availableItems.length === 0) return null;
                              
                              return (
                                <Collapsible key={sectionId} open={isSectionExpanded}>
                                  <CollapsibleTrigger
                                    className="flex items-center w-full text-left text-sm text-[hsl(20,14.3%,4.1%)] hover:text-[hsl(134,61%,41%)] transition-colors py-1 pl-2"
                                    onClick={() => togglePantrySection(sectionId)}
                                  >
                                    {isSectionExpanded ? (
                                      <ChevronDown className="w-3 h-3 mr-1" />
                                    ) : (
                                      <ChevronRight className="w-3 h-3 mr-1" />
                                    )}
                                    <span className="mr-1">{section.icon}</span>
                                    {section.name} ({availableItems.length})
                                  </CollapsibleTrigger>
                                  <CollapsibleContent className="space-y-1 mt-1 ml-6">
                                    {availableItems.map((itemName) => {
                                      const ingredient = categoryIngredients.find(ing => ing.name === itemName);
                                      if (!ingredient) return null;
                                      
                                      const isSelected = selectedIngredients.includes(ingredient.name);
                                      return (
                                        <Button
                                          key={ingredient.id}
                                          variant="ghost"
                                          size="sm"
                                          className={`w-full justify-start text-left ${
                                            isSelected 
                                              ? "bg-[hsl(134,61%,41%)]/10 text-[hsl(134,61%,41%)] hover:bg-[hsl(134,61%,41%)]/20" 
                                              : "hover:bg-gray-100"
                                          }`}
                                          onClick={() => 
                                            isSelected 
                                              ? removeIngredient(ingredient.name)
                                              : addIngredient(ingredient.name)
                                          }
                                        >
                                          {isSelected ? (
                                            <Check className="w-3 h-3 mr-2 text-[hsl(134,61%,41%)]" />
                                          ) : (
                                            <Plus className="w-3 h-3 mr-2" />
                                          )}
                                          {ingredient.name}
                                        </Button>
                                      );
                                    })}
                                  </CollapsibleContent>
                                </Collapsible>
                              );
                            })}
                          </div>
                        ) : (
                          // Render regular ingredients for other categories
                          categoryIngredients.map((ingredient) => {
                            const isSelected = selectedIngredients.includes(ingredient.name);
                            return (
                              <Button
                                key={ingredient.id}
                                variant="ghost"
                                size="sm"
                                className={`w-full justify-start text-left ${
                                  isSelected 
                                    ? "bg-[hsl(134,61%,41%)]/10 text-[hsl(134,61%,41%)] hover:bg-[hsl(134,61%,41%)]/20" 
                                    : "hover:bg-gray-100"
                                }`}
                                onClick={() => 
                                  isSelected 
                                    ? removeIngredient(ingredient.name)
                                    : addIngredient(ingredient.name)
                                }
                              >
                                {isSelected ? (
                                  <Check className="w-3 h-3 mr-2 text-[hsl(134,61%,41%)]" />
                                ) : (
                                  <Plus className="w-3 h-3 mr-2" />
                                )}
                                {ingredient.name}
                              </Button>
                            );
                          })
                        )}
                      </CollapsibleContent>
                    </Collapsible>
                  );
                })}
              </div>
            </div>
          )}

          {/* Search Recipes Button at bottom for better accessibility */}
          <div className="mt-6">
            <Button 
              className="w-full bg-[hsl(134,61%,41%)] text-white py-3 font-medium hover:bg-[hsl(134,61%,31%)] transition-colors"
              onClick={onSearchRecipes}
            >
              Search Recipes
            </Button>
          </div>

        </CardContent>
      </Card>

      <StaplesModal 
        open={showStaplesModal}
        onOpenChange={setShowStaplesModal}
      />
    </>
  );
}
