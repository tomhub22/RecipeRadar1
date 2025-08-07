// Professional culinary substitution system based on cooking functionality
// This provides much more accurate substitutions than taste profiles

export interface SubstitutionGroup {
  category: string;
  description: string;
  ingredients: string[];
  substitutionNotes?: string;
}

// Culinary substitution database organized by cooking function
export const CULINARY_SUBSTITUTIONS: { [key: string]: SubstitutionGroup } = {
  // AROMATICS & FLAVOR BASES
  onionFamily: {
    category: "Aromatics",
    description: "Onion family ingredients that provide savory base flavors",
    ingredients: [
      "onions", "yellow onions", "white onions", "red onions", "sweet onions", "vidalia onions",
      "shallots", "green onions", "scallions", "spring onions", "chives", "leeks",
      "garlic scapes", "onion powder", "dried onions"
    ],
    substitutionNotes: "Use similar amounts. Green onions are milder, so use more if substituting for regular onions."
  },

  garlicFamily: {
    category: "Aromatics", 
    description: "Garlic and garlic-flavored ingredients",
    ingredients: [
      "garlic", "fresh garlic", "garlic cloves", "minced garlic", "garlic powder",
      "granulated garlic", "garlic salt", "roasted garlic", "black garlic",
      "garlic scapes", "elephant garlic"
    ],
    substitutionNotes: "1 clove fresh garlic = 1/8 tsp garlic powder = 1/2 tsp minced garlic"
  },

  // HERBS - FRESH
  freshHerbsDelicate: {
    category: "Fresh Herbs",
    description: "Delicate fresh herbs with similar flavor profiles",
    ingredients: [
      "basil", "cilantro", "parsley", "dill", "chives", "tarragon", "chervil", "mint"
    ],
    substitutionNotes: "Use equal amounts. These herbs are best added at the end of cooking."
  },

  freshHerbsHearty: {
    category: "Fresh Herbs",
    description: "Hearty fresh herbs that can withstand longer cooking",
    ingredients: [
      "rosemary", "thyme", "oregano", "sage", "marjoram", "savory"
    ],
    substitutionNotes: "Use equal amounts. Can be added earlier in cooking process."
  },

  // SPICES & DRIED HERBS
  warmSpices: {
    category: "Warm Spices",
    description: "Warm, aromatic spices commonly used in baking and savory dishes",
    ingredients: [
      "cinnamon", "nutmeg", "allspice", "cloves", "cardamom", "ginger", "mace"
    ],
    substitutionNotes: "Start with less and adjust to taste. These spices can be overpowering."
  },

  // ACIDS
  vinegars: {
    category: "Acids",
    description: "Vinegars for acidity and flavor balance",
    ingredients: [
      "white vinegar", "apple cider vinegar", "white wine vinegar", "red wine vinegar",
      "balsamic vinegar", "rice vinegar", "sherry vinegar", "champagne vinegar"
    ],
    substitutionNotes: "Use equal amounts. Consider flavor intensity - balsamic is sweeter and stronger."
  },

  citrusJuices: {
    category: "Acids", 
    description: "Fresh citrus juices for acidity and bright flavor",
    ingredients: [
      "lemon juice", "lime juice", "orange juice", "grapefruit juice", "yuzu juice"
    ],
    substitutionNotes: "Use equal amounts. Lemon and lime are most interchangeable."
  },

  // FATS & OILS
  neutralOils: {
    category: "Cooking Oils",
    description: "Neutral-flavored oils for general cooking",
    ingredients: [
      "vegetable oil", "canola oil", "grapeseed oil", "sunflower oil", "safflower oil",
      "avocado oil", "light olive oil"
    ],
    substitutionNotes: "Use equal amounts. Consider smoke points for high-heat cooking."
  },

  flavoredOils: {
    category: "Cooking Oils",
    description: "Oils that add distinct flavors",
    ingredients: [
      "extra virgin olive oil", "sesame oil", "walnut oil", "truffle oil", "chili oil",
      "coconut oil", "butter"
    ],
    substitutionNotes: "Consider flavor impact. Sesame oil is very strong - use sparingly."
  },

  // DAIRY
  milks: {
    category: "Dairy",
    description: "Milk and milk alternatives",
    ingredients: [
      "whole milk", "2% milk", "1% milk", "skim milk", "buttermilk", "heavy cream",
      "half and half", "evaporated milk", "condensed milk", "almond milk", "soy milk",
      "oat milk", "coconut milk"
    ],
    substitutionNotes: "Consider fat content and flavor. Buttermilk adds acidity."
  },

  cheeses: {
    category: "Dairy",
    description: "Cheeses grouped by cooking properties",
    ingredients: [
      "cheddar", "gruyere", "swiss", "gouda", "monterey jack", "mozzarella",
      "parmesan", "pecorino romano", "asiago", "manchego"
    ],
    substitutionNotes: "Consider melting properties and flavor intensity."
  },

  // PROTEINS
  whiteFish: {
    category: "Proteins",
    description: "Mild, flaky white fish",
    ingredients: [
      "cod", "haddock", "halibut", "sea bass", "tilapia", "flounder", "sole", "mahi mahi"
    ],
    substitutionNotes: "Use similar cooking times. Adjust for thickness differences."
  },

  chickenParts: {
    category: "Proteins", 
    description: "Different cuts of chicken with similar cooking properties",
    ingredients: [
      "chicken breast", "chicken thighs", "chicken tenderloins", "chicken cutlets"
    ],
    substitutionNotes: "Dark meat (thighs) stays moister than white meat (breast)."
  },

  // VEGETABLES
  leafyGreens: {
    category: "Vegetables",
    description: "Leafy greens that can be used interchangeably in cooking",
    ingredients: [
      "spinach", "kale", "chard", "collard greens", "arugula", "mustard greens"
    ],
    substitutionNotes: "Cooking times vary. Spinach cooks fastest, collards take longest."
  },

  brassicaVegetables: {
    category: "Vegetables",
    description: "Cruciferous vegetables with similar cooking properties",
    ingredients: [
      "broccoli", "broccoli spears", "broccoli florets", "cauliflower", "cauliflower florets",
      "brussels sprouts", "cabbage", "broccoli rabe", "broccolini"
    ],
    substitutionNotes: "All can be steamed, roasted, or stir-fried. Adjust cooking times based on size."
  },

  bellPeppers: {
    category: "Vegetables",
    description: "Sweet peppers in various colors",
    ingredients: [
      "red bell peppers", "yellow bell peppers", "orange bell peppers", "green bell peppers"
    ],
    substitutionNotes: "Green peppers are less sweet. Red/yellow/orange are interchangeable."
  },

  // MUSHROOMS
  mushrooms: {
    category: "Vegetables",
    description: "Mushrooms with similar cooking properties",
    ingredients: [
      "button mushrooms", "cremini mushrooms", "baby bella mushrooms", "portobello mushrooms",
      "shiitake mushrooms", "oyster mushrooms"
    ],
    substitutionNotes: "Remove stems from shiitakes. Portobellos are much larger."
  },

  // TOMATO PRODUCTS
  tomatoProducts: {
    category: "Pantry",
    description: "Tomato-based products for cooking",
    ingredients: [
      "crushed tomatoes", "diced tomatoes", "whole tomatoes", "tomato sauce", "tomato puree",
      "tomato paste", "marinara sauce"
    ],
    substitutionNotes: "Paste is concentrated - use less. Fresh tomatoes need more cooking time."
  },

  // SWEETENERS
  liquidSweeteners: {
    category: "Sweeteners",
    description: "Liquid sweeteners",
    ingredients: [
      "honey", "maple syrup", "agave nectar", "corn syrup", "brown rice syrup", "molasses"
    ],
    substitutionNotes: "Consider flavor differences. Molasses has strong flavor. Honey crystallizes when heated."
  },

  granulatedSweeteners: {
    category: "Sweeteners",
    description: "Granulated and powdered sweeteners",
    ingredients: [
      "white sugar", "brown sugar", "coconut sugar", "turbinado sugar", "raw sugar",
      "powdered sugar", "confectioners sugar"
    ],
    substitutionNotes: "Brown sugar adds moisture. Powdered sugar dissolves faster."
  }
};

