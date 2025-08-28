import { Recipe } from '@/types/recipe';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Clock, Users, ChefHat, Star, Heart } from 'lucide-react';
import { useState } from 'react';
import { useRecipeInteractions } from '@/hooks/useRecipeInteractions';

interface RecipeModalProps {
  recipe: Recipe | null;
  isOpen: boolean;
  onClose: () => void;
}

export const RecipeModal = ({ recipe, isOpen, onClose }: RecipeModalProps) => {
  const { getUserRating, isFavorite, rateRecipe, toggleFavorite } = useRecipeInteractions();
  const [currentServings, setCurrentServings] = useState(recipe?.servings || 4);
  
  const userRating = getUserRating(recipe?.id || '');
  const isRecipeFavorite = isFavorite(recipe?.id || '');

  if (!recipe) return null;

  const servingMultiplier = currentServings / recipe.servings;

  const adjustIngredientAmount = (ingredient: string) => {
    // Simple regex to find numbers and multiply them
    return ingredient.replace(/(\d+(?:\.\d+)?)/g, (match) => {
      const num = parseFloat(match);
      const adjusted = (num * servingMultiplier).toFixed(1);
      return adjusted.endsWith('.0') ? adjusted.slice(0, -2) : adjusted;
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto bg-card/95 backdrop-blur-sm">
        <DialogHeader>
          <div className="relative">
            <img 
              src={recipe.image} 
              alt={recipe.title}
              className="w-full h-64 object-cover rounded-lg mb-4"
            />
            <div className="absolute top-3 right-3 flex gap-2">
              <Badge variant="secondary" className="bg-secondary/90">
                {recipe.cuisine}
              </Badge>
              <div className="bg-primary/90 text-primary-foreground px-2 py-1 rounded-full text-sm font-medium flex items-center gap-1">
                <Star className="h-3 w-3 fill-current" />
                {recipe.rating}
              </div>
            </div>
          </div>
          
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <DialogTitle className="text-2xl font-bold mb-2">{recipe.title}</DialogTitle>
              <p className="text-muted-foreground text-base mb-4">{recipe.description}</p>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onClick={() => rateRecipe(recipe.id, star)}
                    className="text-muted-foreground hover:text-accent transition-colors"
                  >
                    <Star 
                      className={`h-4 w-4 ${star <= userRating ? 'fill-current text-accent' : ''}`} 
                    />
                  </button>
                ))}
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => toggleFavorite(recipe.id)}
                className="text-muted-foreground hover:text-destructive"
              >
                <Heart className={`h-5 w-5 ${isRecipeFavorite ? 'fill-current text-destructive' : ''}`} />
              </Button>
            </div>
          </div>

          {/* Recipe Info */}
          <div className="flex items-center gap-6 text-sm text-muted-foreground mb-4">
            <div className="flex items-center gap-1">
              <Clock className="h-4 w-4" />
              <span>{recipe.cookingTime} minutes</span>
            </div>
            <div className="flex items-center gap-1">
              <Users className="h-4 w-4" />
              <span>{recipe.servings} servings</span>
            </div>
            <div className="flex items-center gap-1">
              <ChefHat className="h-4 w-4" />
              <span>{recipe.difficulty}</span>
            </div>
          </div>

          {/* Dietary Tags */}
          <div className="flex flex-wrap gap-2 mb-6">
            {recipe.dietary.map((diet) => (
              <Badge key={diet} variant="outline" className="bg-accent/20 border-accent/30">
                {diet}
              </Badge>
            ))}
          </div>
        </DialogHeader>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Ingredients */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold">Ingredients</h3>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentServings(Math.max(1, currentServings - 1))}
                  disabled={currentServings <= 1}
                >
                  -
                </Button>
                <span className="px-3 py-1 bg-muted rounded text-sm font-medium">
                  {currentServings} servings
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentServings(currentServings + 1)}
                >
                  +
                </Button>
              </div>
            </div>
            <ul className="space-y-2">
              {recipe.ingredients.map((ingredient, index) => (
                <li key={index} className="flex items-start gap-2 text-sm">
                  <div className="w-1.5 h-1.5 bg-primary rounded-full mt-2 flex-shrink-0" />
                  <span>{adjustIngredientAmount(ingredient)}</span>
                </li>
              ))}
            </ul>

            <Separator className="my-6" />

            {/* Nutrition Info */}
            <h3 className="text-xl font-semibold mb-4">Nutrition</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-muted/50 rounded-lg p-3 text-center">
                <div className="text-2xl font-bold text-primary">{Math.round(recipe.nutrition.calories * servingMultiplier)}</div>
                <div className="text-xs text-muted-foreground">Calories</div>
              </div>
              <div className="bg-muted/50 rounded-lg p-3 text-center">
                <div className="text-2xl font-bold text-secondary">{Math.round(recipe.nutrition.protein * servingMultiplier)}g</div>
                <div className="text-xs text-muted-foreground">Protein</div>
              </div>
              <div className="bg-muted/50 rounded-lg p-3 text-center">
                <div className="text-2xl font-bold text-accent">{Math.round(recipe.nutrition.carbs * servingMultiplier)}g</div>
                <div className="text-xs text-muted-foreground">Carbs</div>
              </div>
              <div className="bg-muted/50 rounded-lg p-3 text-center">
                <div className="text-2xl font-bold text-muted-foreground">{Math.round(recipe.nutrition.fat * servingMultiplier)}g</div>
                <div className="text-xs text-muted-foreground">Fat</div>
              </div>
            </div>
          </div>

          {/* Instructions */}
          <div>
            <h3 className="text-xl font-semibold mb-4">Instructions</h3>
            <ol className="space-y-4">
              {recipe.instructions.map((instruction, index) => (
                <li key={index} className="flex gap-3">
                  <div className="flex-shrink-0 w-6 h-6 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm font-medium">
                    {index + 1}
                  </div>
                  <p className="text-sm leading-relaxed">{instruction}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};