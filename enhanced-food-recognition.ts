import { FoodRecognitionService } from './food-recognition.js';
import type { FoodRecognitionResult } from './food-recognition.js';
import { enhancedOCRService } from './enhanced-ocr-service.js';
import { enhancedAIDatasetService } from './enhanced-ai-dataset-service.js';

export interface EnhancedFoodResult extends FoodRecognitionResult {
  portionEstimate?: {
    amount: number;
    unit: string;
    confidence: number;
  };
  mealType?: 'breakfast' | 'lunch' | 'dinner' | 'snack' | 'dessert';
  dietaryFlags?: string[];
  nutritionAccuracy?: 'high' | 'medium' | 'low';
  recognitionMethods?: string[];
  processingTime?: number;
  visualFeatures?: {
    color: string[];
    texture: string;
    shape: string;
    size: string;
  };
  datasetSource?: string;
}

export interface BatchRecognitionResult {
  results: EnhancedFoodResult[];
  totalProcessingTime: number;
  confidence: number;
  suggestedRecipes?: string[];
}

export class EnhancedFoodRecognitionService extends FoodRecognitionService {
  private ocrService: typeof enhancedOCRService;
  private nutritionDatabase: Map<string, any>;

  constructor() {
    super();
    this.ocrService = enhancedOCRService;
    this.nutritionDatabase = this.initializeNutritionDatabase();
  }

  /**
   * Initialize datasets for enhanced AI recognition
   */
  private async initializeDatasets(): Promise<void> {
    try {
      const stats = enhancedAIDatasetService.getDatasetStats();
      if (stats.epicurious === 0 && stats.nutrition5k === 0) {
        console.log('[Enhanced AI] Initializing datasets...');
        await enhancedAIDatasetService.downloadEpicuriousDataset();
        await enhancedAIDatasetService.downloadNutrition5kDataset();
        
        const newStats = enhancedAIDatasetService.getDatasetStats();
        console.log(`[Enhanced AI] Datasets initialized: ${newStats.epicurious} Epicurious recipes, ${newStats.nutrition5k} Nutrition5k dishes`);
      }
    } catch (error) {
      console.error('[Enhanced AI] Dataset initialization failed:', error);
    }
  }

  /**
   * Enhanced recognition with dataset-powered AI and portion estimation
   */
  async enhancedRecognizeFromImage(imageBase64: string): Promise<EnhancedFoodResult[]> {
    const startTime = Date.now();
    
    // Initialize datasets on first use
    await this.initializeDatasets();
    
    // Try dataset-enhanced recognition first
    const datasetResults = await enhancedAIDatasetService.recognizeWithDatasetEnhancement(imageBase64);
    
    if (datasetResults.length > 0) {
      console.log(`[Enhanced AI] Dataset recognition found ${datasetResults.length} matches`);
      
      const enhancedResults: EnhancedFoodResult[] = datasetResults.map(datasetResult => ({
        confidence: datasetResult.confidenceScore,
        ingredient: datasetResult.ingredient,
        category: this.categorizeFood(datasetResult.ingredient),
        nutrition: this.getEnhancedNutrition(datasetResult.ingredient),
        portionEstimate: {
          amount: datasetResult.portionEstimate.grams,
          unit: 'grams',
          confidence: datasetResult.portionEstimate.confidence
        },
        mealType: this.detectMealType(datasetResult.ingredient),
        dietaryFlags: this.analyzeDietaryRestrictions(datasetResult.ingredient),
        nutritionAccuracy: 'high',
        recognitionMethods: ['dataset_ai', 'visual_features'],
        processingTime: Date.now() - startTime,
        visualFeatures: datasetResult.visualFeatures,
        datasetSource: 'Kaggle_Enhanced'
      }));
      
      return enhancedResults;
    }
    
    // Fallback to original recognition with enhancements
    const basicResults = await this.recognizeFromImage(imageBase64);
    const enhancedResults: EnhancedFoodResult[] = [];
    
    for (const result of basicResults) {
      // Get enhanced nutrition from datasets
      const datasetNutrition = await enhancedAIDatasetService.getNutritionPrediction(
        result.ingredient, 
        100 // default 100g portion
      );
      
      const enhanced: EnhancedFoodResult = {
        ...result,
        portionEstimate: await this.estimatePortion(result.ingredient, imageBase64),
        mealType: this.detectMealType(result.ingredient),
        dietaryFlags: this.analyzeDietaryRestrictions(result.ingredient),
        nutritionAccuracy: datasetNutrition ? 'high' : this.assessNutritionAccuracy(result.ingredient),
        recognitionMethods: ['visual_ai', 'dataset_enhanced'],
        processingTime: Date.now() - startTime,
        datasetSource: datasetNutrition?.source || 'Standard_AI'
      };
      
      // Enhanced nutrition from datasets if available
      if (datasetNutrition) {
        enhanced.nutrition = {
          ...enhanced.nutrition,
          ...datasetNutrition
        };
      }
      
      enhancedResults.push(enhanced);
    }
    
    return enhancedResults;
  }

