import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { apiRequest } from "@/lib/queryClient";
import { COMMON_STAPLES } from "@/lib/constants";

interface Ingredient {
  id: string;
  name: string;
  category: string;
}

interface StaplesModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function StaplesModal({ open, onOpenChange }: StaplesModalProps) {
  const queryClient = useQueryClient();

  // Get all ingredients
  const { data: allIngredients = [] } = useQuery<Ingredient[]>({
    queryKey: ["/api/ingredients"],
  });

  // Get current staples
  const { data: staples = [] } = useQuery<any[]>({
    queryKey: ["/api/staples"],
  });

  // Add staple mutation
  const addStapleMutation = useMutation({
    mutationFn: (ingredientId: string) => 
      apiRequest("POST", "/api/staples", { ingredientId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/staples"] });
    },
  });

  // Remove staple mutation
  const removeStapleMutation = useMutation({
    mutationFn: (ingredientId: string) => 
      apiRequest("DELETE", `/api/staples/${ingredientId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/staples"] });
    },
  });

  const isStaple = (ingredientId: string) => {
    return staples.some(s => s.ingredientId === ingredientId);
  };

  const toggleStaple = (ingredient: Ingredient) => {
    if (isStaple(ingredient.id)) {
      removeStapleMutation.mutate(ingredient.id);
    } else {
      addStapleMutation.mutate(ingredient.id);
    }
  };

  // Filter ingredients to show common staples first
  const commonStapleIngredients = allIngredients.filter(ing => 
    COMMON_STAPLES.includes(ing.name.toLowerCase())
  );

  const otherIngredients = allIngredients.filter(ing => 
    !COMMON_STAPLES.includes(ing.name.toLowerCase())
  ).sort((a, b) => a.name.localeCompare(b.name));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="text-lg font-medium text-[hsl(20,14.3%,4.1%)]">
            Manage Staples
          </DialogTitle>
        </DialogHeader>
        
        <div className="py-4">
          <p className="text-sm text-[hsl(25,5.3%,44.7%)] mb-4">
            Select ingredients you always have at home. These will stay selected across searches.
          </p>
          
          <div className="space-y-4 max-h-96 overflow-y-auto">
            {/* Common Staples */}
            <div>
              <h3 className="text-sm font-medium text-[hsl(20,14.3%,4.1%)] mb-2">Common Staples</h3>
              <div className="space-y-3">
                {commonStapleIngredients.map((ingredient) => (
                  <div key={ingredient.id} className="flex items-center space-x-3">
                    <Checkbox
                      checked={isStaple(ingredient.id)}
                      onCheckedChange={() => toggleStaple(ingredient)}
                      className="w-4 h-4 text-[hsl(134,61%,41%)] focus:ring-[hsl(134,61%,41%)] border-gray-300 rounded"
                    />
                    <label className="text-sm text-[hsl(20,14.3%,4.1%)] cursor-pointer">
                      {ingredient.name}
                    </label>
                  </div>
                ))}
              </div>
            </div>

            {/* Other Ingredients */}
            <div>
              <h3 className="text-sm font-medium text-[hsl(20,14.3%,4.1%)] mb-2">Other Ingredients</h3>
              <div className="space-y-3">
                {otherIngredients.map((ingredient) => (
                  <div key={ingredient.id} className="flex items-center space-x-3">
                    <Checkbox
                      checked={isStaple(ingredient.id)}
                      onCheckedChange={() => toggleStaple(ingredient)}
                      className="w-4 h-4 text-[hsl(134,61%,41%)] focus:ring-[hsl(134,61%,41%)] border-gray-300 rounded"
                    />
                    <label className="text-sm text-[hsl(20,14.3%,4.1%)] cursor-pointer">
                      {ingredient.name}
                    </label>
                  </div>
                ))}
              </div>
            </div>
          </div>
          
          <div className="mt-6 flex space-x-3">
            <Button 
              className="flex-1 bg-[hsl(134,61%,41%)] text-white py-2 px-4 font-medium hover:bg-[hsl(134,61%,31%)] transition-colors"
              onClick={() => onOpenChange(false)}
            >
              Save Changes
            </Button>
            <Button 
              variant="outline"
              className="px-4 py-2 border-gray-300 text-[hsl(20,14.3%,4.1%)] hover:bg-gray-50 transition-colors"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}