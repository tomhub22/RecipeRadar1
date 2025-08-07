import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Upload, FileText, Check, AlertCircle, Wine, Plus, Eye, Image } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';

export function WineUpload() {
  const { toast } = useToast();
  const [jsonData, setJsonData] = useState('');
  const [showExample, setShowExample] = useState(false);
  const [extractedText, setExtractedText] = useState('');
  const [uploadMethod, setUploadMethod] = useState<'json' | 'ocr'>('json');

  const uploadMutation = useMutation({
    mutationFn: async (wineData: any) => {
      const response = await apiRequest('/api/wine/upload', 'POST', { wineData });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: 'Upload Successful',
        description: 'Wine pairing data has been added to the database.',
      });
      setJsonData('');
      setExtractedText('');
    },
    onError: (error) => {
      toast({
        title: 'Upload Failed',
        description: 'Please check your JSON format and try again.',
        variant: 'destructive',
      });
    },
  });

  const ocrMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('file', file);
      const response = await apiRequest('/api/wine/extract-text', 'POST', formData);
      return response.json();
    },
    onSuccess: (data) => {
      setExtractedText(data.extractedText);
      toast({
        title: 'Text Extracted',
        description: 'Review and format the extracted text into JSON.',
      });
    },
    onError: (error) => {
      toast({
        title: 'OCR Failed',
        description: 'Could not extract text from the file.',
        variant: 'destructive',
      });
    },
  });

  const handleUpload = () => {
    try {
      const parsedData = JSON.parse(jsonData);
      uploadMutation.mutate(parsedData);
    } catch (error) {
      toast({
        title: 'Invalid JSON',
        description: 'Please check your JSON format.',
        variant: 'destructive',
      });
    }
  };

  const exampleData = {
    "wineToDishes": {
      "malbec": {
        "dishes": [
          "Grilled beef steaks",
          "Argentine empanadas",
          "Barbecued ribs",
          "Blue cheese",
          "Spicy chorizo",
          "Dark chocolate truffles"
        ],
        "description": "Bold red wine from Argentina with intense fruit flavors and smooth tannins."
      },
      "prosecco": {
        "dishes": [
          "Fresh oysters",
          "Prosciutto and melon",
          "Light appetizers",
          "Seafood risotto",
          "Fruit desserts",
          "Cheese and crackers"
        ],
        "description": "Italian sparkling wine that's light, crisp, and perfect for celebrations."
      }
    },
    "dishToWines": {
      "barbecue": ["Malbec", "Zinfandel", "Syrah", "Cabernet Sauvignon"],
      "seafood appetizers": ["Prosecco", "Sauvignon Blanc", "Champagne", "Pinot Grigio"]
    }
  };

  const handleLoadExample = () => {
    setJsonData(JSON.stringify(exampleData, null, 2));
    setShowExample(false);
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (uploadMethod === 'json') {
        const reader = new FileReader();
        reader.onload = (e) => {
          const content = e.target?.result as string;
          setJsonData(content);
        };
        reader.readAsText(file);
      } else {
        // OCR for images and PDFs
        ocrMutation.mutate(file);
      }
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Upload className="h-5 w-5" />
            <span>Upload Wine Pairing Data</span>
          </CardTitle>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Add custom wine and food pairings to expand the database
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Upload Method Selection */}
          <div className="space-y-3">
            <Label>Upload Method</Label>
            <div className="flex space-x-2">
              <Button
                variant={uploadMethod === 'json' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setUploadMethod('json')}
              >
                <FileText className="h-4 w-4 mr-1" />
                JSON File
              </Button>
              <Button
                variant={uploadMethod === 'ocr' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setUploadMethod('ocr')}
              >
                <Eye className="h-4 w-4 mr-1" />
                OCR Text Extraction
              </Button>
            </div>
          </div>

          {/* File Upload */}
          <div>
            <Label htmlFor="file-upload">
              {uploadMethod === 'json' ? 'Upload JSON File' : 'Upload Image/PDF for Text Extraction'}
            </Label>
            <Input
              id="file-upload"
              type="file"
              accept={uploadMethod === 'json' ? '.json' : '.jpg,.jpeg,.png,.pdf,.bmp,.gif'}
              onChange={handleFileUpload}
              className="mt-1"
            />
            {uploadMethod === 'ocr' && (
              <p className="text-xs text-gray-500 mt-1">
                Supports: JPG, PNG, PDF, BMP, GIF
              </p>
            )}
          </div>

          {/* OCR Extracted Text */}
          {uploadMethod === 'ocr' && extractedText && (
            <div>
              <Label htmlFor="extracted-text">Extracted Text</Label>
              <Textarea
                id="extracted-text"
                value={extractedText}
                onChange={(e) => setExtractedText(e.target.value)}
                rows={8}
                className="font-mono text-sm"
                placeholder="Extracted text will appear here..."
              />
              <div className="flex items-center space-x-2 mt-2">
                <Badge variant="secondary">
                  <Image className="h-3 w-3 mr-1" />
                  OCR Extracted
                </Badge>
                <p className="text-xs text-gray-500">
                  Review and format this text into proper JSON structure below
                </p>
              </div>
            </div>
          )}

          {/* JSON Data Input */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <Label htmlFor="json-data">Wine Pairing JSON Data</Label>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowExample(!showExample)}
              >
                <FileText className="h-4 w-4 mr-1" />
                {showExample ? 'Hide' : 'Show'} Example
              </Button>
            </div>
            <Textarea
              id="json-data"
              placeholder="Paste your wine pairing JSON data here..."
              value={jsonData}
              onChange={(e) => setJsonData(e.target.value)}
              rows={12}
              className="font-mono text-sm"
            />
          </div>

          {/* Example Data */}
          {showExample && (
            <Card className="bg-gray-50 dark:bg-gray-800">
              <CardHeader>
                <CardTitle className="text-sm">Example Format</CardTitle>
              </CardHeader>
              <CardContent>
                <pre className="text-xs overflow-x-auto">
                  {JSON.stringify(exampleData, null, 2)}
                </pre>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleLoadExample}
                  className="mt-3"
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Load Example
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Processing Status */}
          {ocrMutation.isPending && (
            <Card className="bg-blue-50 dark:bg-blue-900">
              <CardContent className="py-4">
                <div className="flex items-center space-x-3">
                  <div className="animate-spin rounded-full h-5 w-5 border-2 border-blue-600 border-t-transparent" />
                  <p className="text-sm text-blue-700 dark:text-blue-300">
                    Extracting text from your file...
                  </p>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Upload Button */}
          <Button
            onClick={handleUpload}
            disabled={uploadMutation.isPending || !jsonData.trim()}
            className="w-full"
          >
            {uploadMutation.isPending ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2" />
                Uploading...
              </>
            ) : (
              <>
                <Upload className="h-4 w-4 mr-2" />
                Upload Wine Data
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Instructions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Wine className="h-5 w-5" />
            <span>Data Format Guide</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            <div className="flex items-start space-x-3">
              <Check className="h-5 w-5 text-green-600 mt-0.5" />
              <div>
                <p className="font-medium">Wine to Dishes</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Map wine types to compatible dishes with descriptions
                </p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <Check className="h-5 w-5 text-green-600 mt-0.5" />
              <div>
                <p className="font-medium">Dish to Wines</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Map dishes to recommended wine types
                </p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <AlertCircle className="h-5 w-5 text-orange-600 mt-0.5" />
              <div>
                <p className="font-medium">Case Sensitive</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Use lowercase for wine names (e.g., "cabernet sauvignon")
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Current Database Info */}
      <Card>
        <CardHeader>
          <CardTitle>Current Database</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid sm:grid-cols-2 gap-4 text-sm">
            <div>
              <p className="font-medium mb-2">Available Wines:</p>
              <ul className="space-y-1 text-gray-600 dark:text-gray-400">
                <li>• Cabernet Sauvignon</li>
                <li>• Chardonnay</li>
                <li>• Pinot Noir</li>
                <li>• Sauvignon Blanc</li>
                <li>• Merlot</li>
              </ul>
            </div>
            <div>
              <p className="font-medium mb-2">Plus:</p>
              <ul className="space-y-1 text-gray-600 dark:text-gray-400">
                <li>• Riesling</li>
                <li>• Champagne</li>
                <li>• Syrah</li>
                <li>• Moscato</li>
                <li>• Rosé</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}