// Ingredient substitutions organized by taste profiles
// Foods in the same taste group make good substitutes for each other

export const TASTE_PROFILES = {
  sweet: [
    // Natural sweeteners
    "honey", "maple syrup", "agave nectar", "brown rice syrup", "molasses", "date syrup",
    
    // Sugars
    "sugar", "brown sugar", "coconut sugar", "palm sugar", "raw sugar", "turbinado sugar",
    
    // Sweet fruits
    "apples", "bananas", "dates", "figs", "grapes", "mangoes", "pineapple", "strawberries", 
    "blueberries", "raspberries", "blackberries", "peaches", "pears", "plums", "cherries",
    "oranges", "tangerines", "apricots", "kiwi", "papaya", "watermelon", "cantaloupe",
    
    // Sweet vegetables
    "sweet potatoes", "carrots", "beets", "bell peppers", "sweet corn", "butternut squash",
    "acorn squash", "pumpkin", "sweet onions", "roasted red peppers",
    
    // Sweet spices & extracts
    "vanilla extract", "cinnamon", "nutmeg", "cardamom", "allspice", "cloves", "star anise",
    
    // Sweet dairy & alternatives
    "sweetened condensed milk", "coconut cream", "sweet cream", "vanilla yogurt"
  ],

  salty: [
    // Salt varieties
    "salt", "sea salt", "kosher salt", "himalayan pink salt", "smoked salt", "garlic salt",
    "onion salt", "celery salt", "seasoned salt",
    
    // Salty condiments & sauces
    "soy sauce", "tamari", "fish sauce", "worcestershire sauce", "anchovy paste", "miso paste",
    "capers", "olives", "pickles", "pickle juice", "hot sauce", "salsa",
    
    // Cured & preserved meats
    "bacon", "ham", "prosciutto", "salami", "pepperoni", "pancetta", "chorizo", "pastrami",
    "smoked salmon", "anchovies", "sardines",
    
    // Salty cheeses
    "parmesan cheese", "feta cheese", "blue cheese", "roquefort cheese", "gorgonzola cheese",
    "aged cheddar", "pecorino romano",
    
    // Broths & stocks
    "chicken broth", "beef broth", "vegetable broth", "bone broth", "dashi", "bouillon cubes",
    
    // Salty snacks & nuts
    "salted nuts", "salted pretzels", "potato chips", "crackers"
  ],

  sour: [
    // Citrus fruits
    "lemons", "limes", "grapefruits", "oranges", "tangerines", "yuzu", "key limes",
    
    // Vinegars
    "white vinegar", "apple cider vinegar", "balsamic vinegar", "red wine vinegar", 
    "white wine vinegar", "rice vinegar", "sherry vinegar", "champagne vinegar",
    "malt vinegar", "distilled vinegar",
    
    // Fermented foods
    "sauerkraut", "kimchi", "pickled vegetables", "pickles", "pickle brine", "kombucha",
    "kefir", "buttermilk", "sourdough starter", "yogurt", "sour cream",
    
    // Sour fruits
    "cranberries", "sour cherries", "green apples", "tart apples", "gooseberries",
    "rhubarb", "tamarind", "sumac", "pomegranate", "passion fruit",
    
    // Acidic ingredients
    "tomatoes", "tomato paste", "wine", "white wine", "red wine", "cream of tartar",
    "citric acid", "ascorbic acid"
  ],

  bitter: [
    // Dark leafy greens
    "kale", "arugula", "spinach", "swiss chard", "collard greens", "mustard greens",
    "dandelion greens", "endive", "radicchio", "watercress", "bok choy",
    
    // Cruciferous vegetables
    "broccoli", "brussels sprouts", "cabbage", "cauliflower", "broccoli rabe",
    
    // Bitter herbs & spices
    "rosemary", "thyme", "oregano", "sage", "bay leaves", "turmeric", "fenugreek",
    "cumin", "coriander seeds", "cardamom", "black pepper", "white pepper",
    
    // Coffee & tea
    "coffee", "espresso", "black tea", "green tea", "white tea", "oolong tea",
    "matcha", "cocoa powder", "dark chocolate", "unsweetened chocolate",
    
    // Bitter vegetables
    "eggplant", "zucchini", "cucumber skins", "grapefruit", "bitter melon",
    
    // Bitter nuts & seeds
    "walnuts", "pecans", "almonds", "sesame seeds", "tahini",
    
    // Alcoholic beverages
    "beer", "red wine", "dry white wine", "gin", "vermouth"
  ],

  umami: [
    // Mushrooms
    "mushrooms", "shiitake mushrooms", "portobello mushrooms", "cremini mushrooms",
    "oyster mushrooms", "maitake mushrooms", "dried mushrooms", "mushroom powder",
    
    // Fermented sauces & pastes
    "soy sauce", "tamari", "miso paste", "fish sauce", "oyster sauce", "hoisin sauce",
    "black bean sauce", "fermented black beans", "doubanjiang", "gochujang",
    
    // Cheese
    "parmesan cheese", "aged cheddar", "gruyere", "aged gouda", "blue cheese",
    "aged cheeses", "nutritional yeast",
    
    // Tomato products
    "tomato paste", "sun-dried tomatoes", "roasted tomatoes", "tomato sauce",
    "concentrated tomato paste", "tomatoes",
    
    // Seafood
    "anchovies", "sardines", "salmon", "tuna", "shrimp paste", "dried shrimp",
    "bonito flakes", "dashi", "seaweed", "nori", "kombu", "wakame",
    
    // Meat & broths
    "beef", "pork", "chicken", "bone broth", "beef stock", "chicken stock",
    "meat drippings", "bacon", "ham", "cured meats",
    
    // Other umami-rich ingredients
    "roasted vegetables", "caramelized onions",
    "worcestershire sauce", "balsamic vinegar", "aged balsamic", "wine",
    "green tea", "black olives", "kalamata olives", "capers"
  ]
};

