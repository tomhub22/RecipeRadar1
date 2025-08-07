export const INGREDIENT_CATEGORIES = [
  { id: "proteins", name: "Proteins", icon: "🥩" },
  { id: "vegetables", name: "Vegetables", icon: "🥕" },
  { id: "grains", name: "Grains & Starches", icon: "🌾" },
  { id: "dairy", name: "Dairy & Eggs", icon: "🥛" },
  { id: "pantry", name: "Pantry & Spices", icon: "🧂" },
  { id: "fruits", name: "Fruits", icon: "🍎" },
  { id: "nuts", name: "Nuts & Seeds", icon: "🥜" },
  { id: "herbs", name: "Fresh Herbs", icon: "🌿" },
];

export const PROTEIN_SUBSECTIONS = {
  chicken: {
    name: "Chicken",
    icon: "🐔",
    items: ["chicken breast", "chicken thighs", "chicken wings", "chicken legs", "chicken drumsticks", "whole chicken", "rotisserie chicken"]
  },
  beef: {
    name: "Beef",
    icon: "🐄", 
    items: [
      // Ground & Minced
      "ground beef [lean, regular, extra lean]",
      // Steaks
      "ribeye steak", "sirloin steak", "filet mignon", "beef tenderloin", "new york strip", "t-bone steak",
      // Roasts & Braising
      "beef chuck roast", "beef brisket", "beef short ribs", "stew beef", "pot roast"
    ]
  },
  pork: {
    name: "Pork",
    icon: "🐷",
    items: ["pork chops", "pork tenderloin", "pork shoulder", "pork ribs", "ground pork", "ham", "bacon", "sausage", "pork belly"]
  },
  fish: {
    name: "Fish & Seafood",
    icon: "🐟",
    items: [
      // Fish
      "salmon [fresh, smoked]", "cod", "tuna [fresh, canned]", "halibut", "mahi mahi", "tilapia", "trout", "sea bass", "snapper",
      // Shellfish
      "shrimp [fresh, frozen]", "crab", "lobster", "scallops [sea, bay]", "mussels", "clams", "oysters"
    ]
  },
  poultry: {
    name: "Other Poultry",
    icon: "🦃",
    items: ["turkey", "ground turkey", "turkey breast", "duck", "cornish hen"]
  },
  plantBased: {
    name: "Plant-Based Proteins",
    icon: "🌱",
    items: [
      // Soy Products
      "tofu [silken, firm, extra firm]", "tempeh", "edamame", "soy curls", "TVP (textured vegetable protein)",
      // Wheat-Based
      "seitan", "wheat gluten", "plant-based sausage", "plant-based ground meat",
      // Legumes - Beans
      "black beans", "kidney beans", "pinto beans", "white beans", "navy beans", "cannellini beans", "great northern beans", "lima beans", "adzuki beans",
      // Legumes - Lentils
      "red lentils", "green lentils", "brown lentils", "black lentils", "yellow lentils", "split peas",
      // Legumes - Chickpeas
      "chickpeas", "hummus", "chickpea flour", "falafel",
      // Other Plant Proteins
      "nutritional yeast", "hemp seeds", "spirulina", "plant protein powder"
    ]
  },
  eggs: {
    name: "Eggs",
    icon: "🥚",
    items: ["eggs", "egg whites", "duck eggs", "quail eggs"]
  }
};

