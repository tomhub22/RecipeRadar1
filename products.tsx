import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Store, Search, Star, DollarSign, Package, BarChart3 } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export function ProductsPage() {
  const { toast } = useToast();
  const [query, setQuery] = useState('');
  const [products, setProducts] = useState<any[]>([]);
  const [selectedProducts, setSelectedProducts] = useState<number[]>([]);
  const [comparison, setComparison] = useState<any>(null);

  const searchProductsMutation = useMutation({
    mutationFn: async (searchQuery: string) => {
      const response = await apiRequest(`/api/products/search?q=${encodeURIComponent(searchQuery)}&number=12`, "GET");
      return response.json();
    },
    onSuccess: (data) => {
      setProducts(data.products || []);
      setComparison(null);
      toast({
        title: "Search Complete!",
        description: `Found ${data.products?.length || 0} grocery products.`,
      });
    },
    onError: (error) => {
      toast({
        title: "Search Failed",
        description: "Unable to search products. Please check your API key.",
        variant: "destructive",
      });
    },
  });

  const compareProductsMutation = useMutation({
    mutationFn: async (productIds: number[]) => {
      const response = await apiRequest("/api/products/compare", "POST", { productIds });
      return response.json();
    },
    onSuccess: (data) => {
      setComparison(data);
      toast({
        title: "Comparison Ready!",
        description: "Product comparison analysis completed.",
      });
    },
    onError: (error) => {
      toast({
        title: "Comparison Failed",
        description: "Unable to compare products. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSearch = () => {
    if (query.trim()) {
      searchProductsMutation.mutate(query.trim());
    }
  };

  const toggleProductSelection = (productId: number) => {
    setSelectedProducts(prev => 
      prev.includes(productId) 
        ? prev.filter(id => id !== productId)
        : prev.length < 3 ? [...prev, productId] : prev
    );
  };

  const handleCompareProducts = () => {
    if (selectedProducts.length >= 2) {
      compareProductsMutation.mutate(selectedProducts);
    }
  };

  const formatPrice = (price: any) => {
    if (!price) return 'Price not available';
    return typeof price === 'string' ? price : `$${price.toFixed(2)}`;
  };

  const getBadgeColor = (category: string) => {
    const colors: Record<string, string> = {
      'organic': 'bg-green-100 text-green-800',
      'gluten free': 'bg-blue-100 text-blue-800',
      'vegan': 'bg-purple-100 text-purple-800',
      'non-gmo': 'bg-orange-100 text-orange-800',
      'dairy free': 'bg-yellow-100 text-yellow-800',
      'low sodium': 'bg-pink-100 text-pink-800',
    };
    return colors[category.toLowerCase()] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Grocery Products</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Search and compare 86,000+ grocery products with detailed nutrition info
          </p>
        </div>
        <div className="flex items-center space-x-2 text-sm text-gray-500">
          <Store className="h-4 w-4" />
          <span>86K+ Products</span>
        </div>
      </div>

      {/* Search Form */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Package className="h-5 w-5" />
            <span>Product Search</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex space-x-4">
            <div className="flex-grow">
              <Label htmlFor="query">Search Products</Label>
              <Input
                id="query"
                placeholder="e.g., organic yogurt, gluten free bread, almond milk"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              />
            </div>
            <div className="flex items-end">
              <Button
                onClick={handleSearch}
                disabled={searchProductsMutation.isPending || !query.trim()}
              >
                {searchProductsMutation.isPending ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2" />
                    Searching...
                  </>
                ) : (
                  <>
                    <Search className="h-4 w-4 mr-2" />
                    Search
                  </>
                )}
              </Button>
            </div>
          </div>

          {selectedProducts.length > 0 && (
            <div className="flex items-center justify-between pt-4 border-t border-gray-200 dark:border-gray-700">
              <div className="text-sm text-gray-600 dark:text-gray-400">
                {selectedProducts.length} product{selectedProducts.length !== 1 ? 's' : ''} selected for comparison
              </div>
              <Button
                onClick={handleCompareProducts}
                disabled={selectedProducts.length < 2 || compareProductsMutation.isPending}
                variant="outline"
              >
                {compareProductsMutation.isPending ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-gray-600 border-t-transparent mr-2" />
                    Comparing...
                  </>
                ) : (
                  <>
                    <BarChart3 className="h-4 w-4 mr-2" />
                    Compare Products
                  </>
                )}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Product Results */}
      {products.length > 0 && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              Search Results ({products.length})
            </h2>
            {selectedProducts.length > 0 && (
              <Badge variant="outline">
                {selectedProducts.length}/3 selected
              </Badge>
            )}
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {products.map((product: any) => {
              const isSelected = selectedProducts.includes(product.id);
              return (
                <Card 
                  key={product.id} 
                  className={`cursor-pointer transition-all ${
                    isSelected ? 'ring-2 ring-blue-500 bg-blue-50 dark:bg-blue-900/10' : 'hover:shadow-md'
                  }`}
                  onClick={() => toggleProductSelection(product.id)}
                >
                  <CardContent className="p-6">
                    <div className="flex space-x-4">
                      <div className="w-20 h-20 bg-gray-200 dark:bg-gray-700 rounded-lg flex items-center justify-center flex-shrink-0">
                        {product.image ? (
                          <img 
                            src={product.image} 
                            alt={product.title} 
                            className="w-full h-full object-cover rounded-lg" 
                          />
                        ) : (
                          <Package className="h-8 w-8 text-gray-400" />
                        )}
                      </div>
                      <div className="flex-grow min-w-0">
                        <h3 className="font-medium text-gray-900 dark:text-white text-sm line-clamp-2 mb-2">
                          {product.title}
                        </h3>
                        
                        {product.badges && product.badges.length > 0 && (
                          <div className="flex flex-wrap gap-1 mb-2">
                            {product.badges.slice(0, 2).map((badge: string, idx: number) => (
                              <Badge 
                                key={idx} 
                                variant="secondary" 
                                className={`text-xs ${getBadgeColor(badge)}`}
                              >
                                {badge}
                              </Badge>
                            ))}
                          </div>
                        )}

                        <div className="flex items-center justify-between">
                          <div className="text-sm">
                            {product.price && (
                              <div className="flex items-center space-x-1 text-green-600 font-medium">
                                <DollarSign className="h-3 w-3" />
                                <span>{formatPrice(product.price)}</span>
                              </div>
                            )}
                          </div>
                          
                          {product.spoonacularScore && (
                            <div className="flex items-center space-x-1">
                              <Star className="h-3 w-3 text-yellow-500" />
                              <span className="text-xs text-gray-600">
                                {Math.round(product.spoonacularScore)}%
                              </span>
                            </div>
                          )}
                        </div>

                        {isSelected && (
                          <div className="mt-2">
                            <Badge className="bg-blue-100 text-blue-800 text-xs">
                              Selected for comparison
                            </Badge>
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* Product Comparison */}
      {comparison && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <BarChart3 className="h-5 w-5" />
              <span>Product Comparison</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {/* Comparison Summary */}
              {comparison.summary && (
                <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                  <p className="text-gray-700 dark:text-gray-300">{comparison.summary}</p>
                </div>
              )}

              {/* Product Details */}
              {comparison.products && (
                <div className="grid gap-4">
                  {comparison.products.map((product: any, idx: number) => (
                    <div key={idx} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-gray-200 dark:bg-gray-700 rounded-lg flex items-center justify-center">
                          {product.image ? (
                            <img src={product.image} alt={product.title} className="w-full h-full object-cover rounded-lg" />
                          ) : (
                            <Package className="h-6 w-6 text-gray-400" />
                          )}
                        </div>
                        <div>
                          <h4 className="font-medium text-gray-900 dark:text-white">{product.title}</h4>
                          <div className="flex items-center space-x-4 text-sm text-gray-500 mt-1">
                            {product.price && (
                              <span className="flex items-center space-x-1">
                                <DollarSign className="h-3 w-3" />
                                <span>{formatPrice(product.price)}</span>
                              </span>
                            )}
                            {product.spoonacularScore && (
                              <span className="flex items-center space-x-1">
                                <Star className="h-3 w-3" />
                                <span>{Math.round(product.spoonacularScore)}%</span>
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      {product.difference && (
                        <Badge variant={product.difference.startsWith('+') ? 'destructive' : 'default'}>
                          {product.difference}
                        </Badge>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Empty State */}
      {products.length === 0 && !searchProductsMutation.isPending && (
        <Card>
          <CardContent className="py-12 text-center">
            <Store className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              Discover Grocery Products
            </h3>
            <p className="text-gray-500 dark:text-gray-400 mb-6">
              Search through 86,000+ grocery products and compare nutritional information, prices, and ratings.
            </p>
            <div className="flex justify-center space-x-6 text-sm text-gray-500">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span>Detailed Nutrition</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                <span>Price Comparison</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                <span>Quality Scores</span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}