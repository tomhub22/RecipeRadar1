import fetch from 'node-fetch';
import FormData from 'form-data';

interface OCRResult {
  text: string;
  confidence: number;
  source: string;
  error?: string;
  processingTime?: number;
}

interface OCRProvider {
  name: string;
  extract: (file: Express.Multer.File) => Promise<OCRResult>;
  enabled: boolean;
  priority: number; // Lower numbers = higher priority
}

class EnhancedOCRService {
  private providers: OCRProvider[] = [];

  constructor() {
    this.initializeProviders();
  }

  private initializeProviders() {
    // OCRSpace API - Primary provider
    this.providers.push({
      name: 'OCRSpace',
      extract: this.extractWithOCRSpace.bind(this),
      enabled: !!process.env.OCRSPACE_API_KEY,
      priority: 1
    });

    // Google Vision API - Secondary provider
    this.providers.push({
      name: 'GoogleVision',
      extract: this.extractWithGoogleVision.bind(this),
      enabled: !!process.env.GOOGLE_VISION_API_KEY,
      priority: 2
    });

    // Azure Computer Vision - Tertiary provider
    this.providers.push({
      name: 'AzureVision',
      extract: this.extractWithAzureVision.bind(this),
      enabled: !!(process.env.AZURE_VISION_KEY && process.env.AZURE_VISION_ENDPOINT),
      priority: 3
    });

    // AWS Textract - Quaternary provider  
    this.providers.push({
      name: 'AWSTextract',
      extract: this.extractWithAWSTextract.bind(this),
      enabled: !!(process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY),
      priority: 4
    });

    // Sort providers by priority
    this.providers.sort((a, b) => a.priority - b.priority);
  }

  // Main extraction method with fallback chain
  async extractTextFromFile(file: Express.Multer.File): Promise<string> {
    const enabledProviders = this.providers.filter(p => p.enabled);
    
    if (enabledProviders.length === 0) {
      throw new Error('No OCR providers are configured. Please set up at least one OCR API key.');
    }

    let lastError: Error | null = null;
    let bestResult: OCRResult | null = null;

    // Try each provider in order of priority
    for (const provider of enabledProviders) {
      try {
        console.log(`Attempting OCR with ${provider.name}...`);
        const startTime = Date.now();
        
        const result = await provider.extract(file);
        result.processingTime = Date.now() - startTime;
        
        console.log(`${provider.name} completed in ${result.processingTime}ms with confidence ${result.confidence}%`);
        
        // If we get a good result (confidence > 70%), use it
        if (result.confidence > 70 && result.text.length > 10) {
          return result.text;
        }
        
        // Keep track of the best result so far
        if (!bestResult || result.confidence > bestResult.confidence) {
          bestResult = result;
        }
        
      } catch (error) {
        console.warn(`${provider.name} failed:`, error);
        lastError = error as Error;
        continue;
      }
    }

    // If we have any result, return the best one
    if (bestResult && bestResult.text.length > 0) {
      console.log(`Using best result from ${bestResult.source} with confidence ${bestResult.confidence}%`);
      return bestResult.text;
    }

    // All providers failed
    throw new Error(`All OCR providers failed. Last error: ${lastError?.message || 'Unknown error'}`);
  }

  // OCRSpace API implementation
  private async extractWithOCRSpace(file: Express.Multer.File): Promise<OCRResult> {
    const apiKey = process.env.OCRSPACE_API_KEY;
    if (!apiKey) {
      throw new Error('OCRSpace API key not configured');
    }

    const formData = new FormData();
    formData.append('file', file.buffer, file.originalname);
    formData.append('apikey', apiKey);
    formData.append('language', 'eng');
    formData.append('isOverlayRequired', 'false');
    formData.append('detectOrientation', 'true');
    formData.append('scale', 'true');
    formData.append('OCREngine', '2'); // Use OCR Engine 2 for better accuracy

    const response = await fetch('https://api.ocr.space/parse/image', {
      method: 'POST',
      body: formData,
      headers: formData.getHeaders()
    });

    if (!response.ok) {
      throw new Error(`OCRSpace API error: ${response.statusText}`);
    }

    const data = await response.json() as any;
    
    if (!data.ParsedResults || data.ParsedResults.length === 0) {
      throw new Error('No text found in image');
    }

    const result = data.ParsedResults[0];
    const confidence = result.TextOverlay?.HasOverlay ? 85 : 75; // Estimate confidence
    
    return {
      text: result.ParsedText || '',
      confidence,
      source: 'OCRSpace'
    };
  }