export const GRAINS_SUBSECTIONS = {
  rice: {
    name: "Rice",
    icon: "🍚",
    items: ["white rice", "brown rice", "jasmine rice", "basmati rice", "wild rice", "arborio rice", "sushi rice", "long grain rice", "short grain rice", "black rice", "red rice"]
  },
  pasta: {
    name: "Pasta",
    icon: "🍝",
    items: ["spaghetti", "penne", "fusilli", "rigatoni", "fettuccine", "linguine", "angel hair pasta", "macaroni", "farfalle", "rotini", "lasagna sheets", "ravioli", "tortellini", "gnocchi"]
  },
  bread: {
    name: "Bread & Baked Goods",
    icon: "🍞",
    items: ["white bread", "whole wheat bread", "sourdough bread", "rye bread", "pita bread", "naan", "tortillas", "bagels", "rolls", "baguette", "ciabatta", "focaccia", "breadcrumbs"]
  },
  cerealGrains: {
    name: "Cereal Grains",
    icon: "🌾",
    items: ["oats", "quinoa", "barley", "bulgur", "farro", "millet", "buckwheat", "amaranth", "wheat berries", "rye berries", "steel cut oats", "rolled oats", "quick oats"]
  },
  flours: {
    name: "Flours",
    icon: "🌾",
    items: ["all-purpose flour", "whole wheat flour", "bread flour", "cake flour", "self-rising flour", "almond flour", "coconut flour", "rice flour", "cornmeal", "semolina", "tapioca flour", "oat flour"]
  },
  starches: {
    name: "Starches & Tubers",
    icon: "🥔",
    items: ["potatoes", "sweet potatoes", "yams", "cassava", "plantains", "cornstarch", "potato starch", "arrowroot", "tapioca", "polenta", "grits"]
  },
  noodles: {
    name: "Asian Noodles",
    icon: "🍜",
    items: ["ramen noodles", "udon noodles", "soba noodles", "rice noodles", "cellophane noodles", "lo mein noodles", "pad thai noodles", "vermicelli", "egg noodles"]
  }
};

export const DAIRY_SUBSECTIONS = {
  dairy: {
    name: "Dairy",
    icon: "🥛",
    items: [
      // Dairy Milk Products
      "whole milk", "2% milk", "1% milk", "skim milk", "heavy cream", "half and half", "buttermilk", "evaporated milk", "condensed milk",
      // Cheese
      "cheddar cheese", "mozzarella cheese", "parmesan cheese", "swiss cheese", "goat cheese", "feta cheese", "cream cheese", "ricotta cheese", "cottage cheese", "blue cheese", "brie cheese", "gouda cheese",
      // Yogurt & Cultured Dairy
      "greek yogurt", "plain yogurt", "vanilla yogurt", "sour cream", "crème fraîche", "kefir",
      // Dairy Butter & Spreads
      "butter", "unsalted butter", "salted butter", "ghee",
      // Eggs
      "eggs", "egg whites", "duck eggs", "quail eggs"
    ]
  },
  nonDairyMilk: {
    name: "Non-Dairy Milk",
    icon: "🥛",
    items: ["almond milk", "soy milk", "oat milk", "coconut milk", "rice milk", "cashew milk", "hemp milk", "pea milk", "macadamia milk", "flax milk", "hazelnut milk", "walnut milk", "quinoa milk", "sesame milk", "sunflower milk"]
  },
  nonDairyCheese: {
    name: "Non-Dairy Cheese",
    icon: "🧀",
    items: ["vegan cheese", "cashew cheese", "almond cheese", "nutritional yeast", "cashew cream", "vegan mozzarella", "vegan cheddar", "vegan parmesan", "vegan cream cheese", "vegan feta", "coconut cheese", "soy cheese"]
  },
  nonDairyYogurt: {
    name: "Non-Dairy Yogurt",
    icon: "🥛",
    items: ["coconut yogurt", "almond yogurt", "soy yogurt", "oat yogurt", "cashew yogurt", "vegan greek yogurt", "coconut cream", "cashew sour cream", "vegan crème fraîche"]
  },
  nonDairyButter: {
    name: "Non-Dairy Spreads",
    icon: "🧈",
    items: ["vegan butter", "margarine", "coconut oil", "avocado oil spread", "tahini", "almond butter spread", "cashew butter spread", "sunflower seed butter"]
  },
  eggAlternatives: {
    name: "Egg Alternatives",
    icon: "🥚",
    items: ["flax eggs", "chia eggs", "applesauce", "aquafaba", "vegan egg substitute", "chickpea flour", "banana (egg substitute)"]
  }
};