// Function to find substitutes for an ingredient based on taste profile
export function findSubstitutes(ingredient: string): {
  profile: string;
  substitutes: string[];
} | null {
  const lowerIngredient = ingredient.toLowerCase();
  
  for (const [profile, ingredients] of Object.entries(TASTE_PROFILES)) {
    const matchingIngredients = ingredients.filter(ing => 
      ing.toLowerCase().includes(lowerIngredient) || 
      lowerIngredient.includes(ing.toLowerCase())
    );
    
    if (matchingIngredients.length > 0) {
      // Return other ingredients in the same taste profile as substitutes
      const substitutes = ingredients.filter(ing => 
        !ing.toLowerCase().includes(lowerIngredient) && 
        !lowerIngredient.includes(ing.toLowerCase())
      );
      
      return {
        profile: profile.charAt(0).toUpperCase() + profile.slice(1),
        substitutes: substitutes.slice(0, 8) // Limit to 8 substitutes for UI purposes
      };
    }
  }
  
  return null;
}

// Function to get the taste profile category of an ingredient
export function getTasteProfile(ingredient: string): string | null {
  const lowerIngredient = ingredient.toLowerCase();
  
  for (const [profile, ingredients] of Object.entries(TASTE_PROFILES)) {
    const hasMatch = ingredients.some(ing => 
      ing.toLowerCase().includes(lowerIngredient) || 
      lowerIngredient.includes(ing.toLowerCase())
    );
    
    if (hasMatch) {
      return profile.charAt(0).toUpperCase() + profile.slice(1);
    }
  }
  
  return null;
}

// Function to get all ingredients by taste profile
export function getIngredientsByTasteProfile(profile: keyof typeof TASTE_PROFILES): string[] {
  return TASTE_PROFILES[profile] || [];
}

// Get taste profile color for UI
export function getTasteProfileColor(profile: string): string {
  const colors = {
    sweet: "bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-200",
    salty: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200", 
    sour: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
    bitter: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
    umami: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200"
  };
  
  return colors[profile.toLowerCase() as keyof typeof colors] || "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200";
}

// Get taste profile icon
export function getTasteProfileIcon(profile: string): string {
  const icons = {
    sweet: "🍯",
    salty: "🧂", 
    sour: "🍋",
    bitter: "☕",
    umami: "🍄"
  };
  
  return icons[profile.toLowerCase() as keyof typeof icons] || "🥄";
}