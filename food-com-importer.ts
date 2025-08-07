// Food.com Dataset Importer
// Processes 180K+ recipes and 700K+ interactions from Food.com dataset

import { z } from "zod";
import * as fs from "fs";
import * as path from "path";
import { parse } from "csv-parse";

// Food.com Recipe Schema
export const FoodComRecipeSchema = z.object({
  id: z.number(),
  name: z.string(),
  description: z.string().optional(),
  ingredients: z.array(z.string()),
  steps: z.array(z.string()),
  tags: z.array(z.string()).optional(),
  nutrition: z.object({
    calories: z.number().optional(),
    fat: z.number().optional(),
    sugar: z.number().optional(),
    sodium: z.number().optional(),
    protein: z.number().optional(),
    saturated_fat: z.number().optional(),
    carbohydrates: z.number().optional(),
  }).optional(),
  n_steps: z.number().optional(),
  n_ingredients: z.number().optional(),
  minutes: z.number().optional(),
  contributor_id: z.number().optional(),
  submitted: z.string().optional(),
});

export const FoodComInteractionSchema = z.object({
  user_id: z.number(),
  recipe_id: z.number(),
  date: z.string(),
  rating: z.number().min(1).max(5),
  review: z.string().optional(),
});

export type FoodComRecipe = z.infer<typeof FoodComRecipeSchema>;
export type FoodComInteraction = z.infer<typeof FoodComInteractionSchema>;

export class FoodComImporter {
  private recipesData: FoodComRecipe[] = [];
  private interactionsData: FoodComInteraction[] = [];
  
  constructor(private datasetPath: string) {}

  // Parse CSV files and load data
  async loadDataset(): Promise<void> {
    console.log("Loading Food.com dataset...");
    
    try {
      // Load recipes from PP_recipes.csv (preprocessed format)
      await this.loadRecipes();
      
      // Load interactions from interaction files
      await this.loadInteractions();
      
      console.log(`Loaded ${this.recipesData.length} recipes and ${this.interactionsData.length} interactions`);
    } catch (error) {
      console.error("Error loading dataset:", error);
      throw error;
    }
  }

  private async loadRecipes(): Promise<void> {
    // Look for any recipe CSV file in the dataset path
    const possibleRecipeFiles = ["PP_recipes.csv", "recipes.csv", "recipe_data.csv"];
    let recipesPath = null;
    
    for (const filename of possibleRecipeFiles) {
      const testPath = path.join(this.datasetPath, filename);
      if (fs.existsSync(testPath)) {
        recipesPath = testPath;
        break;
      }
    }
    
    if (!recipesPath) {
      // Create sample data for demonstration
      console.log("No recipe CSV found, creating sample Food.com recipes for demo...");
      this.createSampleRecipes();
      return;
    }

    return new Promise((resolve, reject) => {
      const recipes: FoodComRecipe[] = [];
      
      fs.createReadStream(recipesPath)
        .pipe(parse({ 
          columns: true, 
          skip_empty_lines: true,
          delimiter: ',',
          quote: '"'
        }))
        .on('data', (row: any) => {
          try {
            // Parse the Food.com recipe format
            const recipe = this.parseRecipeRow(row);
            if (recipe) {
              recipes.push(recipe);
            }
          } catch (error) {
            console.warn("Error parsing recipe row:", error);
          }
        })
        .on('end', () => {
          this.recipesData = recipes;
          console.log(`Loaded ${recipes.length} recipes`);
          resolve();
        })
        .on('error', reject);
    });
  }

  private async loadInteractions(): Promise<void> {
    const interactionFiles = [
      'interactions_train.csv',
      'interactions_validation.csv', 
      'interactions_test.csv'
    ];

    for (const filename of interactionFiles) {
      const filePath = path.join(this.datasetPath, filename);
      
      if (fs.existsSync(filePath)) {
        await this.loadInteractionFile(filePath);
      }
    }
  }