export const PANTRY_SUBSECTIONS = {
  oils: {
    name: "Oils",
    icon: "🫒",
    items: [
      // Cooking Oils
      "olive oil [extra virgin, regular]", "vegetable oil", "canola oil", "avocado oil", "sunflower oil", "peanut oil", "grapeseed oil",
      // Specialty Oils
      "coconut oil", "sesame oil", "walnut oil", "flaxseed oil", "truffle oil"
    ]
  },
  spices: {
    name: "Spices",
    icon: "🌶️",
    items: [
      // Pepper & Heat
      "black pepper", "white pepper", "red pepper flakes", "cayenne pepper", "chili powder", "hot paprika",
      // Warm Spices
      "cinnamon", "nutmeg", "ginger [fresh, ground]", "cardamom", "cloves", "allspice",
      // Earthy Spices
      "cumin", "turmeric", "coriander", "paprika [sweet, smoked]"
    ]
  },
  herbs: {
    name: "Herbs",
    icon: "🌿",
    items: ["oregano", "basil", "thyme", "rosemary", "sage", "cilantro", "parsley", "dill", "bay leaves", "mint", "tarragon", "chives", "marjoram", "fennel seeds"]
  },
  salts: {
    name: "Salt & Seasonings",
    icon: "🧂",
    items: ["salt", "sea salt", "kosher salt", "himalayan salt", "garlic salt", "onion powder", "garlic powder", "seasoning salt", "celery salt"]
  },
  sweeteners: {
    name: "Sweeteners",
    icon: "🍯",
    items: [
      // Granulated Sugars
      "sugar [white, brown, raw]", "powdered sugar", "coconut sugar", "turbinado sugar",
      // Liquid Sweeteners
      "maple syrup [pure, grade A]", "honey [raw, processed]", "agave", "corn syrup", "molasses",
      // Alternative Sweeteners
      "stevia", "monk fruit", "erythritol", "xylitol"
    ]
  },
  vinegars: {
    name: "Vinegars",
    icon: "🍾",
    items: ["vinegar", "apple cider vinegar", "balsamic vinegar", "red wine vinegar", "white wine vinegar", "rice vinegar", "champagne vinegar", "sherry vinegar"]
  },
  condiments: {
    name: "Condiments & Sauces",
    icon: "🥫",
    items: ["soy sauce", "low sodium soy sauce", "tamari", "worcestershire sauce", "hot sauce", "sriracha", "mustard", "dijon mustard", "mayonnaise", "ketchup", "fish sauce", "oyster sauce", "hoisin sauce"]
  },
  baking: {
    name: "Baking Essentials",
    icon: "🧁",
    items: ["vanilla extract", "almond extract", "baking powder", "baking soda", "yeast", "cornstarch", "cream of tartar", "food coloring", "cocoa powder"]
  },
  canned: {
    name: "Canned & Jarred",
    icon: "🥫",
    items: ["tomato paste", "tomato sauce", "crushed tomatoes", "diced tomatoes", "coconut milk", "chicken broth", "vegetable broth", "beef broth", "capers", "olives", "kalamata olives", "green olives", "pickles", "sun dried tomatoes"]
  },
  citrus: {
    name: "Citrus & Juices",
    icon: "🍋",
    items: ["lemon juice", "lime juice", "orange juice", "lemon", "lime", "orange", "lemon zest", "lime zest", "orange zest"]
  }
};

