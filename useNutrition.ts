// React hook for enhanced nutrition data in any recipe component
import { useMutation } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';

export function useNutritionEnhancement() {
  return useMutation({
    mutationFn: async (recipe: any) => {
      return apiRequest('/api/recipe/enhance-nutrition', 'POST', { recipe });
    }
  });
}

// Standardized nutrition display formatting
export function formatNutritionValue(value: number | undefined, unit: string = '', decimals: number = 1): string {
  if (value === undefined || value === null || isNaN(value)) return 'N/A';
  if (value === 0) return `0${unit}`;
  
  if (decimals === 0) {
    return `${Math.round(value)}${unit}`;
  }
  
  return `${value.toFixed(decimals)}${unit}`;
}

// Nutrition data availability check
export function hasNutritionData(recipe: any): boolean {
  return !!(recipe?.nutrition?.macronutrients?.calories || recipe?.calories);
}

// Extract comprehensive nutrition display data
export function getNutritionSummary(recipe: any) {
  const nutrition = recipe?.nutrition;
  
  if (!nutrition) {
    return {
      hasData: false,
      macronutrients: {},
      micronutrients: {},
      vitamins: {},
      minerals: {},
      estimated: true
    };
  }
  
  return {
    hasData: true,
    macronutrients: {
      calories: formatNutritionValue(nutrition.macronutrients?.calories, '', 0),
      protein: formatNutritionValue(nutrition.macronutrients?.protein, 'g'),
      fat: formatNutritionValue(nutrition.macronutrients?.fat, 'g'),
      carbs: formatNutritionValue(nutrition.macronutrients?.carbs, 'g'),
      fiber: formatNutritionValue(nutrition.macronutrients?.fiber, 'g'),
      sugar: formatNutritionValue(nutrition.macronutrients?.sugar, 'g'),
      sodium: formatNutritionValue(nutrition.macronutrients?.sodium, 'mg', 0),
      saturatedFat: formatNutritionValue(nutrition.macronutrients?.saturatedFat, 'g'),
      cholesterol: formatNutritionValue(nutrition.macronutrients?.cholesterol, 'mg', 0)
    },
    micronutrients: nutrition.micronutrients || {},
    vitamins: nutrition.vitamins || {},
    minerals: nutrition.minerals || {},
    estimated: nutrition.estimated || false
  };
}