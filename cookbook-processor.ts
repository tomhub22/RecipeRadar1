import { ObjectStorageService } from "./objectStorage";
import { storage } from "./storage";
import type { UserRecipe, InsertUserRecipe, CookbookUpload, PublicRecipe, InsertPublicRecipe } from "@shared/schema";
import * as EPub from 'epub2';
import JSZip from 'jszip';
import { enhancedOCRService } from './enhanced-ocr-service';

interface ParsedRecipe {
  title: string;
  description?: string;
  ingredients: Array<{
    name: string;
    amount: number;
    unit: string;
    original: string;
  }>;
  instructions: string;
  servings?: number;
  prepTime?: number;
  cookTime?: number;
  totalTime?: number;
  difficulty?: string;
  cuisine?: string;
  mealType?: string;
  dietaryTags?: string[];
}

export class CookbookProcessor {
  private objectStorage: ObjectStorageService;

  constructor() {
    this.objectStorage = new ObjectStorageService();
  }

  // Convert recipe content to optimal format
  async convertRecipeContent(content: string, outputFormat: "json" | "markdown"): Promise<{
    success: boolean;
    data?: string;
    originalCount?: number;
    convertedCount?: number;
    error?: string;
  }> {
    try {
      // Parse recipes from various input formats
      const recipes = await this.parseRecipesFromText(content);
      
      if (recipes.length === 0) {
        return {
          success: false,
          error: "No recipes found in the provided content. Please ensure recipes have clear titles and ingredients."
        };
      }

      let convertedData: string;
      
      if (outputFormat === "json") {
        convertedData = JSON.stringify({ recipes }, null, 2);
      } else { // markdown
        convertedData = this.convertToMarkdown(recipes);
      }

      return {
        success: true,
        data: convertedData,
        originalCount: recipes.length,
        convertedCount: recipes.length
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown conversion error"
      };
    }
  }

  // Enhanced text parsing with better pattern recognition
  private async parseRecipesFromText(content: string): Promise<ParsedRecipe[]> {
    const recipes: ParsedRecipe[] = [];
    const lines = content.split('\n');
    
    let currentRecipe: Partial<ParsedRecipe> | null = null;
    let currentSection: 'title' | 'ingredients' | 'instructions' | 'none' = 'none';
    let ingredientLines: string[] = [];
    let instructionLines: string[] = [];

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      
      if (line === '') continue;

      // Enhanced title detection - multiple patterns
      const titlePatterns = [
        /^#\s+(.+)$/,  // Markdown heading
        /^(.+)$/       // Any standalone line that could be a title
      ];

      let isTitle = false;
      for (const pattern of titlePatterns) {
        const match = line.match(pattern);
        if (match && this.looksLikeRecipeTitle(line)) {
          // Save previous recipe if exists
          if (currentRecipe && currentRecipe.title) {
            this.finalizeRecipe(currentRecipe, ingredientLines, instructionLines, recipes);
          }
          
          // Start new recipe
          currentRecipe = { title: match[1] || line };
          currentSection = 'title';
          ingredientLines = [];
          instructionLines = [];
          isTitle = true;
          break;
        }
      }

      if (isTitle) continue;

      // Section detection
      if (line.match(/^(ingredients?|what you need|shopping list):?$/i)) {
        currentSection = 'ingredients';
        continue;
      }
      
      if (line.match(/^(instructions?|method|directions?|steps?|how to make):?$/i)) {
        currentSection = 'instructions';
        continue;
      }

      // Content collection
      switch (currentSection) {
        case 'ingredients':
          if (this.looksLikeIngredientInText(line)) {
            ingredientLines.push(line);
          }
          break;
        case 'instructions':
          if (this.looksLikeInstruction(line)) {
            instructionLines.push(line);
          }
          break;
      }
    }

    // Finalize last recipe
    if (currentRecipe && currentRecipe.title) {
      this.finalizeRecipe(currentRecipe, ingredientLines, instructionLines, recipes);
    }