export const MEAL_TYPES = [
  { value: "all", label: "All Meals" },
  { value: "breakfast", label: "Breakfast" },
  { value: "brunch", label: "Brunch" },
  { value: "lunch", label: "Lunch" },
  { value: "dinner", label: "Dinner" },
  { value: "main course", label: "Main Course" },
  { value: "side dish", label: "Side Dishes" },
  { value: "appetizer", label: "Appetizers" },
  { value: "snack", label: "Snacks" },
  { value: "dessert", label: "Dessert" },
  { value: "beverage", label: "Beverages" },
  { value: "soup", label: "Soups" },
  { value: "salad", label: "Salads" },
  { value: "sauce", label: "Sauces" },
];

export const CUISINES = [
  { value: "all", label: "Any Cuisine" },
  { value: "italian", label: "Italian" },
  { value: "mexican", label: "Mexican" },
  { value: "chinese", label: "Chinese" },
  { value: "japanese", label: "Japanese" },
  { value: "korean", label: "Korean" },
  { value: "thai", label: "Thai" },
  { value: "vietnamese", label: "Vietnamese" },
  { value: "indian", label: "Indian" },
  { value: "mediterranean", label: "Mediterranean" },
  { value: "greek", label: "Greek" },
  { value: "middle eastern", label: "Middle Eastern" },
  { value: "french", label: "French" },
  { value: "spanish", label: "Spanish" },
  { value: "american", label: "American" },
  { value: "southern", label: "Southern US" },
  { value: "cajun", label: "Cajun & Creole" },
  { value: "caribbean", label: "Caribbean" },
  { value: "latin american", label: "Latin American" },
  { value: "african", label: "African" },
  { value: "moroccan", label: "Moroccan" },
  { value: "german", label: "German" },
  { value: "british", label: "British" },
  { value: "eastern european", label: "Eastern European" },
  { value: "scandinavian", label: "Scandinavian" },
];

export const COOKING_METHODS = [
  { value: "all", label: "Any Method" },
  { value: "no-cooking", label: "No Cooking" },
  { value: "stovetop", label: "Stovetop" },
  { value: "oven", label: "Oven" },
  { value: "baking", label: "Baking" },
  { value: "roasting", label: "Roasting" },
  { value: "grilling", label: "Grilling" },
  { value: "frying", label: "Frying" },
  { value: "sautéing", label: "Sautéing" },
  { value: "steaming", label: "Steaming" },
  { value: "boiling", label: "Boiling" },
  { value: "slow-cooker", label: "Slow Cooker" },
  { value: "pressure-cooker", label: "Pressure Cooker" },
  { value: "instant-pot", label: "Instant Pot" },
  { value: "air-fryer", label: "Air Fryer" },
  { value: "microwave", label: "Microwave" },
];

export const DIETARY_FILTERS = [
  { value: "all", label: "Any Diet" },
  { value: "vegetarian", label: "Vegetarian" },
  { value: "vegan", label: "Vegan" },
  { value: "gluten free", label: "Gluten-Free" },
  { value: "dairy free", label: "Dairy-Free" },
  { value: "ketogenic", label: "Keto" },
  { value: "paleo", label: "Paleo" },
  { value: "whole30", label: "Whole30" },
  { value: "low carb", label: "Low Carb" },
  { value: "low fat", label: "Low Fat" },
  { value: "low sodium", label: "Low Sodium" },
  { value: "fodmap friendly", label: "FODMAP Friendly" },
  { value: "pescetarian", label: "Pescetarian" },
];

export const SCALING_OPTIONS = [
  { value: 0.5, label: "0.5x" },
  { value: 1, label: "1.0x" },
  { value: 1.5, label: "1.5x" },
  { value: 2, label: "2.0x" },
];

export const COMMON_STAPLES = [
  "salt",
  "black pepper", 
  "olive oil",
  "extra virgin olive oil",
  "garlic",
  "onions",
  "butter",
  "flour",
  "sugar",
  "brown sugar",
  "eggs",
  "milk",
  "cheese",
  "tomatoes",
  "lemons",
  "rice",
  "pasta",
  "honey",
  "vinegar",
  "soy sauce"
];
