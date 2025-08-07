import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CookbookUploader } from "@/components/cookbook-uploader";
import { UserRecipes } from "@/components/user-recipes";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen, Upload, ChefHat, Plus } from "lucide-react";

export default function CookbooksPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-red-50 to-yellow-50 dark:from-orange-950 dark:via-red-950 dark:to-yellow-950">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Header */}
        <div className="text-center space-y-4 mb-8">
          <div className="flex items-center justify-center gap-3">
            <BookOpen className="h-8 w-8 text-primary" />
            <h1 className="text-4xl font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">
              Your Cookbook Library
            </h1>
          </div>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Upload your personal cookbooks and recipes to expand your recipe database. 
            Share your culinary creations and build your digital recipe collection.
          </p>
        </div>

        {/* Feature Cards */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card className="border-orange-200 bg-orange-50/50 dark:bg-orange-950/20">
            <CardHeader className="text-center pb-3">
              <Upload className="h-8 w-8 text-orange-600 mx-auto mb-2" />
              <CardTitle className="text-lg">Upload Cookbooks</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground text-center">
                Upload JSON, text, or markdown files containing your recipes. 
                Our AI will extract and organize them automatically.
              </p>
            </CardContent>
          </Card>

          <Card className="border-red-200 bg-red-50/50 dark:bg-red-950/20">
            <CardHeader className="text-center pb-3">
              <ChefHat className="h-8 w-8 text-red-600 mx-auto mb-2" />
              <CardTitle className="text-lg">Browse Recipes</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground text-center">
                View all your uploaded recipes with full ingredients, instructions, 
                and nutritional information.
              </p>
            </CardContent>
          </Card>

          <Card className="border-yellow-200 bg-yellow-50/50 dark:bg-yellow-950/20">
            <CardHeader className="text-center pb-3">
              <Plus className="h-8 w-8 text-yellow-600 mx-auto mb-2" />
              <CardTitle className="text-lg">Create Recipes</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground text-center">
                Manually add individual recipes or create new ones from scratch 
                with our intuitive recipe builder.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Tabs */}
        <Tabs defaultValue="upload" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2 lg:w-[400px] mx-auto">
            <TabsTrigger value="upload" className="flex items-center gap-2">
              <Upload className="h-4 w-4" />
              Upload Cookbooks
            </TabsTrigger>
            <TabsTrigger value="recipes" className="flex items-center gap-2">
              <ChefHat className="h-4 w-4" />
              Your Recipes
            </TabsTrigger>
          </TabsList>

          <TabsContent value="upload" className="space-y-6">
            <CookbookUploader />
          </TabsContent>

          <TabsContent value="recipes" className="space-y-6">
            <UserRecipes />
          </TabsContent>
        </Tabs>

        {/* Help Section */}
        <Card className="mt-12 border-blue-200 bg-blue-50/50 dark:bg-blue-950/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-blue-800 dark:text-blue-200">
              <BookOpen className="h-5 w-5" />
              Supported File Formats
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-3 gap-4 text-sm">
              <div>
                <h4 className="font-medium text-blue-800 dark:text-blue-200 mb-2">JSON Files</h4>
                <ul className="space-y-1 text-muted-foreground">
                  <li>• Recipe objects with structured data</li>
                  <li>• Supports arrays of recipes</li>
                  <li>• Automatic ingredient parsing</li>
                </ul>
              </div>
              <div>
                <h4 className="font-medium text-blue-800 dark:text-blue-200 mb-2">Text Files</h4>
                <ul className="space-y-1 text-muted-foreground">
                  <li>• Plain text with recipe sections</li>
                  <li>• Headers for recipe titles</li>
                  <li>• Ingredient and instruction lists</li>
                </ul>
              </div>
              <div>
                <h4 className="font-medium text-blue-800 dark:text-blue-200 mb-2">Markdown Files</h4>
                <ul className="space-y-1 text-muted-foreground">
                  <li>• Formatted recipe documents</li>
                  <li>• Section headers and lists</li>
                  <li>• Rich text formatting support</li>
                </ul>
              </div>
            </div>
            
            <div className="bg-white/50 dark:bg-gray-800/50 rounded-lg p-4 border border-blue-200">
              <h4 className="font-medium text-blue-800 dark:text-blue-200 mb-2">Example Recipe Format</h4>
              <pre className="text-xs text-muted-foreground overflow-x-auto">
{`# Chocolate Chip Cookies

**Ingredients:**
- 2 cups all-purpose flour
- 1 tsp baking soda
- 1 tsp salt
- 1 cup butter, softened
- 3/4 cup brown sugar
- 2 large eggs
- 2 cups chocolate chips

**Instructions:**
1. Preheat oven to 375°F
2. Mix dry ingredients
3. Cream butter and sugar
4. Add eggs and mix
5. Combine wet and dry ingredients
6. Fold in chocolate chips
7. Bake for 9-11 minutes`}
              </pre>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}