  // Google Vision API implementation
  private async extractWithGoogleVision(file: Express.Multer.File): Promise<OCRResult> {
    const apiKey = process.env.GOOGLE_VISION_API_KEY;
    if (!apiKey) {
      throw new Error('Google Vision API key not configured');
    }

    const base64Image = file.buffer.toString('base64');
    
    const requestBody = {
      requests: [{
        image: {
          content: base64Image
        },
        features: [{
          type: 'TEXT_DETECTION',
          maxResults: 1
        }]
      }]
    };

    const response = await fetch(`https://vision.googleapis.com/v1/images:annotate?key=${apiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody)
    });

    if (!response.ok) {
      throw new Error(`Google Vision API error: ${response.statusText}`);
    }

    const data = await response.json() as any;
    
    if (!data.responses || !data.responses[0].textAnnotations) {
      throw new Error('No text found in image');
    }

    const textAnnotation = data.responses[0].textAnnotations[0];
    const confidence = Math.round((textAnnotation.confidence || 0.8) * 100);
    
    return {
      text: textAnnotation.description || '',
      confidence,
      source: 'GoogleVision'
    };
  }

  // Azure Computer Vision implementation
  private async extractWithAzureVision(file: Express.Multer.File): Promise<OCRResult> {
    const apiKey = process.env.AZURE_VISION_KEY;
    const endpoint = process.env.AZURE_VISION_ENDPOINT;
    
    if (!apiKey || !endpoint) {
      throw new Error('Azure Vision API credentials not configured');
    }

    const response = await fetch(`${endpoint}/vision/v3.2/ocr`, {
      method: 'POST',
      headers: {
        'Ocp-Apim-Subscription-Key': apiKey,
        'Content-Type': 'application/octet-stream'
      },
      body: file.buffer
    });

    if (!response.ok) {
      throw new Error(`Azure Vision API error: ${response.statusText}`);
    }

    const data = await response.json() as any;
    
    if (!data.regions || data.regions.length === 0) {
      throw new Error('No text found in image');
    }

    let extractedText = '';
    for (const region of data.regions) {
      for (const line of region.lines) {
        const lineText = line.words.map((word: any) => word.text).join(' ');
        extractedText += lineText + '\n';
      }
    }

    return {
      text: extractedText.trim(),
      confidence: 80, // Azure doesn't provide confidence scores
      source: 'AzureVision'
    };
  }

  // AWS Textract implementation
  private async extractWithAWSTextract(file: Express.Multer.File): Promise<OCRResult> {
    // Note: This would require AWS SDK setup
    // For now, return a placeholder that indicates it's not implemented
    throw new Error('AWS Textract implementation requires AWS SDK configuration');
  }

  // Get status of all OCR providers
  getProviderStatus(): { name: string; enabled: boolean; priority: number }[] {
    return this.providers.map(p => ({
      name: p.name,
      enabled: p.enabled,
      priority: p.priority
    }));
  }

  // Test all providers with a sample image
  async testAllProviders(file: Express.Multer.File): Promise<OCRResult[]> {
    const results: OCRResult[] = [];
    
    for (const provider of this.providers.filter(p => p.enabled)) {
      try {
        const result = await provider.extract(file);
        results.push(result);
      } catch (error) {
        results.push({
          text: '',
          confidence: 0,
          source: provider.name,
          error: (error as Error).message
        });
      }
    }
    
    return results;
  }
}

export { EnhancedOCRService };
export const enhancedOCRService = new EnhancedOCRService();