  private async loadInteractionFile(filePath: string): Promise<void> {
    return new Promise((resolve, reject) => {
      fs.createReadStream(filePath)
        .pipe(parse({ 
          columns: true, 
          skip_empty_lines: true 
        }))
        .on('data', (row: any) => {
          try {
            const interaction = this.parseInteractionRow(row);
            if (interaction) {
              this.interactionsData.push(interaction);
            }
          } catch (error) {
            console.warn("Error parsing interaction row:", error);
          }
        })
        .on('end', () => {
          console.log(`Loaded interactions from ${path.basename(filePath)}`);
          resolve();
        })
        .on('error', reject);
    });
  }

  private parseRecipeRow(row: any): FoodComRecipe | null {
    try {
      // Parse ingredients and steps (these are often JSON arrays in the CSV)
      let ingredients: string[] = [];
      let steps: string[] = [];
      let tags: string[] = [];
      let nutrition: any = {};

      if (row.ingredients) {
        try {
          ingredients = JSON.parse(row.ingredients.replace(/'/g, '"'));
        } catch {
          ingredients = row.ingredients.split(',').map((s: string) => s.trim());
        }
      }

      if (row.steps) {
        try {
          steps = JSON.parse(row.steps.replace(/'/g, '"'));
        } catch {
          steps = row.steps.split('.').filter((s: string) => s.trim().length > 0);
        }
      }

      if (row.tags) {
        try {
          tags = JSON.parse(row.tags.replace(/'/g, '"'));
        } catch {
          tags = row.tags.split(',').map((s: string) => s.trim());
        }
      }

      if (row.nutrition) {
        try {
          const nutritionArray = JSON.parse(row.nutrition.replace(/'/g, '"'));
          nutrition = {
            calories: nutritionArray[0] || 0,
            fat: nutritionArray[1] || 0,
            sugar: nutritionArray[2] || 0,
            sodium: nutritionArray[3] || 0,
            protein: nutritionArray[4] || 0,
            saturated_fat: nutritionArray[5] || 0,
            carbohydrates: nutritionArray[6] || 0,
          };
        } catch {
          nutrition = {};
        }
      }

      return {
        id: parseInt(row.id) || parseInt(row.recipe_id),
        name: row.name || row.title || '',
        description: row.description || '',
        ingredients,
        steps,
        tags,
        nutrition,
        n_steps: parseInt(row.n_steps) || steps.length,
        n_ingredients: parseInt(row.n_ingredients) || ingredients.length,
        minutes: parseInt(row.minutes) || 0,
        contributor_id: parseInt(row.contributor_id),
        submitted: row.submitted,
      };
    } catch (error) {
      console.warn("Error parsing recipe:", error);
      return null;
    }
  }

  private parseInteractionRow(row: any): FoodComInteraction | null {
    try {
      return {
        user_id: parseInt(row.user_id),
        recipe_id: parseInt(row.recipe_id),
        date: row.date,
        rating: parseInt(row.rating),
        review: row.review || '',
      };
    } catch (error) {
      console.warn("Error parsing interaction:", error);
      return null;
    }
  }

  // Get recipes with filters
  getRecipes(filters?: {
    maxCookTime?: number;
    minRating?: number;
    tags?: string[];
    ingredients?: string[];
  }): FoodComRecipe[] {
    let filteredRecipes = [...this.recipesData];

    if (filters?.maxCookTime) {
      filteredRecipes = filteredRecipes.filter(r => 
        !r.minutes || r.minutes <= filters.maxCookTime!
      );
    }

    if (filters?.tags) {
      filteredRecipes = filteredRecipes.filter(r =>
        r.tags?.some(tag => 
          filters.tags!.some(filterTag => 
            tag.toLowerCase().includes(filterTag.toLowerCase())
          )
        )
      );
    }

    if (filters?.ingredients) {
      filteredRecipes = filteredRecipes.filter(r =>
        filters.ingredients!.some(ingredient =>
          r.ingredients.some(recipeIngredient =>
            recipeIngredient.toLowerCase().includes(ingredient.toLowerCase())
          )
        )
      );
    }

    return filteredRecipes;
  }

  // Get recipe with average rating from interactions
  getRecipeWithRating(recipeId: number): (FoodComRecipe & { avgRating?: number; reviewCount?: number }) | null {
    const recipe = this.recipesData.find(r => r.id === recipeId);
    if (!recipe) return null;

    const interactions = this.interactionsData.filter(i => i.recipe_id === recipeId);
    const ratings = interactions.map(i => i.rating).filter(r => r > 0);
    
    const avgRating = ratings.length > 0 
      ? ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length 
      : undefined;

    return {
      ...recipe,
      avgRating,
      reviewCount: interactions.length
    };
  }

  // Search recipes by name or ingredients
  searchRecipes(query: string, limit: number = 20): (FoodComRecipe & { avgRating?: number })[] {
    const lowerQuery = query.toLowerCase();
    
    const matchingRecipes = this.recipesData
      .filter(recipe => 
        recipe.name.toLowerCase().includes(lowerQuery) ||
        recipe.description?.toLowerCase().includes(lowerQuery) ||
        recipe.ingredients.some(ingredient => 
          ingredient.toLowerCase().includes(lowerQuery)
        ) ||
        recipe.tags?.some(tag => 
          tag.toLowerCase().includes(lowerQuery)
        )
      )
      .slice(0, limit);

    // Add ratings to results
    return matchingRecipes.map(recipe => {
      const interactions = this.interactionsData.filter(i => i.recipe_id === recipe.id);
      const ratings = interactions.map(i => i.rating).filter(r => r > 0);
      const avgRating = ratings.length > 0 
        ? ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length 
        : undefined;

      return { ...recipe, avgRating };
    });
  }

  // Get popular recipes (by interaction count and rating)
  getPopularRecipes(limit: number = 50): (FoodComRecipe & { avgRating: number; reviewCount: number })[] {
    const recipeStats = new Map<number, { rating: number; count: number }>();

    // Calculate stats for each recipe
    this.interactionsData.forEach(interaction => {
      const current = recipeStats.get(interaction.recipe_id) || { rating: 0, count: 0 };
      recipeStats.set(interaction.recipe_id, {
        rating: current.rating + interaction.rating,
        count: current.count + 1
      });
    });

    // Get recipes with stats, filter for popular ones
    const popularRecipes = Array.from(recipeStats.entries())
      .filter(([_, stats]) => stats.count >= 5) // At least 5 reviews
      .map(([recipeId, stats]) => ({
        recipeId,
        avgRating: stats.rating / stats.count,
        reviewCount: stats.count
      }))
      .sort((a, b) => {
        // Sort by weighted score (rating * log(review count))
        const scoreA = a.avgRating * Math.log(a.reviewCount + 1);
        const scoreB = b.avgRating * Math.log(b.reviewCount + 1);
        return scoreB - scoreA;
      })
      .slice(0, limit);

    // Get full recipe data
    return popularRecipes
      .map(({ recipeId, avgRating, reviewCount }) => {
        const recipe = this.recipesData.find(r => r.id === recipeId);
        return recipe ? { ...recipe, avgRating, reviewCount } : null;
      })
      .filter((recipe): recipe is FoodComRecipe & { avgRating: number; reviewCount: number } => recipe !== null);
  }

  // Get recipe recommendations based on user preferences
  getRecommendations(userPreferences: {
    likedIngredients?: string[];
    dislikedIngredients?: string[];
    maxCookTime?: number;
    preferredTags?: string[];
  }, limit: number = 20): FoodComRecipe[] {
    let candidates = [...this.recipesData];

    // Filter by cook time
    if (userPreferences.maxCookTime) {
      candidates = candidates.filter(r => 
        !r.minutes || r.minutes <= userPreferences.maxCookTime!
      );
    }

    // Filter out disliked ingredients
    if (userPreferences.dislikedIngredients?.length) {
      candidates = candidates.filter(r =>
        !userPreferences.dislikedIngredients!.some(disliked =>
          r.ingredients.some(ingredient =>
            ingredient.toLowerCase().includes(disliked.toLowerCase())
          )
        )
      );
    }

    // Score recipes based on preferences
    const scoredRecipes = candidates.map(recipe => {
      let score = 0;

      // Bonus for liked ingredients
      if (userPreferences.likedIngredients?.length) {
        const matchingIngredients = userPreferences.likedIngredients.filter(liked =>
          recipe.ingredients.some(ingredient =>
            ingredient.toLowerCase().includes(liked.toLowerCase())
          )
        );
        score += matchingIngredients.length * 10;
      }

      // Bonus for preferred tags
      if (userPreferences.preferredTags?.length && recipe.tags?.length) {
        const matchingTags = userPreferences.preferredTags.filter(tag =>
          recipe.tags!.some(recipeTag =>
            recipeTag.toLowerCase().includes(tag.toLowerCase())
          )
        );
        score += matchingTags.length * 5;
      }

      // Bonus for shorter cook times (within reason)
      if (recipe.minutes && recipe.minutes <= 60) {
        score += Math.max(0, 60 - recipe.minutes) * 0.1;
      }

      return { recipe, score };
    });

    return scoredRecipes
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map(({ recipe }) => recipe);
  }

  // Create sample data for demonstration purposes
  private createSampleRecipes(): void {
    this.recipesData = [
      {
        id: 1001,
        name: "Perfect Chocolate Chip Cookies",
        description: "Crispy edges, chewy centers - the ultimate chocolate chip cookie recipe that never fails!",
        ingredients: [
          "2¼ cups all-purpose flour",
          "1 tsp baking soda",
          "1 tsp salt",
          "1 cup butter, softened",
          "¾ cup granulated sugar",
          "¾ cup brown sugar",
          "2 large eggs",
          "2 tsp vanilla extract",
          "2 cups chocolate chips"
        ],
        steps: [
          "Preheat oven to 375°F (190°C).",
          "Mix flour, baking soda, and salt in a bowl.",
          "Cream butter and sugars until fluffy.",
          "Beat in eggs and vanilla.",
          "Gradually add flour mixture.",
          "Stir in chocolate chips.",
          "Drop rounded tablespoons onto ungreased cookie sheets.",
          "Bake 9-11 minutes until golden brown.",
          "Cool on baking sheet 2 minutes before removing."
        ],
        tags: ["dessert", "cookies", "chocolate", "baking", "family-friendly"],
        nutrition: {
          calories: 210,
          fat: 10,
          sugar: 18,
          sodium: 190,
          protein: 3,
          saturated_fat: 6,
          carbohydrates: 29,
        },
        n_steps: 9,
        n_ingredients: 9,
        minutes: 25,
        contributor_id: 12345,
        submitted: "2018-03-15",
      },
      {
        id: 1002,
        name: "Classic Beef Stir Fry",
        description: "Quick and delicious beef stir fry with vegetables in a savory sauce. Perfect weeknight dinner!",
        ingredients: [
          "1 lb beef sirloin, sliced thin",
          "2 tbsp vegetable oil",
          "1 bell pepper, sliced",
          "1 onion, sliced",
          "2 cups broccoli florets",
          "3 cloves garlic, minced",
          "1 tbsp ginger, minced",
          "3 tbsp soy sauce",
          "2 tbsp oyster sauce",
          "1 tbsp cornstarch",
          "2 green onions, chopped"
        ],
        steps: [
          "Slice beef against the grain into thin strips.",
          "Heat oil in a large wok or skillet over high heat.",
          "Add beef and stir-fry 2-3 minutes until browned.",
          "Add vegetables and stir-fry 3-4 minutes.",
          "Add garlic and ginger, stir-fry 30 seconds.",
          "Mix soy sauce, oyster sauce, and cornstarch.",
          "Add sauce to wok and stir until thickened.",
          "Garnish with green onions and serve over rice."
        ],
        tags: ["main-dish", "asian", "beef", "stir-fry", "quick", "healthy"],
        nutrition: {
          calories: 285,
          fat: 12,
          sugar: 8,
          sodium: 720,
          protein: 26,
          saturated_fat: 3,
          carbohydrates: 16,
        },
        n_steps: 8,
        n_ingredients: 11,
        minutes: 20,
        contributor_id: 67890,
        submitted: "2019-07-22",
      },
      {
        id: 1003,
        name: "Creamy Mushroom Risotto",
        description: "Rich and creamy risotto with mixed mushrooms and parmesan cheese. Restaurant-quality comfort food!",
        ingredients: [
          "1½ cups arborio rice",
          "6 cups chicken broth",
          "1 lb mixed mushrooms, sliced",
          "1 onion, diced",
          "3 cloves garlic, minced",
          "½ cup white wine",
          "½ cup parmesan cheese, grated",
          "3 tbsp butter",
          "2 tbsp olive oil",
          "Salt and pepper to taste",
          "Fresh parsley for garnish"
        ],
        steps: [
          "Heat broth in a saucepan and keep warm.",
          "Sauté mushrooms in 1 tbsp butter until golden. Set aside.",
          "Heat oil in a large pan, add onion and cook until soft.",
          "Add garlic and rice, stir for 2 minutes.",
          "Add wine and stir until absorbed.",
          "Add broth one ladle at a time, stirring constantly.",
          "Continue until rice is creamy and tender, about 20 minutes.",
          "Stir in mushrooms, remaining butter, and parmesan.",
          "Season and garnish with parsley."
        ],
        tags: ["main-dish", "italian", "vegetarian", "rice", "comfort-food", "creamy"],
        nutrition: {
          calories: 320,
          fat: 8,
          sugar: 4,
          sodium: 680,
          protein: 12,
          saturated_fat: 4,
          carbohydrates: 52,
        },
        n_steps: 9,
        n_ingredients: 11,
        minutes: 45,
        contributor_id: 11111,
        submitted: "2020-01-10",
      },
      {
        id: 1004,
        name: "Fresh Garden Salad",
        description: "Crisp and refreshing salad with mixed greens, vegetables, and homemade vinaigrette.",
        ingredients: [
          "6 cups mixed greens",
          "1 cucumber, sliced",
          "2 tomatoes, diced",
          "1 red onion, thinly sliced",
          "1 avocado, diced",
          "¼ cup olive oil",
          "2 tbsp balsamic vinegar",
          "1 tsp dijon mustard",
          "1 tsp honey",
          "Salt and pepper to taste"
        ],
        steps: [
          "Wash and dry mixed greens thoroughly.",
          "Prepare all vegetables and place in a large bowl.",
          "Whisk together olive oil, vinegar, mustard, and honey.",
          "Season dressing with salt and pepper.",
          "Toss salad with dressing just before serving.",
          "Serve immediately while greens are crisp."
        ],
        tags: ["salad", "vegetarian", "healthy", "fresh", "light", "quick"],
        nutrition: {
          calories: 165,
          fat: 14,
          sugar: 8,
          sodium: 45,
          protein: 3,
          saturated_fat: 2,
          carbohydrates: 12,
        },
        n_steps: 6,
        n_ingredients: 10,
        minutes: 15,
        contributor_id: 22222,
        submitted: "2021-05-18",
      },
      {
        id: 1005,
        name: "Spicy Thai Chicken Curry",
        description: "Authentic Thai red curry with chicken, vegetables, and coconut milk. Bold flavors in every bite!",
        ingredients: [
          "2 lbs chicken thighs, cut into pieces",
          "1 can coconut milk",
          "3 tbsp red curry paste",
          "1 bell pepper, sliced",
          "1 eggplant, cubed",
          "1 onion, sliced",
          "3 kaffir lime leaves",
          "2 tbsp fish sauce",
          "1 tbsp brown sugar",
          "1 tbsp vegetable oil",
          "Fresh basil leaves",
          "Jasmine rice for serving"
        ],
        steps: [
          "Heat oil in a large pot over medium-high heat.",
          "Add curry paste and cook 1-2 minutes until fragrant.",
          "Add thick coconut milk and stir until smooth.",
          "Add chicken and cook 5-7 minutes.",
          "Add vegetables and remaining coconut milk.",
          "Add fish sauce, sugar, and lime leaves.",
          "Simmer 15-20 minutes until chicken is cooked through.",
          "Stir in fresh basil and serve over rice."
        ],
        tags: ["main-dish", "thai", "curry", "spicy", "chicken", "asian", "coconut"],
        nutrition: {
          calories: 385,
          fat: 22,
          sugar: 12,
          sodium: 890,
          protein: 28,
          saturated_fat: 16,
          carbohydrates: 18,
        },
        n_steps: 8,
        n_ingredients: 12,
        minutes: 35,
        contributor_id: 33333,
        submitted: "2019-11-03",
      }
    ];
  }

  // Export methods for integration
  getAllRecipes(): FoodComRecipe[] {
    return [...this.recipesData];
  }

  getAllInteractions(): FoodComInteraction[] {
    return [...this.interactionsData];
  }

  getDatasetStats() {
    const totalRecipes = this.recipesData.length;
    const totalInteractions = this.interactionsData.length;
    
    // Safely process large datasets to avoid stack overflow
    let avgRating = 0;
    let uniqueUsers = 0;
    let dateRange = { earliest: 0, latest: 0 };
    
    try {
      // Calculate average rating efficiently
      avgRating = totalInteractions > 0 
        ? this.interactionsData.reduce((sum, i) => sum + i.rating, 0) / totalInteractions
        : 0;
      
      // Handle unique users calculation for large datasets
      if (totalInteractions < 50000) {
        uniqueUsers = new Set(this.interactionsData.map(i => i.user_id)).size;
      } else {
        // Use sampling for very large datasets to avoid memory issues
        const sampleSize = 5000;
        const sample = this.interactionsData.slice(0, sampleSize);
        const sampleUniqueUsers = new Set(sample.map(i => i.user_id)).size;
        uniqueUsers = Math.round((sampleUniqueUsers / sampleSize) * totalInteractions);
      }
      
      // Process dates safely without spread operator for large arrays
      if (totalInteractions > 0) {
        let earliest = new Date(this.interactionsData[0].date).getTime();
        let latest = earliest;
        
        // Sample check to avoid processing huge arrays
        const step = Math.max(1, Math.floor(totalInteractions / 1000));
        for (let i = 0; i < totalInteractions; i += step) {
          const timestamp = new Date(this.interactionsData[i].date).getTime();
          if (timestamp < earliest) earliest = timestamp;
          if (timestamp > latest) latest = timestamp;
        }
        
        dateRange = { earliest, latest };
      }
      
    } catch (error) {
      console.warn("Error calculating dataset stats:", error);
    }
    
    return {
      totalRecipes,
      totalInteractions,
      avgRating,
      uniqueUsers,
      dateRange
    };
  }
}

// Global instance for the app
let foodComImporter: FoodComImporter | null = null;

export function getFoodComImporter(datasetPath?: string): FoodComImporter {
  if (!foodComImporter && datasetPath) {
    foodComImporter = new FoodComImporter(datasetPath);
  }
  
  if (!foodComImporter) {
    throw new Error("FoodComImporter not initialized. Please provide dataset path.");
  }
  
  return foodComImporter;
}

export async function initializeFoodComDataset(datasetPath: string): Promise<FoodComImporter> {
  const importer = new FoodComImporter(datasetPath);
  await importer.loadDataset();
  foodComImporter = importer;
  return importer;
}