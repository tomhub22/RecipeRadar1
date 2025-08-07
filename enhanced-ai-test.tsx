import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Upload, Database, Brain, Zap } from 'lucide-react';

interface EnhancedResult {
  ingredient: string;
  confidenceScore: number;
  portionEstimate: {
    grams: number;
    confidence: number;
  };
  visualFeatures: {
    color: string[];
    texture: string;
    shape: string;
    size: string;
  };
}

interface DatasetStats {
  epicurious: number;
  nutrition5k: number;
}

export default function EnhancedAITestPage() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [results, setResults] = useState<EnhancedResult[]>([]);
  const [datasetStats, setDatasetStats] = useState<DatasetStats>({ epicurious: 0, nutrition5k: 0 });
  const [loading, setLoading] = useState(false);
  const [testStatus, setTestStatus] = useState<string>('');

  // Test enhanced AI recognition
  const handleImageUpload = async () => {
    if (!selectedFile) return;

    setLoading(true);
    setTestStatus('Processing image with enhanced AI...');

    try {
      const formData = new FormData();
      formData.append('image', selectedFile);

      const response = await fetch('/api/enhanced-ai/enhanced-recognize', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (data.success) {
        setResults(data.results);
        setDatasetStats(data.metadata.datasetStats);
        setTestStatus(`Enhanced recognition completed in ${Date.now() - Date.now()}ms`);
      } else {
        setTestStatus('Recognition failed: ' + data.error);
      }
    } catch (error) {
      setTestStatus('Error: ' + (error as Error).message);
    } finally {
      setLoading(false);
    }
  };

  // Initialize datasets
  const initializeDatasets = async () => {
    setLoading(true);
    setTestStatus('Initializing Kaggle datasets...');

    try {
      const response = await fetch('/api/enhanced-ai/initialize-datasets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ forceDownload: false }),
      });

      const data = await response.json();

      if (data.success) {
        setDatasetStats(data.stats);
        setTestStatus('Datasets initialized successfully!');
      } else {
        setTestStatus('Initialization failed: ' + data.error);
      }
    } catch (error) {
      setTestStatus('Error: ' + (error as Error).message);
    } finally {
      setLoading(false);
    }
  };

  // Get dataset statistics
  const getDatasetStats = async () => {
    try {
      const response = await fetch('/api/enhanced-ai/dataset-stats');
      const data = await response.json();

      if (data.success) {
        setDatasetStats(data.stats);
        setTestStatus(`Datasets loaded: ${data.stats.epicurious + data.stats.nutrition5k} total records`);
      }
    } catch (error) {
      setTestStatus('Error fetching stats: ' + (error as Error).message);
    }
  };

  // Test API connectivity
  const testAPI = async () => {
    try {
      const response = await fetch('/api/enhanced-ai/test');
      const data = await response.json();

      if (data.success) {
        setTestStatus('✅ Enhanced AI service is operational');
      } else {
        setTestStatus('❌ Enhanced AI test failed');
      }
    } catch (error) {
      setTestStatus('❌ API connection failed');
    }
  };

  React.useEffect(() => {
    getDatasetStats();
    testAPI();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
            Enhanced AI Recognition Test
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-300">
            Dataset-powered food recognition using Kaggle data
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center space-y-0 pb-2">
              <Database className="h-5 w-5 text-blue-600" />
              <CardTitle className="ml-2 text-sm font-medium">Epicurious</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{datasetStats.epicurious}</div>
              <p className="text-xs text-muted-foreground">recipes loaded</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center space-y-0 pb-2">
              <Brain className="h-5 w-5 text-green-600" />
              <CardTitle className="ml-2 text-sm font-medium">Nutrition5k</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{datasetStats.nutrition5k}</div>
              <p className="text-xs text-muted-foreground">dishes loaded</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center space-y-0 pb-2">
              <Zap className="h-5 w-5 text-purple-600" />
              <CardTitle className="ml-2 text-sm font-medium">Total Records</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{datasetStats.epicurious + datasetStats.nutrition5k}</div>
              <p className="text-xs text-muted-foreground">available for AI</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Enhanced AI Testing</CardTitle>
            <CardDescription>
              Test the dataset-powered food recognition capabilities
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="recognition" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="recognition">Image Recognition</TabsTrigger>
                <TabsTrigger value="datasets">Dataset Management</TabsTrigger>
              </TabsList>

              <TabsContent value="recognition" className="space-y-4">
                <div className="space-y-4">
                  <div>
                    <Input
                      type="file"
                      accept="image/*"
                      onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                      className="mb-4"
                    />
                    <Button 
                      onClick={handleImageUpload}
                      disabled={!selectedFile || loading}
                      className="w-full"
                    >
                      <Upload className="mr-2 h-4 w-4" />
                      {loading ? 'Processing...' : 'Recognize with Enhanced AI'}
                    </Button>
                  </div>

                  {results.length > 0 && (
                    <div className="space-y-4">
                      <h3 className="text-lg font-semibold">Recognition Results</h3>
                      <div className="grid gap-4">
                        {results.map((result, index) => (
                          <Card key={index}>
                            <CardContent className="pt-6">
                              <div className="flex justify-between items-start mb-2">
                                <h4 className="font-semibold text-lg">{result.ingredient}</h4>
                                <Badge variant={result.confidenceScore > 0.8 ? 'default' : 'secondary'}>
                                  {Math.round(result.confidenceScore * 100)}% confidence
                                </Badge>
                              </div>
                              
                              <div className="grid grid-cols-2 gap-4 text-sm">
                                <div>
                                  <p className="font-medium">Portion Estimate</p>
                                  <p>{result.portionEstimate.grams}g ({Math.round(result.portionEstimate.confidence * 100)}% confidence)</p>
                                </div>
                                
                                <div>
                                  <p className="font-medium">Visual Features</p>
                                  <p>Shape: {result.visualFeatures.shape}</p>
                                  <p>Texture: {result.visualFeatures.texture}</p>
                                </div>
                              </div>

                              {result.visualFeatures.color.length > 0 && (
                                <div className="mt-2">
                                  <p className="font-medium text-sm">Colors:</p>
                                  <div className="flex gap-1 mt-1">
                                    {result.visualFeatures.color.map((color, colorIndex) => (
                                      <Badge key={colorIndex} variant="outline" className="text-xs">
                                        {color}
                                      </Badge>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </TabsContent>

              <TabsContent value="datasets" className="space-y-4">
                <div className="space-y-4">
                  <Button onClick={initializeDatasets} disabled={loading} className="w-full">
                    <Database className="mr-2 h-4 w-4" />
                    {loading ? 'Initializing...' : 'Initialize Datasets'}
                  </Button>

                  <Button onClick={getDatasetStats} className="w-full" variant="outline">
                    <Zap className="mr-2 h-4 w-4" />
                    Refresh Dataset Stats
                  </Button>

                  <Button onClick={testAPI} className="w-full" variant="outline">
                    <Brain className="mr-2 h-4 w-4" />
                    Test API Connection
                  </Button>
                </div>
              </TabsContent>
            </Tabs>

            {testStatus && (
              <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <p className="text-sm text-gray-700 dark:text-gray-300">{testStatus}</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Enhanced AI Features</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <h4 className="font-semibold">Dataset Integration</h4>
                <ul className="text-sm text-gray-600 dark:text-gray-300 space-y-1">
                  <li>• Epicurious 13,582 recipes with images</li>
                  <li>• Nutrition5k 5,000+ precise nutrition plates</li>
                  <li>• Visual feature extraction</li>
                  <li>• Enhanced portion estimation</li>
                </ul>
              </div>
              
              <div className="space-y-2">
                <h4 className="font-semibold">AI Capabilities</h4>
                <ul className="text-sm text-gray-600 dark:text-gray-300 space-y-1">
                  <li>• Color, texture, shape analysis</li>
                  <li>• Dataset-powered nutrition prediction</li>
                  <li>• Multi-source data matching</li>
                  <li>• Confidence scoring</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}