  /**
   * Process multiple images in batch for pantry scanning
   */
  async batchRecognition(images: string[]): Promise<BatchRecognitionResult> {
    const startTime = Date.now();
    const allResults: EnhancedFoodResult[] = [];
    const recognitionMethods = new Set<string>();

    console.log(`[Enhanced Recognition] Processing batch of ${images.length} images`);

    for (let i = 0; i < images.length; i++) {
      try {
        console.log(`[Enhanced Recognition] Processing image ${i + 1}/${images.length}`);
        const results = await this.enhancedRecognizeFromImage(images[i]);
        
        results.forEach(result => {
          result.recognitionMethods?.forEach(method => recognitionMethods.add(method));
        });
        
        allResults.push(...results);
      } catch (error) {
        console.error(`[Enhanced Recognition] Failed to process image ${i + 1}:`, error);
      }
    }

    // Remove duplicates and merge confidence scores
    const uniqueResults = this.deduplicateResults(allResults);
    
    // Generate recipe suggestions based on detected ingredients
    const suggestedRecipes = await this.generateRecipeSuggestions(uniqueResults);

    const totalProcessingTime = Date.now() - startTime;
    const avgConfidence = uniqueResults.reduce((sum, r) => sum + r.confidence, 0) / uniqueResults.length;

    return {
      results: uniqueResults,
      totalProcessingTime,
      confidence: avgConfidence,
      suggestedRecipes
    };
  }

  /**
   * OCR + AI recognition combo for recipe photos and ingredient lists
   */
  async recognizeFromRecipePhoto(imageFile: any): Promise<{
    extractedText: string;
    recognizedIngredients: EnhancedFoodResult[];
    structuredRecipe?: {
      title?: string;
      ingredients: string[];
      instructions: string[];
    };
  }> {
    try {
      // Extract text using OCR
      const extractedText = await this.ocrService.extractTextFromFile(imageFile);
      console.log('[Enhanced Recognition] Extracted text length:', extractedText.length);

      // Parse ingredients from text
      const ingredientNames = this.parseIngredientsFromText(extractedText);
      
      // Recognize each ingredient with enhanced data
      const recognizedIngredients: EnhancedFoodResult[] = [];
      
      for (const ingredient of ingredientNames) {
        const enhancedResult: EnhancedFoodResult = {
          confidence: 0.8, // High confidence for text-based recognition
          ingredient: ingredient.toLowerCase(),
          category: (this as any).categorizeFood(ingredient),
          nutrition: this.getEnhancedNutrition(ingredient),
          recognitionMethods: ['ocr_text'],
          nutritionAccuracy: 'high',
          dietaryFlags: this.analyzeDietaryRestrictions(ingredient)
        };
        
        recognizedIngredients.push(enhancedResult);
      }

      // Try to structure the recipe if it looks like one
      const structuredRecipe = this.parseStructuredRecipe(extractedText);

      return {
        extractedText,
        recognizedIngredients,
        structuredRecipe
      };
    } catch (error) {
      console.error('[Enhanced Recognition] Recipe photo recognition failed:', error);
      throw error;
    }
  }

  /**
   * Smart ingredient validation with confidence scoring
   */
  async validateAndEnhanceIngredients(ingredients: string[]): Promise<EnhancedFoodResult[]> {
    const results: EnhancedFoodResult[] = [];
    
    for (const ingredient of ingredients) {
      const validatedIngredient = await this.validateIngredient(ingredient);
      if (validatedIngredient) {
        results.push(validatedIngredient);
      }
    }
    
    return results;
  }

  // Private helper methods

  private async estimatePortion(ingredient: string, imageBase64: string): Promise<{
    amount: number;
    unit: string;
    confidence: number;
  }> {
    // Basic portion estimation based on common serving sizes
    const portionData = {
      'apple': { amount: 1, unit: 'medium', confidence: 0.7 },
      'banana': { amount: 1, unit: 'medium', confidence: 0.7 },
      'chicken breast': { amount: 150, unit: 'grams', confidence: 0.6 },
      'bread': { amount: 2, unit: 'slices', confidence: 0.5 },
      'rice': { amount: 100, unit: 'grams', confidence: 0.5 }
    };

    const baseIngredient = ingredient.toLowerCase().split(' ')[0];
    return portionData[baseIngredient] || { amount: 1, unit: 'serving', confidence: 0.3 };
  }

