import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Clean up malformed ingredient names from API parsing
export function cleanIngredientName(name: string): string {
  if (!name) return '';
  
  // Remove common API Ninjas parsing artifacts
  return name
    .replace(/^1\s+piece\s+/i, '') // Remove "1 piece" prefix
    .replace(/^\d+\s+piece\s+/i, '') // Remove any "X piece" prefix
    .replace(/^\d+\s+pieces?\s+/i, '') // Remove "X pieces" prefix
    .replace(/^piece\s+/i, '') // Remove standalone "piece" prefix
    .replace(/^pieces?\s+/i, '') // Remove standalone "pieces" prefix
    .replace(/^whole\s+boneless$/i, 'whole boneless chickens') // Fix incomplete protein names
    .replace(/--.*$/, '') // Remove everything after --
    .replace(/\s+w\/.*$/, '') // Remove w/bone/skin etc
    .replace(/\s*\(.*?\)/g, '') // Remove parenthetical instructions
    .replace(/\s*,.*$/, '') // Remove comma and everything after
    .replace(/\s+and\s+.*$/, '') // Remove "and" continuation
    .replace(/\s+split.*$/, '') // Remove split instructions
    .replace(/\s+quartered.*$/, '') // Remove quartered instructions
    .replace(/\s+halved.*$/, '') // Remove halved instructions
    .replace(/\s+chopped.*$/, '') // Remove chopped instructions
    .replace(/\s+diced.*$/, '') // Remove diced instructions
    .replace(/\s+sliced.*$/, '') // Remove sliced instructions
    .replace(/\s+minced.*$/, '') // Remove minced instructions
    .replace(/\s+peeled.*$/, '') // Remove peeled instructions
    .replace(/\s+scrubbed.*$/, '') // Remove scrubbed instructions
    .replace(/\s+ends\s+on.*$/, '') // Remove "ends on" artifacts
    .replace(/\s+combination.*$/, '') // Remove "combination" artifacts
    .replace(/\s+each.*$/, '') // Remove "each" artifacts
    .replace(/\s+about.*$/, '') // Remove "about" estimates
    .replace(/\s+approximately.*$/, '') // Remove "approximately" estimates
    .replace(/\s+roughly.*$/, '') // Remove "roughly" estimates
    .replace(/\s+\-\-.*$/, '') // Remove double dash artifacts
    .replace(/\s+or\s+.*$/, '') // Remove "or" alternatives
    .replace(/\s+to\s+taste.*$/, '') // Remove "to taste"
    .replace(/\s+as\s+needed.*$/, '') // Remove "as needed"
    .replace(/\s+for\s+.*$/, '') // Remove "for" purpose descriptions
    .replace(/\s+\d+[\"\'].*$/, '') // Remove size measurements like 6" etc
    .replace(/\s+\(\d+.*?\)/, '') // Remove size specifications in parentheses
    .replace(/\s+/g, ' ') // Normalize whitespace
    .trim();
}

// Function to format units for better readability
export function formatUnit(unit: string, amount?: string | number): string {
  if (!unit) return '';
  
  const unitLower = unit.toLowerCase().trim();
  const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
  const isPlural = numAmount !== undefined && numAmount !== 1;
  
  // Handle the "c" abbreviation specially since it should expand to "cup" or "cups"
  if (unitLower === 'c') {
    return isPlural ? 'cups' : 'cup';
  }
  
  const unitMappings: Record<string, { singular: string; plural: string }> = {
    'cup': { singular: 'cup', plural: 'cups' },
    'cups': { singular: 'cup', plural: 'cups' },
    'tbsp': { singular: 'tbsp', plural: 'tbsp' },
    'tablespoons': { singular: 'tbsp', plural: 'tbsp' },
    'tablespoon': { singular: 'tbsp', plural: 'tbsp' },
    'tsp': { singular: 'tsp', plural: 'tsp' },
    'teaspoons': { singular: 'tsp', plural: 'tsp' },
    'teaspoon': { singular: 'tsp', plural: 'tsp' },
    'oz': { singular: 'oz', plural: 'oz' },
    'ounces': { singular: 'oz', plural: 'oz' },
    'ounce': { singular: 'oz', plural: 'oz' },
    'lbs': { singular: 'lb', plural: 'lbs' },
    'pounds': { singular: 'lb', plural: 'lbs' },
    'pound': { singular: 'lb', plural: 'lbs' },
    'lb': { singular: 'lb', plural: 'lbs' },
    'ml': { singular: 'ml', plural: 'ml' },
    'liters': { singular: 'L', plural: 'L' },
    'liter': { singular: 'L', plural: 'L' },
    'l': { singular: 'L', plural: 'L' },
    'grams': { singular: 'g', plural: 'g' },
    'gram': { singular: 'g', plural: 'g' },
    'g': { singular: 'g', plural: 'g' },
    'kg': { singular: 'kg', plural: 'kg' },
    'kilograms': { singular: 'kg', plural: 'kg' },
    'kilogram': { singular: 'kg', plural: 'kg' }
  };
  
  const mapping = unitMappings[unitLower];
  if (mapping) {
    return isPlural ? mapping.plural : mapping.singular;
  }
  
  return unit;
}

// Extract measurements from ingredient text and return clean text with amount info
export function parseIngredientText(text: string): { name: string; amount?: string; unit?: string; hasAmount: boolean } {
  if (!text) return { name: '', hasAmount: false };
  
  // List of ingredients that should be counted as whole items (not measured by volume/weight)
  const countableIngredients = [
    'eggs?', 'egg whites?', 'egg yolks?', 'whole eggs?',
    'avocados?', 'lemons?', 'limes?', 'oranges?', 'apples?', 'bananas?',
    'onions?', 'garlic cloves?', 'potatoes?', 'tomatoes?',
    'bell peppers?', 'jalape[nñ]os?', 'carrots?'
  ];
  
  // Check if this is a countable ingredient that should show as whole numbers
  const isCountableIngredient = (ingredientName: string): boolean => {
    const cleanName = ingredientName.toLowerCase().trim();
    return countableIngredients.some(pattern => {
      const regex = new RegExp(`\\b${pattern}\\b`, 'i');
      return regex.test(cleanName);
    });
  };
  
  // Common measurement patterns to extract
  const measurementPatterns = [
    // Standard measurements with amounts (including "c" for cups)
    /^(\d+(?:\.\d+)?(?:\/\d+)?)\s+(c|cups?|tbsp|tablespoons?|tsp|teaspoons?|oz|ounces?|lbs?|pounds?|ml|liters?|grams?|kg|kilograms?)\s+(.+)/i,
    // Fractions
    /^(\d+\/\d+|\d+\s+\d+\/\d+)\s+(c|cups?|tbsp|tablespoons?|tsp|teaspoons?|oz|ounces?|lbs?|pounds?|ml|liters?|grams?|kg|kilograms?)\s+(.+)/i,
    // "A pinch of", "A dash of", etc.
    /^(a\s+(?:pinch|dash|handful|sprinkle|drizzle|splash))\s+of\s+(.+)/i,
    // "Some", "A little", etc.
    /^(some|a\s+little|a\s+bit\s+of)\s+(.+)/i,
  ];

  for (const pattern of measurementPatterns) {
    const match = text.match(pattern);
    if (match) {
      if (match.length === 4) {
        const cleanedName = cleanIngredientName(match[3]);
        const amount = match[1];
        const unit = match[2];
        
        // Special handling for countable ingredients (especially eggs)
        if (isCountableIngredient(cleanedName)) {
          // Convert fractional amounts to whole numbers for countable items
          const numAmount = parseFloat(amount);
          const wholeAmount = Math.round(numAmount);
          
          // For eggs specifically, use proper singular/plural forms
          if (cleanedName.toLowerCase().includes('egg')) {
            return {
              name: wholeAmount === 1 ? 'egg' : 'eggs',
              amount: wholeAmount.toString(),
              unit: '', // No unit for countable items
              hasAmount: true
            };
          }
          
          return {
            name: cleanedName,
            amount: wholeAmount.toString(),
            unit: '', // No unit for countable items
            hasAmount: true
          };
        }
        
        return {
          name: cleanedName,
          amount: amount,
          unit: formatUnit(unit, amount),
          hasAmount: true
        };
      } else if (match.length === 3) {
        const cleanedName = cleanIngredientName(match[2]);
        return {
          name: cleanedName,
          amount: match[1],
          unit: '',
          hasAmount: true
        };
      }
    }
  }

  // If no pattern matches, just clean the name
  return {
    name: cleanIngredientName(text),
    hasAmount: false
  };
}

// Convert decimal amounts to fractions for better recipe display
export function formatAmount(amount: number | string): string {
  // Handle string inputs and convert to number
  const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
  
  if (!numAmount || numAmount === 0 || isNaN(numAmount)) return "0";
  
  // Handle whole numbers
  if (numAmount % 1 === 0) {
    return numAmount.toString();
  }
  
  // Common cooking fractions with more precision for exact matches
  const fractions = [
    { decimal: 0.125, fraction: "1/8" },
    { decimal: 1/6, fraction: "1/6" },
    { decimal: 0.25, fraction: "1/4" },
    { decimal: 1/3, fraction: "1/3" },
    { decimal: 0.375, fraction: "3/8" },
    { decimal: 0.5, fraction: "1/2" },
    { decimal: 0.625, fraction: "5/8" },
    { decimal: 2/3, fraction: "2/3" },
    { decimal: 0.75, fraction: "3/4" },
    { decimal: 5/6, fraction: "5/6" },
    { decimal: 0.875, fraction: "7/8" }
  ];
  
  // Check for exact matches or close matches (within 0.005 for better precision)
  for (const frac of fractions) {
    if (Math.abs(numAmount - frac.decimal) < 0.005) {
      return frac.fraction;
    }
  }
  
  // Check for mixed numbers (e.g., 1.5 = 1 1/2)
  const wholeNumber = Math.floor(numAmount);
  const remainder = numAmount - wholeNumber;
  
  if (wholeNumber > 0 && remainder > 0.005) {
    for (const frac of fractions) {
      if (Math.abs(remainder - frac.decimal) < 0.005) {
        return `${wholeNumber} ${frac.fraction}`;
      }
    }
  }
  
  // For very small amounts, round to 2 decimal places
  if (numAmount < 0.1) {
    return numAmount.toFixed(2);
  }
  
  // For other decimals, round to 1 decimal place
  return numAmount.toFixed(1);
}