// Function to find culinary substitutions for an ingredient
export function findCulinarySubstitutes(ingredient: string): {
  category: string;
  description: string;
  substitutes: string[];
  notes?: string;
} | null {
  const lowerIngredient = ingredient.toLowerCase().trim();
  
  // Clean common variations and prefixes
  const cleanedIngredient = lowerIngredient
    .replace(/^fresh\s+/, '')
    .replace(/^dried\s+/, '')
    .replace(/^ground\s+/, '')
    .replace(/^chopped\s+/, '')
    .replace(/^minced\s+/, '')
    .replace(/^sliced\s+/, '')
    .replace(/\s+powder$/, '')
    .replace(/\s+flakes$/, '')
    .trim();

  for (const [groupKey, group] of Object.entries(CULINARY_SUBSTITUTIONS)) {
    // Check if the ingredient matches any in this group
    const matchingIngredients = group.ingredients.filter(ing => {
      const lowerGroupIng = ing.toLowerCase();
      return lowerGroupIng.includes(cleanedIngredient) || 
             cleanedIngredient.includes(lowerGroupIng) ||
             lowerGroupIng === lowerIngredient ||
             // Handle plural/singular variations
             (lowerGroupIng + 's') === lowerIngredient ||
             lowerGroupIng === (lowerIngredient + 's') ||
             lowerGroupIng.replace(/s$/, '') === lowerIngredient.replace(/s$/, '');
    });
    
    if (matchingIngredients.length > 0) {
      // Return other ingredients in the same group as substitutes
      const substitutes = group.ingredients.filter(ing => {
        const lowerGroupIng = ing.toLowerCase();
        return !matchingIngredients.some(match => 
          lowerGroupIng.includes(match.toLowerCase()) ||
          match.toLowerCase().includes(lowerGroupIng)
        );
      });
      
      return {
        category: group.category,
        description: group.description,
        substitutes: substitutes.slice(0, 8), // Limit for UI
        notes: group.substitutionNotes
      };
    }
  }
  
  return null;
}

// Enhanced function that tries multiple approaches
export function getIngredientSubstitutions(ingredient: string): {
  source: 'culinary' | 'taste' | 'none';
  category: string;
  substitutes: { name: string; notes?: string }[];
  message: string;
} {
  // First try culinary substitutions (most accurate)
  const culinaryResult = findCulinarySubstitutes(ingredient);
  if (culinaryResult && culinaryResult.substitutes.length > 0) {
    return {
      source: 'culinary',
      category: culinaryResult.category,
      substitutes: culinaryResult.substitutes.map(sub => ({ 
        name: sub, 
        notes: culinaryResult.notes 
      })),
      message: `Found ${culinaryResult.substitutes.length} culinary substitutes in ${culinaryResult.category}.`
    };
  }

  // If no culinary substitutions found, indicate no results
  return {
    source: 'none',
    category: 'Unknown',
    substitutes: [],
    message: `No professional culinary substitutes found for "${ingredient}". This ingredient may be unique or specialized.`
  };
}