  private detectMealType(ingredient: string): 'breakfast' | 'lunch' | 'dinner' | 'snack' | 'dessert' {
    const breakfastItems = ['egg', 'cereal', 'toast', 'bacon', 'pancake', 'waffle', 'yogurt'];
    const dessertItems = ['cake', 'cookie', 'ice cream', 'chocolate', 'candy', 'pie'];
    const snackItems = ['apple', 'banana', 'nuts', 'crackers', 'chips'];
    
    const lowerIngredient = ingredient.toLowerCase();
    
    if (breakfastItems.some(item => lowerIngredient.includes(item))) return 'breakfast';
    if (dessertItems.some(item => lowerIngredient.includes(item))) return 'dessert';
    if (snackItems.some(item => lowerIngredient.includes(item))) return 'snack';
    
    return 'lunch'; // Default for main ingredients
  }

  private analyzeDietaryRestrictions(ingredient: string): string[] {
    const flags: string[] = [];
    const lowerIngredient = ingredient.toLowerCase();
    
    // Vegan/Vegetarian analysis
    const animalProducts = ['chicken', 'beef', 'pork', 'fish', 'egg', 'milk', 'cheese', 'butter'];
    if (animalProducts.some(item => lowerIngredient.includes(item))) {
      flags.push('contains_animal_products');
    } else {
      flags.push('vegan_friendly');
    }
    
    // Gluten analysis
    const glutenItems = ['wheat', 'bread', 'pasta', 'flour', 'barley', 'rye'];
    if (glutenItems.some(item => lowerIngredient.includes(item))) {
      flags.push('contains_gluten');
    } else {
      flags.push('gluten_free');
    }
    
    // Dairy analysis
    const dairyItems = ['milk', 'cheese', 'yogurt', 'butter', 'cream'];
    if (dairyItems.some(item => lowerIngredient.includes(item))) {
      flags.push('contains_dairy');
    } else {
      flags.push('dairy_free');
    }
    
    return flags;
  }

  private assessNutritionAccuracy(ingredient: string): 'high' | 'medium' | 'low' {
    // Check if we have detailed nutrition data for this ingredient
    if (this.nutritionDatabase.has(ingredient.toLowerCase())) {
      return 'high';
    }
    
    // Common ingredients we can estimate well
    const commonIngredients = ['apple', 'banana', 'chicken', 'rice', 'bread'];
    if (commonIngredients.includes(ingredient.toLowerCase())) {
      return 'medium';
    }
    
    return 'low';
  }

  private parseIngredientsFromText(text: string): string[] {
    const lines = text.split('\n');
    const ingredients: string[] = [];
    
    for (const line of lines) {
      const trimmedLine = line.trim();
      
      // Skip empty lines and non-ingredient lines
      if (!trimmedLine || trimmedLine.length < 3) continue;
      if (trimmedLine.match(/^(instruction|step|method|preparation)/i)) break;
      
      // Look for ingredient patterns
      const ingredientMatch = trimmedLine.match(/^\d*\.?\s*(.+)/);
      if (ingredientMatch) {
        let ingredient = ingredientMatch[1];
        
        // Clean up common measurement patterns
        ingredient = ingredient.replace(/^\d+\s*(cup|cups|tbsp|tsp|oz|lb|kg|g|ml|liter)s?\s+/, '');
        ingredient = ingredient.replace(/^(a|an|the)\s+/i, '');
        ingredient = ingredient.replace(/,.*$/, ''); // Remove everything after comma
        
        if (ingredient.length > 2) {
          ingredients.push(ingredient.trim());
        }
      }
    }
    
    return ingredients.slice(0, 20); // Limit to reasonable number
  }

  private parseStructuredRecipe(text: string): {
    title?: string;
    ingredients: string[];
    instructions: string[];
  } | undefined {
    const lines = text.split('\n').map(line => line.trim()).filter(line => line.length > 0);
    
    if (lines.length < 5) return undefined; // Too short to be a recipe
    
    const title = lines[0]; // First line is usually the title
    const ingredients: string[] = [];
    const instructions: string[] = [];
    
    let currentSection: 'ingredients' | 'instructions' | 'unknown' = 'unknown';
    
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i];
      
