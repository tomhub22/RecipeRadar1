import { useState, useRef } from 'react';
import { Camera, Upload, Loader2, CheckCircle, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { useMutation } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';

interface FoodRecognitionResult {
  confidence: number;
  ingredient: string;
  category?: string;
  nutrition?: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
  };
}

interface FoodRecognitionResponse {
  success: boolean;
  results: FoodRecognitionResult[];
  source: string;
}

interface FoodRecognitionProps {
  onIngredientsDetected: (ingredients: string[]) => void;
}

export function FoodRecognition({ onIngredientsDetected }: FoodRecognitionProps) {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [recognitionResults, setRecognitionResults] = useState<FoodRecognitionResult[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const recognizeFood = useMutation({
    mutationFn: async (imageData: string): Promise<FoodRecognitionResponse> => {
      const response = await fetch('/api/food/recognize', {
        method: 'POST',
        body: JSON.stringify({ image: imageData }),
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        throw new Error('Failed to recognize food');
      }
      
      return response.json();
    },
    onSuccess: (data) => {
      if (data.success && data.results) {
        setRecognitionResults(data.results);
        
        // Extract ingredient names for the recipe search
        const detectedIngredients = data.results
          .filter(result => result.confidence > 0.6) // Use higher confidence threshold for better accuracy
          .map(result => result.ingredient);
        
        if (detectedIngredients.length > 0) {
          onIngredientsDetected(detectedIngredients);
        }
      }
    }
  });

  const handleFileSelection = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please select an image file');
      return;
    }

    // Check file size (limit to 5MB to avoid payload errors)
    if (file.size > 5 * 1024 * 1024) {
      alert('Image too large. Please select an image smaller than 5MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const imageData = e.target?.result as string;
      setSelectedImage(imageData);
      recognizeFood.mutate(imageData);
    };
    reader.readAsDataURL(file);
  };

  const handleCameraCapture = () => {
    if (cameraInputRef.current) {
      cameraInputRef.current.click();
    }
  };

  const handleUploadClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const addIngredientToSearch = (ingredient: string) => {
    onIngredientsDetected([ingredient]);
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Camera className="h-5 w-5" />
          AI Food Recognition
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Image Upload Controls */}
        <div className="flex gap-2 justify-center">
          <Button
            onClick={handleUploadClick}
            variant="outline"
            disabled={recognizeFood.isPending}
            className="flex items-center gap-2"
          >
            <Upload className="h-4 w-4" />
            Upload Photo
          </Button>
          
          <Button
            onClick={handleCameraCapture}
            variant="outline"
            disabled={recognizeFood.isPending}
            className="flex items-center gap-2"
          >
            <Camera className="h-4 w-4" />
            Take Photo
          </Button>
        </div>

        {/* Hidden file inputs */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileSelection}
          className="hidden"
        />
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="user"
          onChange={handleFileSelection}
          className="hidden"
        />

        {/* Selected Image Preview */}
        {selectedImage && (
          <div className="flex justify-center">
            <img
              src={selectedImage}
              alt="Selected food"
              className="max-w-full max-h-64 rounded-lg border"
            />
          </div>
        )}

        {/* Loading State */}
        {recognizeFood.isPending && (
          <Alert>
            <Loader2 className="h-4 w-4 animate-spin" />
            <AlertDescription>
              Analyzing your food image... This may take a moment.
            </AlertDescription>
          </Alert>
        )}

        {/* Error State */}
        {recognizeFood.isError && (
          <Alert variant="destructive">
            <XCircle className="h-4 w-4" />
            <AlertDescription>
              Failed to recognize food in the image. Please try again with a clearer photo.
            </AlertDescription>
          </Alert>
        )}

        {/* Recognition Results */}
        {recognitionResults.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <span className="font-medium">Detected Ingredients:</span>
            </div>
            
            <div className="grid gap-3">
              {recognitionResults.map((result, index) => (
                <Card key={index} className="p-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div>
                        <h4 className="font-medium capitalize">{result.ingredient}</h4>
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Badge variant="secondary">
                            {Math.round(result.confidence * 100)}% confident
                          </Badge>
                          {result.category && (
                            <Badge variant="outline">{result.category}</Badge>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    <Button
                      size="sm"
                      onClick={() => addIngredientToSearch(result.ingredient)}
                      className="shrink-0"
                    >
                      Add to Search
                    </Button>
                  </div>
                  
                  {result.nutrition && (
                    <div className="mt-2 text-xs text-gray-500 grid grid-cols-4 gap-2">
                      <span>Calories: {result.nutrition.calories}</span>
                      <span>Protein: {result.nutrition.protein}g</span>
                      <span>Carbs: {result.nutrition.carbs}g</span>
                      <span>Fat: {result.nutrition.fat}g</span>
                    </div>
                  )}
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Instructions */}
        {!selectedImage && (
          <div className="space-y-3">
            <Alert>
              <Camera className="h-4 w-4" />
              <AlertDescription>
                Take a photo or upload an image of your ingredients. AI will identify them and add them to your recipe search.
                <br />
                <span className="text-xs text-gray-500">Note: On some devices, "Take Photo" may open the file picker. This is normal browser behavior.</span>
              </AlertDescription>
            </Alert>
            
            <Alert>
              <AlertDescription className="text-sm">
                <strong>Current Status:</strong> Multi-API food recognition system active with intelligent fallbacks. 
                Uses USDA FoodData Central (340,000+ foods), Hugging Face AI models, and Open Food Facts database. 
                System automatically detects ingredients with 60%+ confidence for best accuracy.
              </AlertDescription>
            </Alert>
          </div>
        )}
      </CardContent>
    </Card>
  );
}