    return recipes;
  }

  // Smart recipe title detection
  private looksLikeRecipeTitle(line: string): boolean {
    // Filter out ingredient measurements and instruction fragments
    const badPatterns = [
      /^\d+\s*(cups?|tbsp|tsp|lbs?|oz|grams?|kg|ml|liters?)/i,  // Measurements
      /^(mix|stir|bake|cook|heat|add|pour|season)/i,             // Instructions
      /^(for the|makes|serves|prep time|cook time)/i,            // Metadata
      /^\d+\./,                                                  // Numbered steps
      /^-\s/,                                                    // Bullet points
      /^•\s/                                                     // Bullet points
    ];

    for (const pattern of badPatterns) {
      if (line.match(pattern)) return false;
    }

    // Good indicators
    const goodPatterns = [
      /^[A-Z][a-z]/,                    // Starts with capital letter
      /(cake|soup|salad|pasta|chicken|beef|pork|fish|bread|pie|tart|stew|curry|rice|quinoa|sandwich|burger|pizza)/i
    ];

    for (const pattern of goodPatterns) {
      if (line.match(pattern)) return true;
    }

    return line.length > 5 && line.length < 100; // Reasonable title length
  }

  private looksLikeIngredientInText(line: string): boolean {
    return line.match(/^\d+|^-|^•/) !== null || 
           line.match(/(cups?|tbsp|tsp|lbs?|oz|grams?|kg|ml|liters?)/i) !== null;
  }

  private looksLikeInstruction(line: string): boolean {
    return line.match(/^\d+\./) !== null ||
           line.match(/^(mix|stir|bake|cook|heat|add|pour|season|combine|whisk|beat)/i) !== null ||
           line.length > 20; // Instructions are usually longer
  }

  private finalizeRecipe(
    recipe: Partial<ParsedRecipe>, 
    ingredientLines: string[], 
    instructionLines: string[], 
    recipes: ParsedRecipe[]
  ): void {
    if (!recipe.title) return;

    const parsedIngredients = ingredientLines.map(line => {
      const cleaned = line.replace(/^[-•]\s*/, '').trim();
      return {
        name: cleaned,
        amount: 1,
        unit: "",
        original: cleaned
      };
    });

    const instructions = instructionLines.join(' ').replace(/^\d+\.\s*/gm, '').trim();

    recipes.push({
      title: recipe.title,
      description: recipe.description,
      ingredients: parsedIngredients,
      instructions: instructions || "Instructions not provided",
      servings: 4,
      dietaryTags: []
    });
  }

  private convertToMarkdown(recipes: ParsedRecipe[]): string {
    return recipes.map(recipe => {
      let md = `# ${recipe.title}\n\n`;
      
      if (recipe.description) {
        md += `${recipe.description}\n\n`;
      }
      
      md += `**Servings:** ${recipe.servings || 4}\n\n`;
      
      if (recipe.ingredients.length > 0) {
        md += `## Ingredients\n\n`;
        recipe.ingredients.forEach(ing => {
          md += `- ${ing.original}\n`;
        });
        md += '\n';
      }
      
      if (recipe.instructions) {
        md += `## Instructions\n\n${recipe.instructions}\n\n`;
      }
      
      return md;
    }).join('---\n\n');
  }

  async processCookbookFile(uploadId: string): Promise<void> {
    try {
      const upload = await storage.getCookbookUpload(uploadId);
      if (!upload) {
        throw new Error("Upload not found");
      }
      
      console.log("[PROCESSOR DEBUG] Upload found:", {
        id: upload.id,
        filename: upload.originalName,
        uploadType: upload.uploadType
      });

      await storage.updateCookbookUpload(uploadId, {
        processingStatus: "processing"
      });

      const fileBuffer = await this.objectStorage.getFileBuffer(upload.objectPath);
      const recipes = await this.extractRecipesFromFile(fileBuffer, upload.mimeType, upload.originalName);

      console.log(`Processing ${recipes.length} recipes from ${upload.originalName} for ${upload.uploadType} database...`);
      
      let recipesExtracted = 0;
      for (const parsedRecipe of recipes) {
        try {
          console.log(`Saving recipe "${parsedRecipe.title}" as ${upload.uploadType}`);
          if (upload.uploadType === "public") {
            // Save as public recipe
            const publicRecipe: InsertPublicRecipe = {
              title: parsedRecipe.title,
              description: parsedRecipe.description,
              ingredients: parsedRecipe.ingredients,
              instructions: parsedRecipe.instructions,
              servings: parsedRecipe.servings || 4,
              prepTime: parsedRecipe.prepTime,
              cookTime: parsedRecipe.cookTime,
              totalTime: parsedRecipe.totalTime,
              difficulty: parsedRecipe.difficulty,
              cuisine: parsedRecipe.cuisine,
              mealType: parsedRecipe.mealType,
              dietaryTags: parsedRecipe.dietaryTags || [],
              sourceFile: upload.originalName,
              uploadedBy: upload.userId
            };

            await storage.upsertPublicRecipe(publicRecipe);
          } else {
            // Save as personal user recipe
            const userRecipe: InsertUserRecipe = {
              userId: upload.userId,
              title: parsedRecipe.title,
              description: parsedRecipe.description,
              ingredients: parsedRecipe.ingredients,
              instructions: parsedRecipe.instructions,
              servings: parsedRecipe.servings || 4,
              prepTime: parsedRecipe.prepTime,
              cookTime: parsedRecipe.cookTime,
              totalTime: parsedRecipe.totalTime,
              difficulty: parsedRecipe.difficulty,
              cuisine: parsedRecipe.cuisine,
              mealType: parsedRecipe.mealType,
              dietaryTags: parsedRecipe.dietaryTags || [],
              sourceFile: upload.originalName,
            };

            await storage.upsertUserRecipe(userRecipe);
          }
          
          recipesExtracted++;
        } catch (error) {
          console.error(`Error creating recipe "${parsedRecipe.title}":`, error);
        }
      }

      await storage.updateCookbookUpload(uploadId, {
        processingStatus: "completed",
        recipesExtracted,
        processedAt: new Date()
      });

    } catch (error) {
      console.error("Error processing cookbook:", error);
      await storage.updateCookbookUpload(uploadId, {
        processingStatus: "failed",
        errorMessage: error instanceof Error ? error.message : "Unknown error",
        processedAt: new Date()
      });
    }
  }

  // Process image files using OCR for text extraction
  async processImageWithOCR(
    imageBuffer: Buffer,
    filename: string
  ): Promise<{
    success: boolean;
    extractedText?: string;
    confidence?: number;
    error?: string;
  }> {
    try {
      console.log(`[OCR] Processing image: ${filename}`);
      
      const extractedText = await enhancedOCRService.extractTextFromFile({
        buffer: imageBuffer,
        originalname: filename,
        mimetype: 'image/jpeg',
        size: imageBuffer.length
      } as Express.Multer.File);
      
      if (!extractedText || extractedText.trim().length < 10) {
        return {
          success: false,
          error: 'No meaningful text extracted from image'
        };
      }

      console.log(`[OCR] Successfully extracted ${extractedText.length} characters from ${filename}`);
      
      return {
        success: true,
        extractedText: extractedText,
        confidence: 85 // Enhanced OCR provides high confidence
      };
    } catch (error) {
      console.error('[OCR] Image processing error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown OCR error'
      };
    }
  }

  private async extractRecipesFromFile(fileBuffer: Buffer, mimeType: string, filename: string): Promise<ParsedRecipe[]> {
    // Handle image files with OCR
    if (mimeType.startsWith('image/') || filename.match(/\.(jpg|jpeg|png|gif|bmp|webp)$/i)) {
      console.log(`[OCR] Detected image file: ${filename}, using OCR to extract text`);
      
      const ocrResult = await this.processImageWithOCR(fileBuffer, filename);
      
      if (!ocrResult.success) {
        throw new Error(`OCR failed: ${ocrResult.error}`);
      }
      
      if (!ocrResult.extractedText || ocrResult.extractedText.trim().length < 10) {
        throw new Error('No meaningful text extracted from image. Please ensure the image contains clear recipe text.');
      }
      
      console.log(`[OCR] Processing extracted text (${ocrResult.extractedText.length} chars) for recipes...`);
      return this.parseTextRecipes(ocrResult.extractedText);
    }
    
    // Handle traditional file formats
    if (mimeType === 'application/epub+zip' || filename.endsWith('.epub')) {
      return this.parseEpubFile(fileBuffer);
    } else if (mimeType === 'application/json' || filename.endsWith('.json')) {
      const content = fileBuffer.toString('utf-8');
      return this.parseJsonRecipes(content);
    } else if (mimeType === 'text/plain' || filename.endsWith('.txt') || filename.endsWith('.md')) {
      const content = fileBuffer.toString('utf-8');
      return this.parseTextRecipes(content);
    } else {
      throw new Error(`Unsupported file type: ${mimeType}. Supported formats: EPUB, JSON, TXT, MD, Images (JPG, PNG, etc.)`);
    }
  }

  private parseJsonRecipes(content: string): ParsedRecipe[] {
    try {
      const data = JSON.parse(content);
      console.log('Parsing JSON cookbook data:', {
        isArray: Array.isArray(data),
        hasRecipes: data.recipes ? true : false,
        hasRecipe: data.recipe ? true : false,
        topLevelKeys: typeof data === 'object' ? Object.keys(data) : [],
        dataType: typeof data
      });
      
      // Handle different JSON structures
      if (Array.isArray(data)) {
        console.log(`Found array with ${data.length} items`);
        return data.map((recipe: any) => this.normalizeRecipe(recipe)).filter((r: ParsedRecipe) => r.title && r.title !== 'Untitled Recipe');
      } else if (data.recipes && Array.isArray(data.recipes)) {
        console.log(`Found recipes array with ${data.recipes.length} items`);
        return data.recipes.map((recipe: any) => this.normalizeRecipe(recipe)).filter((r: ParsedRecipe) => r.title && r.title !== 'Untitled Recipe');
      } else if (data.recipe) {
        console.log('Found single recipe object');
        return [this.normalizeRecipe(data.recipe)];
      } else if (typeof data === 'object' && data !== null) {
        // Handle EPUB-converted JSON structures - special handling for fragmented text arrays
        console.log('Processing EPUB-style object with keys:', Object.keys(data));
        
        // Look for array values that might contain fragmented recipe text
        for (const [key, value] of Object.entries(data)) {
          if (Array.isArray(value) && value.length > 5 && typeof value[0] === 'string') {
            console.log(`Found text array "${key}" with ${value.length} text fragments`);
            
            // Reconstruct full text from fragments
            const fullText = value.join(' ');
            console.log(`Reconstructed text length: ${fullText.length} characters`);
            
            // Parse the reconstructed text for recipes
            try {
              const textRecipes = this.parseEpubText(fullText);
              if (textRecipes.length > 0) {
                console.log(`Successfully extracted ${textRecipes.length} recipes from EPUB text`);
                return textRecipes;
              }
            } catch (error) {
              console.error('Error parsing EPUB text:', error);
            }
          }
        }
        
        // Fallback: Try standard parsing approaches
        const possibleRecipes = [];
        
        // Check for common EPUB conversion patterns
        if (data.content || data.body || data.text || data.chapters) {
          const textContent = data.content || data.body || data.text || '';
          if (typeof textContent === 'string') {
            return this.parseTextRecipes(textContent);
          }
        }
        
        console.log('No EPUB text arrays found, treating as single recipe');
        return [this.normalizeRecipe(data)];
      } else {
        console.log('Treating data as single recipe');
        return [this.normalizeRecipe(data)];
      }
    } catch (error) {
      console.error('JSON parsing error:', error);
      throw new Error("Invalid JSON format");
    }
  }

  private parseTextRecipes(content: string): ParsedRecipe[] {
    const recipes: ParsedRecipe[] = [];
    
    // Split by common recipe separators
    const recipeBlocks = content.split(/\n\s*#{1,3}\s*|\n\s*-{3,}\s*|\n\s*={3,}\s*|\n\s*Recipe\s*\d*[:\s]*\s*/i);
    
    for (const block of recipeBlocks) {
      if (block.trim().length < 50) continue; // Skip very short blocks
      
      const recipe = this.parseTextRecipe(block.trim());
      if (recipe) {
        recipes.push(recipe);
      }
    }
    
    return recipes;
  }

  private parseEpubText(text: string): ParsedRecipe[] {
    const recipes: ParsedRecipe[] = [];
    
    console.log(`Parsing EPUB text of ${text.length} characters`);
    
    // Clean up the text and split into potential recipe sections
    const cleanText = text
      .replace(/\s+/g, ' ')
      .replace(/([.!?])\s*([A-Z])/g, '$1\n\n$2')
      .trim();
    
    // Look for recipe patterns: "Recipe Name serves X" followed by ingredients and instructions
    const recipePattern = /([A-Za-z][A-Za-z\s,''-]{10,80}?)\s+serves?\s+(\d+)([^]*?)(?=(?:[A-Za-z][A-Za-z\s,''-]{10,80}?\s+serves?\s+\d+)|$)/gi;
    
    let match;
    while ((match = recipePattern.exec(cleanText)) !== null) {
      const [fullMatch, title, servings, content] = match;
      
      if (title && content && content.length > 50) {
        console.log(`Found structured recipe: "${title.trim()}" (serves ${servings})`);
        
        // Parse the content to extract ingredients and instructions
        const lines = content.split(/\n+/).map(line => line.trim()).filter(line => line.length > 0);
        
        const ingredients: string[] = [];
        const instructions: string[] = [];
        let currentMode = 'ingredients'; // Start assuming ingredients come first
        
        for (const line of lines) {
          // Skip very short lines or obvious non-content
          if (line.length < 3 || line.match(/^(page|chapter|\d+\s*$)/i)) continue;
          
          // Check if this looks like an ingredient
          const isIngredient = line.match(/^\d+\s*(g|kg|ml|l|tsp|tbsp|tablespoons?|teaspoons?|cups?|oz|lb|cloves?|medium|large|small)/i) ||
                              line.match(/^(A|An|The)?\s*(small|medium|large)?\s*(bunch|handful|pinch|dash|knob|splash)/i) ||
                              line.match(/^[A-Z][a-z]+\s*(and|or|with)?\s*[a-z]/);
          
          // Check if this looks like an instruction
          const isInstruction = line.match(/^\d+\./) ||
                               line.match(/^(Mix|Stir|Add|Pour|Heat|Cook|Bake|Fry|Grill|Season|Combine|Whisk|Beat|Serve|Garnish)/i) ||
                               (line.length > 30 && line.includes(' and '));
          
          if (isIngredient && !isInstruction && ingredients.length < 15) {
            ingredients.push(line);
          } else if (isInstruction || (line.length > 20 && currentMode === 'instructions')) {
            currentMode = 'instructions';
            instructions.push(line);
          } else if (ingredients.length === 0 && line.length < 100) {
            // If we haven't found ingredients yet, this might be one
            ingredients.push(line);
          } else if (ingredients.length > 0) {
            // We have ingredients, so this is probably an instruction
            currentMode = 'instructions';
            instructions.push(line);
          }
        }
        
        // Only add if we found reasonable content
        if (ingredients.length >= 2 || instructions.length >= 1) {
          recipes.push({
            title: title.trim(),
            description: '',
            ingredients: ingredients.map(ing => ({
              name: ing.replace(/^\d+\s*[a-z]*\s*/i, '').trim(),
              amount: 1,
              unit: '',
              original: ing.trim()
            })),
            instructions: instructions.join('\n\n'),
            servings: parseInt(servings) || 4,
            prepTime: undefined,
            cookTime: undefined,
            totalTime: undefined,
            difficulty: undefined,
            cuisine: undefined,
            mealType: undefined,
            dietaryTags: []
          });
        }
      }
    }
    
    // If no structured recipes found, try a different approach
    if (recipes.length === 0) {
      console.log('No "serves X" patterns found, trying alternative extraction');
      
      // Look for recipe titles that are likely standalone
      const titlePattern = /^([A-Z][a-z]+(?:\s+[a-z]+)*(?:\s+[A-Z][a-z]+)*(?:\s+(?:salad|soup|pasta|baked|roast|grilled|fried|pie|cake|bread|stew|curry|risotto|tart|potatoes|dressing|chicken|beef|pork|fish))[a-z\s]*?)$/gm;
      
      const foundTitles = new Set<string>();
      let titleMatch;
      
      while ((titleMatch = titlePattern.exec(text)) !== null && recipes.length < 20) {
        const title = titleMatch[1].trim();
        
        if (title.length > 10 && title.length < 60 && 
            !title.match(/^\d+|^(The|A|An)\s+A-Z|^Introduction|^Contents|^Index/) &&
            !foundTitles.has(title.toLowerCase())) {
          
          foundTitles.add(title.toLowerCase());
          console.log(`Found potential recipe title: "${title}"`);
          
          recipes.push({
            title: title,
            description: 'Recipe extracted from cookbook - full details available in original text',
            ingredients: [{ 
              name: 'See original cookbook for ingredient list', 
              amount: 1, 
              unit: '', 
              original: 'Ingredient details in original text' 
            }],
            instructions: 'Please refer to the original cookbook for complete cooking instructions.',
            servings: 4,
            prepTime: undefined,
            cookTime: undefined,
            totalTime: undefined,
            difficulty: undefined,
            cuisine: undefined,
            mealType: undefined,
            dietaryTags: []
          });
        }
      }
    }
    
    console.log(`Extracted ${recipes.length} recipes from EPUB`);
    return recipes.slice(0, 50); // Limit to prevent database overflow
  }

  private async parseEpubFile(fileBuffer: Buffer): Promise<ParsedRecipe[]> {
    try {
      console.log('Processing EPUB file...');
      
      // Create a temporary buffer-based EPUB parser
      const zip = await JSZip.loadAsync(fileBuffer);
      
      // Find all HTML files in the EPUB (prioritize content files)
      const htmlFiles: string[] = [];
      const contentFiles: string[] = [];
      
      zip.forEach((relativePath, file) => {
        if (relativePath.endsWith('.html') || relativePath.endsWith('.xhtml')) {
          // Prioritize main content files over navigation/metadata
          if (relativePath.includes('content') || relativePath.includes('chapter') || 
              relativePath.includes('part') || !relativePath.includes('nav') && 
              !relativePath.includes('toc') && !relativePath.includes('cover')) {
            contentFiles.push(relativePath);
          } else {
            htmlFiles.push(relativePath);
          }
        }
      });
      
      // Use content files first, then other HTML files
      const allHtmlFiles = [...contentFiles, ...htmlFiles];
      
      console.log(`Found ${allHtmlFiles.length} HTML files in EPUB (${contentFiles.length} content files)`);
      
      // Extract text content from all HTML files
      let fullText = '';
      for (const htmlFile of allHtmlFiles) {
        const file = zip.file(htmlFile);
        if (file) {
          const htmlContent = await file.async('string');
          // Strip HTML tags and convert to plain text
          const textContent = htmlContent
            .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
            .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
            .replace(/<[^>]+>/g, '\n')
            .replace(/&nbsp;/g, ' ')
            .replace(/&amp;/g, '&')
            .replace(/&lt;/g, '<')
            .replace(/&gt;/g, '>')
            .replace(/&quot;/g, '"')
            .replace(/&#39;/g, "'")
            .replace(/\n\s*\n/g, '\n\n')
            .trim();
          
          fullText += textContent + '\n\n';
        }
      }
      
      console.log(`Extracted ${fullText.length} characters from EPUB`);
      
      // Parse the extracted text for recipes
      return this.parseEpubText(fullText);
      
    } catch (error) {
      console.error('Error parsing EPUB file:', error);
      throw new Error(`Failed to parse EPUB file: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private parseTextRecipe(text: string): ParsedRecipe | null {
    const lines = text.split('\n').map(line => line.trim()).filter(line => line.length > 0);
    
    if (lines.length < 3) return null;
    
    const title = lines[0].replace(/^#+\s*/, '').replace(/^\*\*/, '').replace(/\*\*$/, '');
    let currentSection = '';
    let ingredients: string[] = [];
    let instructions: string[] = [];
    let description = '';
    
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i];
      
      if (/^(ingredients?|what you need|shopping list):/i.test(line)) {
        currentSection = 'ingredients';
        continue;
      } else if (/^(instructions?|directions?|method|steps?):/i.test(line)) {
        currentSection = 'instructions';
        continue;
      } else if (/^(description|about|summary):/i.test(line)) {
        currentSection = 'description';
        continue;
      }
      
      if (currentSection === 'ingredients') {
        if (this.looksLikeIngredient(line)) {
          ingredients.push(line.replace(/^[-*•]\s*/, ''));
        }
      } else if (currentSection === 'instructions') {
        if (line.length > 10) {
          instructions.push(line.replace(/^\d+\.\s*/, '').replace(/^[-*•]\s*/, ''));
        }
      } else if (currentSection === 'description') {
        description += (description ? ' ' : '') + line;
      } else if (!currentSection && i < 5 && line.length > 20 && !this.looksLikeIngredient(line)) {
        description += (description ? ' ' : '') + line;
      }
    }
    
    if (ingredients.length === 0 || instructions.length === 0) {
      return null;
    }
    
    return {
      title,
      description: description || undefined,
      ingredients: ingredients.map(ing => this.parseIngredient(ing)),
      instructions: instructions.join('\n\n'),
      servings: this.extractServings(text),
      prepTime: this.extractTime(text, /prep\s*time[:\s]*(\d+)/i),
      cookTime: this.extractTime(text, /cook\s*time[:\s]*(\d+)/i),
      totalTime: this.extractTime(text, /total\s*time[:\s]*(\d+)/i),
      cuisine: this.extractCuisine(text),
      difficulty: this.extractDifficulty(text),
      dietaryTags: this.extractDietaryTags(text),
    };
  }

  private looksLikeIngredient(line: string): boolean {
    return /^\s*[-*•]?\s*\d+/.test(line) || 
           /\b(cup|tbsp|tsp|lb|oz|gram|kg|ml|liter|piece|clove|slice|dash|pinch)\b/i.test(line);
  }

  private parseIngredient(ingredientText: string): { name: string; amount: number; unit: string; original: string } {
    const original = ingredientText;
    
    // Extract amount and unit using regex
    const match = ingredientText.match(/^(\d+(?:[.,]\d+)?(?:\s*\/\s*\d+)?)\s*([a-zA-Z]+)?\s+(.+)$/);
    
    if (match) {
      const [, amountStr, unit = '', name] = match;
      let amount = parseFloat(amountStr.replace(',', '.'));
      
      // Handle fractions
      if (amountStr.includes('/')) {
        const [whole, fraction] = amountStr.split('/');
        amount = parseFloat(whole) / parseFloat(fraction);
      }
      
      return {
        name: name.trim(),
        amount,
        unit: unit.toLowerCase(),
        original
      };
    }
    
    // Fallback for ingredients without clear measurements
    return {
      name: ingredientText.replace(/^[-*•]\s*/, '').trim(),
      amount: 1,
      unit: 'piece',
      original
    };
  }

  private extractServings(text: string): number | undefined {
    const match = text.match(/serves?\s*:?\s*(\d+)/i) || text.match(/(\d+)\s*servings?/i);
    return match ? parseInt(match[1]) : undefined;
  }

  private extractTime(text: string, regex: RegExp): number | undefined {
    const match = text.match(regex);
    return match ? parseInt(match[1]) : undefined;
  }

  private extractCuisine(text: string): string | undefined {
    const cuisines = ['italian', 'french', 'chinese', 'japanese', 'mexican', 'indian', 'thai', 'greek', 'american', 'mediterranean'];
    const lowerText = text.toLowerCase();
    
    for (const cuisine of cuisines) {
      if (lowerText.includes(cuisine)) {
        return cuisine;
      }
    }
    return undefined;
  }

  private extractDifficulty(text: string): string | undefined {
    const lowerText = text.toLowerCase();
    if (lowerText.includes('easy') || lowerText.includes('simple')) return 'easy';
    if (lowerText.includes('medium') || lowerText.includes('intermediate')) return 'medium';
    if (lowerText.includes('hard') || lowerText.includes('difficult') || lowerText.includes('advanced')) return 'hard';
    return undefined;
  }

  private extractDietaryTags(text: string): string[] {
    const tags: string[] = [];
    const lowerText = text.toLowerCase();
    
    if (lowerText.includes('vegetarian') && !lowerText.includes('vegan')) tags.push('vegetarian');
    if (lowerText.includes('vegan')) tags.push('vegan');
    if (lowerText.includes('gluten-free') || lowerText.includes('gluten free')) tags.push('gluten-free');
    if (lowerText.includes('dairy-free') || lowerText.includes('dairy free')) tags.push('dairy-free');
    if (lowerText.includes('keto') || lowerText.includes('ketogenic')) tags.push('keto');
    if (lowerText.includes('paleo')) tags.push('paleo');
    if (lowerText.includes('low-carb') || lowerText.includes('low carb')) tags.push('low-carb');
    
    return tags;
  }

  private normalizeRecipe(recipe: any): ParsedRecipe {
    // More aggressive field matching for various cookbook formats, including EPUB conversions
    const title = recipe.title || recipe.name || recipe.recipeName || recipe.recipe_name || 
                  recipe.dish || recipe.dishName || recipe.meal || recipe.heading || 
                  recipe.h1 || recipe.h2 || recipe.h3 || 'Untitled Recipe';
    
    const description = recipe.description || recipe.summary || recipe.about || 
                       recipe.intro || recipe.overview;
    
    let ingredients = recipe.ingredients || recipe.ingredientList || recipe.ingredient_list || 
                     recipe.items || recipe.components || recipe.materials || [];
    
    // Handle string-based ingredient lists (common in EPUB conversions)
    if (typeof ingredients === 'string') {
      ingredients = ingredients.split(/\n|•|·|\*|-/).filter((line: string) => line.trim().length > 0);
    }
    
    // If no ingredients found, try to extract from text content
    if (ingredients.length === 0 && (recipe.content || recipe.text || recipe.body)) {
      const text = recipe.content || recipe.text || recipe.body;
      const ingredientMatch = text.match(/(?:ingredients?|you will need|materials?)[:\s]*\n(.*?)(?:\n\n|instructions?|method|directions?)/i);
      if (ingredientMatch) {
        ingredients = ingredientMatch[1].split(/\n|•|·|\*|-/).filter((line: string) => line.trim().length > 0);
      }
    }
    
    let instructions = recipe.instructions || recipe.directions || recipe.method || 
                      recipe.steps || recipe.preparation || recipe.procedure || 
                      recipe.content || recipe.text || recipe.body || '';
    
    // Handle array-based instructions
    if (Array.isArray(instructions)) {
      instructions = instructions.join('\n\n');
    }
    
    // If no specific instructions found but we have content, try to extract method
    if (!instructions && (recipe.content || recipe.text || recipe.body)) {
      const text = recipe.content || recipe.text || recipe.body;
      const methodMatch = text.match(/(?:instructions?|method|directions?|steps?)[:\s]*\n(.*?)(?:\n\n|$)/i);
      if (methodMatch) {
        instructions = methodMatch[1];
      } else {
        // Use the full text if it seems recipe-like
        if (text.includes('ingredient') || text.includes('cook') || text.includes('bake') || text.includes('mix')) {
          instructions = text;
        }
      }
    }
    
    console.log(`Normalizing recipe: "${title}" with ${ingredients.length} ingredients`);
    
    return {
      title,
      description,
      ingredients: this.normalizeIngredients(ingredients),
      instructions,
      servings: recipe.servings || recipe.serves || recipe.yield || recipe.portions,
      prepTime: recipe.prepTime || recipe.prep_time || recipe.preparationMinutes || recipe.prepMinutes,
      cookTime: recipe.cookTime || recipe.cook_time || recipe.cookingMinutes || recipe.readyInMinutes || recipe.cookMinutes,
      totalTime: recipe.totalTime || recipe.total_time || recipe.totalMinutes,
      difficulty: recipe.difficulty || recipe.level || recipe.skillLevel,
      cuisine: recipe.cuisine || recipe.cuisineType || recipe.origin || recipe.style,
      mealType: recipe.mealType || recipe.dishType || recipe.category || recipe.type || recipe.course,
      dietaryTags: Array.isArray(recipe.dietaryTags) ? recipe.dietaryTags : 
                   Array.isArray(recipe.diets) ? recipe.diets : 
                   Array.isArray(recipe.tags) ? recipe.tags : []
    };
  }

  private normalizeIngredients(ingredients: any[]): Array<{ name: string; amount: number; unit: string; original: string }> {
    return ingredients.map(ing => {
      if (typeof ing === 'string') {
        return this.parseIngredient(ing);
      }
      
      return {
        name: ing.name || ing.ingredient || 'Unknown ingredient',
        amount: parseFloat(ing.amount || ing.quantity || 1),
        unit: ing.unit || ing.measurement || 'piece',
        original: ing.original || `${ing.amount || 1} ${ing.unit || 'piece'} ${ing.name || ing.ingredient}`
      };
    });
  }
}

export const cookbookProcessor = new CookbookProcessor();