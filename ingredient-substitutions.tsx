import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import { Search, ArrowRight, ChefHat } from "lucide-react";
import { findSubstitutes, getTasteProfile, getTasteProfileColor, getTasteProfileIcon, TASTE_PROFILES } from "@/lib/taste-profiles";

interface IngredientSubstitutionsProps {
  trigger?: React.ReactNode;
}

export function IngredientSubstitutions({ trigger }: IngredientSubstitutionsProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedIngredient, setSelectedIngredient] = useState<string | null>(null);
  
  // Get all ingredients from taste profiles for search
  const allIngredients = Object.values(TASTE_PROFILES).flat().sort();
  
  const filteredIngredients = searchTerm
    ? allIngredients.filter(ingredient =>
        ingredient.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : [];

  const substitutionData = selectedIngredient ? findSubstitutes(selectedIngredient) : null;
  const tasteProfile = selectedIngredient ? getTasteProfile(selectedIngredient) : null;

  return (
    <Dialog>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="outline" size="sm">
            <ChefHat className="h-4 w-4 mr-2" />
            Find Substitutes
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[80vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ChefHat className="h-5 w-5" />
            Ingredient Substitutions by Taste Profile
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          {/* Search for ingredient */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder="Search for an ingredient to find substitutes..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Search results */}
          {searchTerm && (
            <ScrollArea className="h-40 border rounded-md p-2">
              <div className="grid grid-cols-2 gap-2">
                {filteredIngredients.slice(0, 20).map(ingredient => {
                  const profile = getTasteProfile(ingredient);
                  return (
                    <Button
                      key={ingredient}
                      variant="ghost"
                      size="sm"
                      className="justify-start text-left h-auto p-2"
                      onClick={() => {
                        setSelectedIngredient(ingredient);
                        setSearchTerm("");
                      }}
                    >
                      <div className="flex items-center gap-2">
                        {profile && (
                          <span className="text-sm">
                            {getTasteProfileIcon(profile)}
                          </span>
                        )}
                        <span className="text-sm">{ingredient}</span>
                      </div>
                    </Button>
                  );
                })}
              </div>
            </ScrollArea>
          )}

          {/* Selected ingredient and substitutions */}
          {selectedIngredient && substitutionData && (
            <div className="space-y-4">
              <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
                <div className="flex items-center gap-2">
                  {tasteProfile && (
                    <span className="text-xl">
                      {getTasteProfileIcon(tasteProfile)}
                    </span>
                  )}
                  <span className="font-medium">{selectedIngredient}</span>
                </div>
                <ArrowRight className="h-4 w-4 text-gray-400" />
                {tasteProfile && (
                  <Badge className={getTasteProfileColor(tasteProfile)}>
                    {tasteProfile} Profile
                  </Badge>
                )}
              </div>

              <div>
                <h4 className="font-medium mb-3">Good Substitutes (Same Taste Profile):</h4>
                <div className="grid grid-cols-2 gap-2">
                  {substitutionData.substitutes.map(substitute => (
                    <Button
                      key={substitute}
                      variant="outline"
                      size="sm"
                      className="justify-start text-left h-auto p-2"
                      onClick={() => setSelectedIngredient(substitute)}
                    >
                      <span className="text-sm">{substitute}</span>
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Taste profile overview */}
          <div className="border-t pt-4">
            <h4 className="font-medium mb-3">Taste Profile Categories:</h4>
            <div className="grid grid-cols-1 gap-2">
              {Object.entries({
                sweet: "Natural sweeteners, fruits, sweet vegetables",
                salty: "Salt varieties, cured meats, salty condiments", 
                sour: "Citrus, vinegars, fermented foods",
                bitter: "Dark greens, coffee, dark chocolate, herbs",
                umami: "Mushrooms, aged cheeses, fermented sauces, broths"
              }).map(([profile, description]) => (
                <div key={profile} className="flex items-center gap-3 p-2 rounded-md hover:bg-muted">
                  <span className="text-lg">{getTasteProfileIcon(profile)}</span>
                  <div>
                    <Badge className={getTasteProfileColor(profile) + " mr-2"}>
                      {profile.charAt(0).toUpperCase() + profile.slice(1)}
                    </Badge>
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      {description}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}