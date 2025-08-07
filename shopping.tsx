import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { ShoppingCart, Plus, Minus, Check, X, Utensils, Calendar } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface ShoppingItem {
  id: string;
  name: string;
  amount: number;
  unit: string;
  aisle?: string;
  checked: boolean;
}

export function ShoppingPage() {
  const { toast } = useToast();
  const [recipeIds, setRecipeIds] = useState('');
  const [shoppingList, setShoppingList] = useState<ShoppingItem[]>([]);
  const [customItem, setCustomItem] = useState('');

  const generateShoppingListMutation = useMutation({
    mutationFn: async (ids: number[]) => {
      const response = await apiRequest("/api/shopping/generate", "POST", { recipeIds: ids });
      return response.json();
    },
    onSuccess: (data) => {
      const items: ShoppingItem[] = data.ingredients?.map((item: any, index: number) => ({
        id: `${index}-${item.name}`,
        name: item.name,
        amount: item.amount?.metric?.value || item.amount?.us?.value || 1,
        unit: item.amount?.metric?.unit || item.amount?.us?.unit || 'item',
        aisle: item.aisle,
        checked: false
      })) || [];
      
      setShoppingList(items);
      toast({
        title: "Shopping List Generated!",
        description: `Created list with ${items.length} ingredients.`,
      });
    },
    onError: (error) => {
      toast({
        title: "Generation Failed",
        description: "Unable to generate shopping list. Please check your API key.",
        variant: "destructive",
      });
    },
  });

  const handleGenerateList = () => {
    const ids = recipeIds
      .split(',')
      .map(id => parseInt(id.trim()))
      .filter(id => !isNaN(id));
    
    if (ids.length > 0) {
      generateShoppingListMutation.mutate(ids);
    }
  };

  const toggleItemCheck = (itemId: string) => {
    setShoppingList(prev => 
      prev.map(item => 
        item.id === itemId ? { ...item, checked: !item.checked } : item
      )
    );
  };

  const removeItem = (itemId: string) => {
    setShoppingList(prev => prev.filter(item => item.id !== itemId));
  };

  const addCustomItem = () => {
    if (customItem.trim()) {
      const newItem: ShoppingItem = {
        id: `custom-${Date.now()}`,
        name: customItem.trim(),
        amount: 1,
        unit: 'item',
        checked: false
      };
      setShoppingList(prev => [...prev, newItem]);
      setCustomItem('');
    }
  };

  const updateItemAmount = (itemId: string, newAmount: number) => {
    if (newAmount <= 0) return;
    setShoppingList(prev =>
      prev.map(item =>
        item.id === itemId ? { ...item, amount: newAmount } : item
      )
    );
  };

  const groupItemsByAisle = (items: ShoppingItem[]) => {
    const grouped = items.reduce((acc, item) => {
      const aisle = item.aisle || 'Other';
      if (!acc[aisle]) acc[aisle] = [];
      acc[aisle].push(item);
      return acc;
    }, {} as Record<string, ShoppingItem[]>);

    return Object.entries(grouped).sort(([a], [b]) => {
      if (a === 'Other') return 1;
      if (b === 'Other') return -1;
      return a.localeCompare(b);
    });
  };

  const checkedCount = shoppingList.filter(item => item.checked).length;
  const totalCount = shoppingList.length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Shopping Lists</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Generate organized shopping lists from recipes with aisle grouping
          </p>
        </div>
        <div className="flex items-center space-x-2 text-sm text-gray-500">
          <ShoppingCart className="h-4 w-4" />
          <span>Smart Organization</span>
        </div>
      </div>

      {/* Generation Form */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Utensils className="h-5 w-5" />
            <span>Generate Shopping List</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="recipeIds">Recipe IDs (comma-separated)</Label>
            <Input
              id="recipeIds"
              placeholder="e.g., 715538, 716429, 644387"
              value={recipeIds}
              onChange={(e) => setRecipeIds(e.target.value)}
            />
            <p className="text-sm text-gray-500 mt-1">
              Enter recipe IDs from your meal plan or search results
            </p>
          </div>

          <Button
            onClick={handleGenerateList}
            disabled={generateShoppingListMutation.isPending || !recipeIds.trim()}
            className="w-full"
          >
            {generateShoppingListMutation.isPending ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2" />
                Generating List...
              </>
            ) : (
              <>
                <ShoppingCart className="h-4 w-4 mr-2" />
                Generate Shopping List
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Shopping List */}
      {shoppingList.length > 0 && (
        <div className="space-y-6">
          {/* Progress */}
          <Card>
            <CardContent className="py-4">
              <div className="flex items-center justify-between mb-2">
                <span className="font-medium">Shopping Progress</span>
                <span className="text-sm text-gray-500">
                  {checkedCount} of {totalCount} items
                </span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                <div
                  className="bg-green-600 h-2 rounded-full transition-all"
                  style={{ width: totalCount > 0 ? `${(checkedCount / totalCount) * 100}%` : '0%' }}
                />
              </div>
            </CardContent>
          </Card>

          {/* Add Custom Item */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Plus className="h-5 w-5" />
                <span>Add Custom Item</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex space-x-2">
                <Input
                  placeholder="Add custom item..."
                  value={customItem}
                  onChange={(e) => setCustomItem(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && addCustomItem()}
                  className="flex-grow"
                />
                <Button onClick={addCustomItem} disabled={!customItem.trim()}>
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Shopping List Items */}
          <div className="space-y-6">
            {groupItemsByAisle(shoppingList).map(([aisle, items]) => (
              <Card key={aisle}>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                    <span>{aisle}</span>
                    <Badge variant="outline">{items.length} items</Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {items.map((item) => (
                      <div 
                        key={item.id} 
                        className={`flex items-center justify-between p-3 rounded-lg border transition-all ${
                          item.checked 
                            ? 'bg-green-50 dark:bg-green-900/10 border-green-200 dark:border-green-800' 
                            : 'bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700'
                        }`}
                      >
                        <div className="flex items-center space-x-3">
                          <Checkbox
                            checked={item.checked}
                            onCheckedChange={() => toggleItemCheck(item.id)}
                          />
                          <div className={`${item.checked ? 'line-through text-gray-500' : ''}`}>
                            <div className="font-medium">{item.name}</div>
                            <div className="text-sm text-gray-500">
                              {item.amount} {item.unit}
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          <div className="flex items-center space-x-1">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => updateItemAmount(item.id, item.amount - 1)}
                              disabled={item.amount <= 1}
                            >
                              <Minus className="h-3 w-3" />
                            </Button>
                            <span className="w-8 text-center text-sm">{item.amount}</span>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => updateItemAmount(item.id, item.amount + 1)}
                            >
                              <Plus className="h-3 w-3" />
                            </Button>
                          </div>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => removeItem(item.id)}
                            className="text-red-500 hover:text-red-700"
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Actions */}
          <div className="flex space-x-4">
            <Button
              variant="outline"
              onClick={() => setShoppingList(prev => prev.map(item => ({ ...item, checked: false })))}
              className="flex-1"
            >
              <X className="h-4 w-4 mr-2" />
              Uncheck All
            </Button>
            <Button
              variant="outline"
              onClick={() => setShoppingList(prev => prev.filter(item => !item.checked))}
              className="flex-1"
            >
              <Check className="h-4 w-4 mr-2" />
              Remove Checked
            </Button>
          </div>
        </div>
      )}

      {/* Empty State */}
      {shoppingList.length === 0 && !generateShoppingListMutation.isPending && (
        <Card>
          <CardContent className="py-12 text-center">
            <ShoppingCart className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              Create Your Shopping List
            </h3>
            <p className="text-gray-500 dark:text-gray-400 mb-6">
              Generate organized shopping lists from your meal plans and recipes with smart aisle grouping.
            </p>
            <div className="flex justify-center space-x-6 text-sm text-gray-500">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                <span>Aisle Organization</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span>Progress Tracking</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                <span>Custom Items</span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}