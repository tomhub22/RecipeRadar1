import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { ChevronDown, X } from "lucide-react";
import { useCallback } from "react";
import { MEAL_TYPES, CUISINES, COOKING_METHODS, DIETARY_FILTERS } from "@/lib/constants";

interface FiltersBarProps {
  mealType: string;
  cuisine: string[];
  cookingMethod: string[];
  diet: string;
  onMealTypeChange: (value: string) => void;
  onCuisineChange: (value: string[]) => void;
  onCookingMethodChange: (value: string[]) => void;
  onDietChange: (value: string) => void;
}

export function FiltersBar({
  mealType,
  cuisine,
  cookingMethod,
  diet,
  onMealTypeChange,
  onCuisineChange,
  onCookingMethodChange,
  onDietChange,
}: FiltersBarProps) {
  const handleMealTypeChange = useCallback((value: string) => {
    onMealTypeChange(value === "all" ? "" : value);
  }, [onMealTypeChange]);

  const handleCuisineToggle = useCallback((cuisineValue: string) => {
    if (cuisine.includes(cuisineValue)) {
      onCuisineChange(cuisine.filter(c => c !== cuisineValue));
    } else {
      onCuisineChange([...cuisine, cuisineValue]);
    }
  }, [cuisine, onCuisineChange]);

  const handleCookingMethodToggle = useCallback((methodValue: string) => {
    if (cookingMethod.includes(methodValue)) {
      onCookingMethodChange(cookingMethod.filter(m => m !== methodValue));
    } else {
      onCookingMethodChange([...cookingMethod, methodValue]);
    }
  }, [cookingMethod, onCookingMethodChange]);

  const handleDietChange = useCallback((value: string) => {
    onDietChange(value === "all" ? "" : value);
  }, [onDietChange]);

  const removeCuisine = useCallback((cuisineValue: string) => {
    onCuisineChange(cuisine.filter(c => c !== cuisineValue));
  }, [cuisine, onCuisineChange]);

  const removeCookingMethod = useCallback((methodValue: string) => {
    onCookingMethodChange(cookingMethod.filter(m => m !== methodValue));
  }, [cookingMethod, onCookingMethodChange]);

  const getCuisineLabel = useCallback((value: string) => {
    return CUISINES.find(c => c.value === value)?.label || value;
  }, []);

  const getCookingMethodLabel = useCallback((value: string) => {
    return COOKING_METHODS.find(m => m.value === value)?.label || value;
  }, []);

  return (
    <Card className="shadow-[0_2px_4px_rgba(0,0,0,0.1),0_8px_16px_rgba(0,0,0,0.1)] mb-6">
      <CardContent className="p-4">
        <div className="flex flex-wrap gap-3">
          <Select value={mealType || "all"} onValueChange={handleMealTypeChange}>
            <SelectTrigger className="w-[140px] px-3 py-2 border-gray-300 text-sm focus:ring-2 focus:ring-[hsl(134,61%,41%)] focus:border-transparent">
              <SelectValue placeholder="All Meals" />
            </SelectTrigger>
            <SelectContent>
              {MEAL_TYPES.map((type) => (
                <SelectItem key={type.value} value={type.value}>
                  {type.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Multi-select Cuisine */}
          <Popover>
            <PopoverTrigger asChild>
              <Button 
                variant="outline" 
                className="w-[140px] justify-between px-3 py-2 border-gray-300 text-sm focus:ring-2 focus:ring-[hsl(134,61%,41%)] focus:border-transparent h-10"
              >
                <span className="truncate">
                  {cuisine.length === 0 ? "Any Cuisine" : 
                   cuisine.length === 1 ? getCuisineLabel(cuisine[0]) : 
                   `${cuisine.length} cuisines`}
                </span>
                <ChevronDown className="h-4 w-4 opacity-50" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-64 p-0" align="start">
              <div className="p-3 space-y-2 max-h-64 overflow-y-auto">
                {CUISINES.filter(c => c.value !== "all").map((cuisineOption) => (
                  <div key={cuisineOption.value} className="flex items-center space-x-2">
                    <Checkbox
                      id={cuisineOption.value}
                      checked={cuisine.includes(cuisineOption.value)}
                      onCheckedChange={() => handleCuisineToggle(cuisineOption.value)}
                    />
                    <label
                      htmlFor={cuisineOption.value}
                      className="text-sm font-normal cursor-pointer"
                    >
                      {cuisineOption.label}
                    </label>
                  </div>
                ))}
              </div>
            </PopoverContent>
          </Popover>

          {/* Multi-select Cooking Method */}
          <Popover>
            <PopoverTrigger asChild>
              <Button 
                variant="outline" 
                className="w-[140px] justify-between px-3 py-2 border-gray-300 text-sm focus:ring-2 focus:ring-[hsl(134,61%,41%)] focus:border-transparent h-10"
              >
                <span className="truncate">
                  {cookingMethod.length === 0 ? "Any Method" : 
                   cookingMethod.length === 1 ? getCookingMethodLabel(cookingMethod[0]) : 
                   `${cookingMethod.length} methods`}
                </span>
                <ChevronDown className="h-4 w-4 opacity-50" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-64 p-0" align="start">
              <div className="p-3 space-y-2 max-h-64 overflow-y-auto">
                {COOKING_METHODS.filter(m => m.value !== "all").map((method) => (
                  <div key={method.value} className="flex items-center space-x-2">
                    <Checkbox
                      id={method.value}
                      checked={cookingMethod.includes(method.value)}
                      onCheckedChange={() => handleCookingMethodToggle(method.value)}
                    />
                    <label
                      htmlFor={method.value}
                      className="text-sm font-normal cursor-pointer"
                    >
                      {method.label}
                    </label>
                  </div>
                ))}
              </div>
            </PopoverContent>
          </Popover>

          <Select value={diet || "all"} onValueChange={handleDietChange}>
            <SelectTrigger className="w-[140px] px-3 py-2 border-gray-300 text-sm focus:ring-2 focus:ring-[hsl(134,61%,41%)] focus:border-transparent">
              <SelectValue placeholder="Any Diet" />
            </SelectTrigger>
            <SelectContent>
              {DIETARY_FILTERS.map((dietOption) => (
                <SelectItem key={dietOption.value} value={dietOption.value}>
                  {dietOption.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Selected filters badges */}
        {(cuisine.length > 0 || cookingMethod.length > 0) && (
          <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-gray-200">
            {cuisine.map((cuisineValue) => (
              <Badge 
                key={cuisineValue} 
                variant="secondary" 
                className="flex items-center gap-1 bg-[hsl(134,61%,41%)]/10 text-[hsl(134,61%,41%)] hover:bg-[hsl(134,61%,41%)]/20"
              >
                {getCuisineLabel(cuisineValue)}
                <X 
                  className="h-3 w-3 cursor-pointer hover:bg-red-100 hover:text-red-600 rounded" 
                  onClick={() => removeCuisine(cuisineValue)}
                />
              </Badge>
            ))}
            {cookingMethod.map((methodValue) => (
              <Badge 
                key={methodValue} 
                variant="secondary" 
                className="flex items-center gap-1 bg-[hsl(134,61%,41%)]/10 text-[hsl(134,61%,41%)] hover:bg-[hsl(134,61%,41%)]/20"
              >
                {getCookingMethodLabel(methodValue)}
                <X 
                  className="h-3 w-3 cursor-pointer hover:bg-red-100 hover:text-red-600 rounded" 
                  onClick={() => removeCookingMethod(methodValue)}
                />
              </Badge>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
