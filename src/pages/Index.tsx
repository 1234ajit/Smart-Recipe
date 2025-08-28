import { useState, useMemo } from 'react';
import { Recipe, RecipeFilters } from '@/types/recipe';
import { recipes } from '@/data/recipes';
import { RecipeCard } from '@/components/RecipeCard';
import { IngredientInput } from '@/components/IngredientInput';
import { RecipeFilters as RecipeFiltersComponent } from '@/components/RecipeFilters';
import { RecipeModal } from '@/components/RecipeModal';
import { filterRecipes, searchRecipesByIngredients } from '@/utils/recipeUtils';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ChefHat, Sparkles, Search, Heart } from 'lucide-react';
import heroImage from '@/assets/hero-ingredients.jpg';
const Index = () => {
  const [ingredients, setIngredients] = useState<string[]>([]);
  const [filters, setFilters] = useState<RecipeFilters>({
    dietary: [],
    difficulty: [],
    maxCookingTime: 120,
    cuisine: []
  });
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [searchMode, setSearchMode] = useState<'all' | 'ingredients'>('all');
  const filteredRecipes = useMemo(() => {
    let recipesToFilter = recipes;
    if (searchMode === 'ingredients' && ingredients.length > 0) {
      recipesToFilter = searchRecipesByIngredients(recipes, ingredients);
    }
    return filterRecipes(recipesToFilter, filters);
  }, [ingredients, filters, searchMode]);
  const handleIngredientSearch = () => {
    setSearchMode(ingredients.length > 0 ? 'ingredients' : 'all');
  };
  const clearSearch = () => {
    setIngredients([]);
    setSearchMode('all');
  };
  return <div className="min-h-screen bg-gradient-to-br from-background via-primary-soft/20 to-secondary-soft/20">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-card/95 backdrop-blur-sm border-b border-border/50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center">
                <ChefHat className="h-6 w-6 text-primary-foreground" />
              </div>
              <div>
                <h1 className="font-bold text-xl text-foreground">Cookmate</h1>
                
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative py-16 overflow-hidden">
        <div className="absolute inset-0">
          <img src={heroImage} alt="Fresh ingredients" className="w-full h-full object-cover opacity-20" />
          <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-secondary/10" />
        </div>
        
        <div className="container mx-auto px-4 relative">
          <div className="text-center mb-12">
            <h2 className="text-4xl md:text-5xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary">
              What's cooking today?
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
              Turn your ingredients into delicious meals. Add what you have, and we'll suggest perfect recipes for you.
            </p>
          </div>

          {/* Search Interface */}
          <Card className="max-w-4xl mx-auto bg-card/80 backdrop-blur-sm border-primary/10 shadow-lg">
            <CardContent className="p-6">
              <div className="space-y-6">
                <IngredientInput ingredients={ingredients} onIngredientsChange={setIngredients} placeholder="Add ingredients you have (e.g., chicken, tomatoes, basil)..." />
                
                <div className="flex flex-wrap items-center gap-3">
                  <Button onClick={handleIngredientSearch} disabled={ingredients.length === 0} className="bg-primary hover:bg-primary/90 text-primary-foreground">
                    <Search className="h-4 w-4 mr-2" />
                    Find Recipes
                  </Button>
                  
                  {ingredients.length > 0 && <Button variant="outline" onClick={clearSearch}>
                      Show All Recipes
                    </Button>}
                  
                  <RecipeFiltersComponent filters={filters} onFiltersChange={setFilters} isOpen={isFiltersOpen} onToggle={() => setIsFiltersOpen(!isFiltersOpen)} />
                  
                  <div className="ml-auto text-sm text-muted-foreground">
                    {filteredRecipes.length} recipes found
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Results Section */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          {searchMode === 'ingredients' && ingredients.length > 0 && <div className="mb-8">
              <div className="flex items-center gap-2 mb-4">
                <Sparkles className="h-5 w-5 text-primary" />
                <h3 className="text-xl font-semibold">Recipes with your ingredients</h3>
              </div>
              <p className="text-muted-foreground">
                Showing recipes that use: {ingredients.join(', ')}
              </p>
            </div>}

          {filteredRecipes.length === 0 ? <Card className="text-center py-12 bg-card/50">
              <CardContent>
                <ChefHat className="h-16 w-16 mx-auto mb-4 text-muted-foreground/50" />
                <p className="text-lg font-medium mb-2">No recipes found</p>
                <p className="text-muted-foreground">
                  Try adjusting your ingredients or filters to find more recipes.
                </p>
              </CardContent>
            </Card> : <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredRecipes.map(recipe => <RecipeCard key={recipe.id} recipe={recipe} onClick={() => setSelectedRecipe(recipe)} className="transform transition-all duration-200 hover:scale-105" />)}
            </div>}
        </div>
      </section>

      {/* Recipe Modal */}
      <RecipeModal recipe={selectedRecipe} isOpen={!!selectedRecipe} onClose={() => setSelectedRecipe(null)} />

      {/* Footer */}
      <footer className="bg-card/50 border-t border-border/30 py-8 mt-16">
        <div className="container mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <ChefHat className="h-5 w-5 text-primary" />
            <span className="font-semibold text-lg">Cookmate</span>
          </div>
          <p className="text-muted-foreground text-sm"> Built with ❤️ by Ajit Patel</p>
        </div>
      </footer>
    </div>;
};
export default Index;