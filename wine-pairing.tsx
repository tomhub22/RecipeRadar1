import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Wine, Search, Utensils, Star, DollarSign, Upload } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { WineUpload } from "@/components/wine-upload";
import { OCRStatus } from "@/components/ocr-status";

export function WinePairingPage() {
  const { toast } = useToast();
  const [foodQuery, setFoodQuery] = useState('');
  const [wineQuery, setWineQuery] = useState('');
  const [winePairing, setWinePairing] = useState<any>(null);
  const [dishPairing, setDishPairing] = useState<any>(null);

  const getWinePairingMutation = useMutation({
    mutationFn: async (food: string) => {
      const response = await apiRequest(`/api/wine/pairing?food=${encodeURIComponent(food)}`, "GET");
      return response.json();
    },
    onSuccess: (data) => {
      setWinePairing(data);
      setDishPairing(null);
    },
    onError: (error) => {
      toast({
        title: "Search Failed",
        description: "Unable to find wine pairings. Please check your API key.",
        variant: "destructive",
      });
    },
  });

  const getDishPairingMutation = useMutation({
    mutationFn: async (wine: string) => {
      const response = await apiRequest(`/api/wine/dishes?wine=${encodeURIComponent(wine)}`, "GET");
      return response.json();
    },
    onSuccess: (data) => {
      setDishPairing(data);
      setWinePairing(null);
    },
    onError: (error) => {
      toast({
        title: "Search Failed",
        description: "Unable to find dish pairings. Please check your API key.",
        variant: "destructive",
      });
    },
  });

  const handleFoodSearch = () => {
    if (foodQuery.trim()) {
      getWinePairingMutation.mutate(foodQuery.trim());
    }
  };

  const handleWineSearch = () => {
    if (wineQuery.trim()) {
      getDishPairingMutation.mutate(wineQuery.trim());
    }
  };

  const formatPrice = (price: string) => {
    if (!price) return 'Price varies';
    return price.replace('$', '$');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Wine Pairing</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Discover perfect wine and food combinations with expert recommendations
          </p>
        </div>
        <div className="flex items-center space-x-2 text-sm text-gray-500">
          <Wine className="h-4 w-4" />
          <span>Local Wine Database</span>
        </div>
      </div>

      <Tabs defaultValue="search" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="search" className="flex items-center gap-2">
            <Search className="h-4 w-4" />
            Wine Pairing Search
          </TabsTrigger>
          <TabsTrigger value="upload" className="flex items-center gap-2">
            <Upload className="h-4 w-4" />
            Upload Wine Data
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="search" className="space-y-6">
          {/* Search Cards */}
          <div className="grid md:grid-cols-2 gap-6">
        {/* Food to Wine */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Utensils className="h-5 w-5" />
              <span>Find Wine for Food</span>
            </CardTitle>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Enter a dish or ingredient to get wine recommendations
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="food">Food or Dish</Label>
              <Input
                id="food"
                placeholder="e.g., steak, salmon, pasta"
                value={foodQuery}
                onChange={(e) => setFoodQuery(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleFoodSearch()}
              />
            </div>
            <Button
              onClick={handleFoodSearch}
              disabled={getWinePairingMutation.isPending || !foodQuery.trim()}
              className="w-full"
            >
              {getWinePairingMutation.isPending ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2" />
                  Finding Wines...
                </>
              ) : (
                <>
                  <Search className="h-4 w-4 mr-2" />
                  Find Wine Pairings
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Wine to Food */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Wine className="h-5 w-5" />
              <span>Find Food for Wine</span>
            </CardTitle>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Enter a wine type to get dish recommendations
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="wine">Wine Type</Label>
              <Input
                id="wine"
                placeholder="e.g., pinot noir, chardonnay"
                value={wineQuery}
                onChange={(e) => setWineQuery(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleWineSearch()}
              />
            </div>
            <Button
              onClick={handleWineSearch}
              disabled={getDishPairingMutation.isPending || !wineQuery.trim()}
              className="w-full"
            >
              {getDishPairingMutation.isPending ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2" />
                  Finding Dishes...
                </>
              ) : (
                <>
                  <Search className="h-4 w-4 mr-2" />
                  Find Dish Pairings
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Wine Pairing Results */}
      {winePairing && (
        <div className="space-y-6">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            Wine Pairings for "{foodQuery}"
          </h2>
          
          {winePairing.text && (
            <Card>
              <CardHeader>
                <CardTitle>Expert Recommendation</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700 dark:text-gray-300">{winePairing.text}</p>
              </CardContent>
            </Card>
          )}

          {winePairing.pairings && winePairing.pairings.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Recommended Wines</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-3">
                  {winePairing.pairings.map((wine: string, idx: number) => (
                    <div key={idx} className="flex items-center p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900 rounded-lg flex items-center justify-center mr-4">
                        <Wine className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                      </div>
                      <div className="flex-grow">
                        <h4 className="font-medium text-gray-900 dark:text-white capitalize">{wine}</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Perfect pairing for {foodQuery}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Dish Pairing Results */}
      {dishPairing && (
        <div className="space-y-6">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            Dish Pairings for "{wineQuery}"
          </h2>
          
          {dishPairing.pairings && dishPairing.pairings.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Recommended Dishes</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {dishPairing.pairings.map((dish: string, idx: number) => (
                    <Badge key={idx} variant="secondary" className="justify-center py-2">
                      {dish}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {dishPairing.text && (
            <Card>
              <CardHeader>
                <CardTitle>Pairing Notes</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700 dark:text-gray-300">{dishPairing.text}</p>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Empty State */}
      {!winePairing && !dishPairing && !getWinePairingMutation.isPending && !getDishPairingMutation.isPending && (
        <Card>
          <CardContent className="py-12 text-center">
            <Wine className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              Discover Perfect Pairings
            </h3>
            <p className="text-gray-500 dark:text-gray-400 mb-6">
              Search for wine and food combinations to elevate your dining experience.
            </p>
            <div className="flex justify-center space-x-6 text-sm text-gray-500">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                <span>Expert Recommendations</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                <span>Wine Details & Prices</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span>Perfect Match Scores</span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
        </TabsContent>
        
        <TabsContent value="upload">
          <div className="space-y-6">
            <WineUpload />
            <OCRStatus />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}