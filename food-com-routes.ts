// Food.com Dataset API Routes
// Handles 180K+ recipes from Food.com dataset integration

import type { Express } from "express";
import { z } from "zod";
import { getFoodComImporter, initializeFoodComDataset } from "./food-com-importer";
import { db } from "./db";
import { foodComRecipes, foodComInteractions } from "@shared/schema";
import type { FoodComRecipe, InsertFoodComRecipe, InsertFoodComInteraction } from "@shared/schema";
import { eq, sql, desc, asc, and, or, like, inArray } from "drizzle-orm";

const searchSchema = z.object({
  query: z.string().optional(),
  ingredients: z.array(z.string()).optional(),
  tags: z.array(z.string()).optional(),
  maxCookTime: z.number().optional(),
  minRating: z.number().min(1).max(5).optional(),
  limit: z.number().min(1).max(100).default(20),
  offset: z.number().min(0).default(0),
  sortBy: z.enum(['rating', 'cookTime', 'name', 'popularity']).default('rating'),
});

export function registerFoodComRoutes(app: Express) {
  // Initialize Food.com dataset (admin only)
  app.post("/api/admin/foodcom/initialize", async (req, res) => {
    try {
      const { datasetPath } = req.body;
      
      if (!datasetPath) {
        return res.status(400).json({ error: "Dataset path is required" });
      }

      console.log(`Initializing Food.com dataset from: ${datasetPath}`);
      const importer = await initializeFoodComDataset(datasetPath);
      
      // Get dataset statistics
      const stats = importer.getDatasetStats();
      
      res.json({
        message: "Food.com dataset initialized successfully",
        stats
      });
    } catch (error) {
      console.error("Error initializing Food.com dataset:", error);
      res.status(500).json({ error: "Failed to initialize dataset" });
    }
  });

  // Import recipes to database
  app.post("/api/admin/foodcom/import", async (req, res) => {
    try {
      const { batchSize = 1000, maxRecipes = 10000 } = req.body;
      
      const importer = getFoodComImporter();
      const allRecipes = importer.getAllRecipes();
      const allInteractions = importer.getAllInteractions();
      
      console.log(`Importing ${Math.min(maxRecipes, allRecipes.length)} recipes to database...`);
      
      // Calculate ratings for recipes
      const recipeRatings = new Map<number, { totalRating: number; count: number }>();
      
      allInteractions.forEach(interaction => {
        const current = recipeRatings.get(interaction.recipe_id) || { totalRating: 0, count: 0 };
        recipeRatings.set(interaction.recipe_id, {
          totalRating: current.totalRating + interaction.rating,
          count: current.count + 1
        });
      });

      // Import recipes in batches
      const recipesToImport = allRecipes.slice(0, maxRecipes);
      let importedCount = 0;
      
      for (let i = 0; i < recipesToImport.length; i += batchSize) {
        const batch = recipesToImport.slice(i, i + batchSize);
        
        const dbRecipes: InsertFoodComRecipe[] = batch.map(recipe => {
          const ratingData = recipeRatings.get(recipe.id);
          const avgRating = ratingData 
            ? Math.round((ratingData.totalRating / ratingData.count) * 100) 
            : 0;
          
          return {
            id: recipe.id.toString(),
            name: recipe.name,
            description: recipe.description || '',
            ingredients: recipe.ingredients,
            steps: recipe.steps,
            tags: recipe.tags || [],
            nutrition: recipe.nutrition || {},
            nSteps: recipe.n_steps || recipe.steps.length,
            nIngredients: recipe.n_ingredients || recipe.ingredients.length,
            minutes: recipe.minutes || 0,
            contributorId: recipe.contributor_id,
            submitted: recipe.submitted,
            avgRating,
            reviewCount: ratingData?.count || 0,
          };
        });

        await db.insert(foodComRecipes).values(dbRecipes).onConflictDoNothing();
        importedCount += batch.length;
        
        console.log(`Imported ${importedCount}/${recipesToImport.length} recipes`);
      }

      // Import interactions in batches (sample)
      console.log("Importing sample interactions...");
      const interactionsToImport = allInteractions.slice(0, Math.min(50000, allInteractions.length));
      
      for (let i = 0; i < interactionsToImport.length; i += batchSize) {
        const batch = interactionsToImport.slice(i, i + batchSize);
        
        const dbInteractions: InsertFoodComInteraction[] = batch.map(interaction => ({
          userId: interaction.user_id,
          recipeId: interaction.recipe_id.toString(),
          date: interaction.date,
          rating: interaction.rating,
          review: interaction.review || '',
        }));

        await db.insert(foodComInteractions).values(dbInteractions).onConflictDoNothing();
      }

      res.json({
        message: "Food.com data imported successfully",
        imported: {
          recipes: importedCount,
          interactions: Math.min(50000, allInteractions.length)
        }
      });
    } catch (error) {
      console.error("Error importing Food.com data:", error);
      res.status(500).json({ error: "Failed to import data" });
    }
  });

  // Search Food.com recipes
  app.post("/api/foodcom/search", async (req, res) => {
    try {
      const searchParams = searchSchema.parse(req.body);
      
      let query = db.select().from(foodComRecipes);
      const conditions = [];

      // Text search in name and description
      if (searchParams.query) {
        conditions.push(
          or(
            like(foodComRecipes.name, `%${searchParams.query}%`),
            like(foodComRecipes.description, `%${searchParams.query}%`)
          )
        );
      }

      // Ingredient search
      if (searchParams.ingredients && searchParams.ingredients.length > 0) {
        // Search for recipes containing any of the specified ingredients
        const ingredientConditions = searchParams.ingredients.map(ingredient =>
          sql`${foodComRecipes.ingredients} @> ${JSON.stringify([ingredient])}`
        );
        conditions.push(or(...ingredientConditions));
      }

      // Tag search
      if (searchParams.tags && searchParams.tags.length > 0) {
        const tagConditions = searchParams.tags.map(tag =>
          sql`${foodComRecipes.tags} @> ${JSON.stringify([tag])}`
        );
        conditions.push(or(...tagConditions));
      }

      // Cook time filter
      if (searchParams.maxCookTime) {
        conditions.push(
          or(
            eq(foodComRecipes.minutes, 0), // No cook time specified
            sql`${foodComRecipes.minutes} <= ${searchParams.maxCookTime}`
          )
        );
      }

      // Rating filter
      if (searchParams.minRating) {
        conditions.push(
          sql`${foodComRecipes.avgRating} >= ${searchParams.minRating * 100}`
        );
      }

      // Apply conditions
      if (conditions.length > 0) {
        query = query.where(and(...conditions));
      }

      // Apply sorting
      switch (searchParams.sortBy) {
        case 'rating':
          query = query.orderBy(desc(foodComRecipes.avgRating), desc(foodComRecipes.reviewCount));
          break;
        case 'cookTime':
          query = query.orderBy(asc(foodComRecipes.minutes));
          break;
        case 'name':
          query = query.orderBy(asc(foodComRecipes.name));
          break;
        case 'popularity':
          query = query.orderBy(desc(foodComRecipes.reviewCount), desc(foodComRecipes.avgRating));
          break;
      }

      // Apply pagination
      const results = await query
        .limit(searchParams.limit)
        .offset(searchParams.offset);

      // Format results with readable rating
      const formattedResults = results.map(recipe => ({
        ...recipe,
        avgRating: recipe.avgRating ? recipe.avgRating / 100 : null,
        nutrition: recipe.nutrition || {},
        tags: recipe.tags || [],
      }));

      res.json({
        recipes: formattedResults,
        total: results.length,
        hasMore: results.length === searchParams.limit,
      });
    } catch (error) {
      console.error("Error searching Food.com recipes:", error);
      res.status(500).json({ error: "Failed to search recipes" });
    }
  });

  // Get Food.com recipe by ID
  app.get("/api/foodcom/recipes/:id", async (req, res) => {
    try {
      const { id } = req.params;
      
      const [recipe] = await db
        .select()
        .from(foodComRecipes)
        .where(eq(foodComRecipes.id, id));

      if (!recipe) {
        return res.status(404).json({ error: "Recipe not found" });
      }

      // Get recent reviews
      const reviews = await db
        .select()
        .from(foodComInteractions)
        .where(eq(foodComInteractions.recipeId, id))
        .orderBy(desc(foodComInteractions.createdAt))
        .limit(10);

      const formattedRecipe = {
        ...recipe,
        avgRating: recipe.avgRating ? recipe.avgRating / 100 : null,
        nutrition: recipe.nutrition || {},
        tags: recipe.tags || [],
        reviews: reviews.filter(review => review.review && review.review.length > 10),
      };

      res.json(formattedRecipe);
    } catch (error) {
      console.error("Error fetching Food.com recipe:", error);
      res.status(500).json({ error: "Failed to fetch recipe" });
    }
  });

  // Get popular Food.com recipes
  app.get("/api/foodcom/popular", async (req, res) => {
    try {
      const limit = Math.min(parseInt(req.query.limit as string) || 50, 100);
      
      const popularRecipes = await db
        .select()
        .from(foodComRecipes)
        .where(sql`${foodComRecipes.reviewCount} >= 10`)
        .orderBy(
          desc(sql`${foodComRecipes.avgRating} * log(${foodComRecipes.reviewCount} + 1)`),
          desc(foodComRecipes.reviewCount)
        )
        .limit(limit);

      const formattedRecipes = popularRecipes.map(recipe => ({
        ...recipe,
        avgRating: recipe.avgRating ? recipe.avgRating / 100 : null,
        nutrition: recipe.nutrition || {},
        tags: recipe.tags || [],
      }));

      res.json({ recipes: formattedRecipes });
    } catch (error) {
      console.error("Error fetching popular recipes:", error);
      res.status(500).json({ error: "Failed to fetch popular recipes" });
    }
  });

  // Get recipe recommendations based on user ingredients
  app.post("/api/foodcom/recommendations", async (req, res) => {
    try {
      const { ingredients = [], tags = [], maxCookTime, limit = 20 } = req.body;
      
      let query = db.select().from(foodComRecipes);
      const conditions = [];

      // Find recipes that contain user's ingredients
      if (ingredients.length > 0) {
        const ingredientConditions = ingredients.map((ingredient: string) =>
          sql`EXISTS (
            SELECT 1 FROM jsonb_array_elements_text(${foodComRecipes.ingredients}) AS ing
            WHERE ing ILIKE ${'%' + ingredient + '%'}
          )`
        );
        conditions.push(or(...ingredientConditions));
      }

      // Preferred tags
      if (tags.length > 0) {
        const tagConditions = tags.map((tag: string) =>
          sql`${foodComRecipes.tags} @> ${JSON.stringify([tag])}`
        );
        conditions.push(or(...tagConditions));
      }

      // Cook time constraint
      if (maxCookTime) {
        conditions.push(
          or(
            eq(foodComRecipes.minutes, 0),
            sql`${foodComRecipes.minutes} <= ${maxCookTime}`
          )
        );
      }

      // Ensure decent quality (has some reviews and rating)
      conditions.push(sql`${foodComRecipes.reviewCount} >= 3`);
      conditions.push(sql`${foodComRecipes.avgRating} >= 300`); // 3.0 stars

      if (conditions.length > 0) {
        query = query.where(and(...conditions));
      }

      const recommendations = await query
        .orderBy(
          desc(sql`${foodComRecipes.avgRating} * log(${foodComRecipes.reviewCount} + 1)`),
          desc(foodComRecipes.avgRating)
        )
        .limit(limit);

      const formattedRecommendations = recommendations.map(recipe => ({
        ...recipe,
        avgRating: recipe.avgRating ? recipe.avgRating / 100 : null,
        nutrition: recipe.nutrition || {},
        tags: recipe.tags || [],
      }));

      res.json({ recommendations: formattedRecommendations });
    } catch (error) {
      console.error("Error getting recommendations:", error);
      res.status(500).json({ error: "Failed to get recommendations" });
    }
  });

  // Get Food.com dataset statistics
  app.get("/api/foodcom/stats", async (req, res) => {
    try {
      // Database stats
      const [recipeCount] = await db
        .select({ count: sql<number>`count(*)` })
        .from(foodComRecipes);

      const [interactionCount] = await db
        .select({ count: sql<number>`count(*)` })
        .from(foodComInteractions);

      const [avgRatingResult] = await db
        .select({ avgRating: sql<number>`avg(${foodComRecipes.avgRating})` })
        .from(foodComRecipes)
        .where(sql`${foodComRecipes.avgRating} > 0`);

      const topTags = await db.execute(sql`
        SELECT tag, COUNT(*) as count
        FROM food_com_recipes, jsonb_array_elements_text(tags) AS tag
        GROUP BY tag
        ORDER BY count DESC
        LIMIT 20
      `);

      res.json({
        database: {
          totalRecipes: recipeCount?.count || 0,
          totalInteractions: interactionCount?.count || 0,
          avgRating: avgRatingResult?.avgRating ? avgRatingResult.avgRating / 100 : 0,
        },
        topTags: topTags || [],
      });
    } catch (error) {
      console.error("Error fetching stats:", error);
      res.status(500).json({ error: "Failed to fetch statistics" });
    }
  });
}