      // Detect section headers
      if (line.match(/^(ingredients?|what you need)/i)) {
        currentSection = 'ingredients';
        continue;
      }
      if (line.match(/^(instructions?|directions?|method|steps?)/i)) {
        currentSection = 'instructions';
        continue;
      }
      
      // Auto-detect based on patterns
      if (currentSection === 'unknown') {
        if (line.match(/^\d+\.\s/) || line.match(/^step\s*\d+/i)) {
          currentSection = 'instructions';
        } else if (line.match(/^\d*\s*(cup|tbsp|tsp|oz|lb)/i)) {
          currentSection = 'ingredients';
        }
      }
      
      // Add to appropriate section
      if (currentSection === 'ingredients' && !line.match(/^\d+\.\s/)) {
        ingredients.push(line);
      } else if (currentSection === 'instructions') {
        instructions.push(line);
      }
    }
    
    if (ingredients.length > 0 || instructions.length > 0) {
      return { title, ingredients, instructions };
    }
    
    return undefined;
  }

  private async validateIngredient(ingredient: string): Promise<EnhancedFoodResult | null> {
    const cleanIngredient = ingredient.toLowerCase().trim();
    
    // Skip obviously non-food items
    const nonFoodWords = ['recipe', 'serves', 'minutes', 'hours', 'step', 'instruction'];
    if (nonFoodWords.some(word => cleanIngredient.includes(word))) {
      return null;
    }
    
    if (cleanIngredient.length < 2) return null;
    
    return {
      confidence: 0.8,
      ingredient: cleanIngredient,
      category: (this as any).categorizeFood(cleanIngredient),
      nutrition: this.getEnhancedNutrition(cleanIngredient),
      nutritionAccuracy: this.assessNutritionAccuracy(cleanIngredient),
      dietaryFlags: this.analyzeDietaryRestrictions(cleanIngredient),
      recognitionMethods: ['text_validation']
    };
  }

  private deduplicateResults(results: EnhancedFoodResult[]): EnhancedFoodResult[] {
    const uniqueMap = new Map<string, EnhancedFoodResult>();
    
    for (const result of results) {
      const key = result.ingredient.toLowerCase();
      const existing = uniqueMap.get(key);
      
      if (!existing || result.confidence > existing.confidence) {
        uniqueMap.set(key, result);
      }
    }
    
    return Array.from(uniqueMap.values());
  }

  private async generateRecipeSuggestions(ingredients: EnhancedFoodResult[]): Promise<string[]> {
    // Basic recipe suggestions based on detected ingredients
    const ingredientNames = ingredients.map(i => i.ingredient);
    
    const suggestions: string[] = [];
    
    // Check for common ingredient combinations
    if (ingredientNames.includes('chicken') && ingredientNames.includes('rice')) {
      suggestions.push('Chicken and Rice Bowl');
    }
    if (ingredientNames.includes('tomato') && ingredientNames.includes('pasta')) {
      suggestions.push('Pasta with Tomato Sauce');
    }
    if (ingredientNames.includes('egg') && ingredientNames.includes('cheese')) {
      suggestions.push('Cheese Omelet');
    }
    
    return suggestions.slice(0, 3);
  }

  private getEnhancedNutrition(ingredient: string): any {
    // Enhanced nutrition lookup with more detailed data
    const enhancedNutrition = this.nutritionDatabase.get(ingredient.toLowerCase()) || (this as any).getBasicNutrition(ingredient);
    
    // Add additional calculated fields
    return {
      ...enhancedNutrition,
      lastUpdated: new Date().toISOString(),
      source: this.nutritionDatabase.has(ingredient.toLowerCase()) ? 'database' : 'estimated'
    };
  }

  private initializeNutritionDatabase(): Map<string, any> {
    const db = new Map();
    
    // Add common high-accuracy nutrition data
    db.set('apple', {
      calories: 52,
      protein: 0.3,
      carbohydrates: 14,
      fiber: 2.4,
      sugar: 10,
      fat: 0.2,
      vitamin_c: 4.6,
      potassium: 107
    });
    
    db.set('banana', {
      calories: 89,
      protein: 1.1,
      carbohydrates: 23,
      fiber: 2.6,
      sugar: 12,
      fat: 0.3,
      vitamin_b6: 0.4,
      potassium: 358
    });
    
    db.set('chicken breast', {
      calories: 165,
      protein: 31,
      carbohydrates: 0,
      fat: 3.6,
      niacin: 14.8,
      phosphorus: 228,
      selenium: 27.6
    });
    
    return db;
  }
}