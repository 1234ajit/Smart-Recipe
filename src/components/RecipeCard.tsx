import { Recipe } from '@/types/recipe';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Clock, Users, Star, ChefHat, Heart } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useRecipeInteractions } from '@/hooks/useRecipeInteractions';

interface RecipeCardProps {
  recipe: Recipe;
  onClick?: () => void;
  className?: string;
  showInteractions?: boolean;
}

export const RecipeCard = ({ recipe, onClick, className, showInteractions = true }: RecipeCardProps) => {
  const { getUserRating, isFavorite, rateRecipe, toggleFavorite } = useRecipeInteractions();
  const userRating = getUserRating(recipe.id);
  const isRecipeFavorite = isFavorite(recipe.id);

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleFavorite(recipe.id);
  };

  const handleRatingClick = (e: React.MouseEvent, rating: number) => {
    e.stopPropagation();
    rateRecipe(recipe.id, rating);
  };
  return (
    <Card 
      className={cn(
        "recipe-card cursor-pointer overflow-hidden group",
        className
      )}
      onClick={onClick}
    >
      <div className="relative overflow-hidden">
        <img 
          src={recipe.image} 
          alt={recipe.title}
          className="w-full h-48 object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <div className="absolute top-3 right-3 flex gap-2">
          <div className="bg-primary/90 text-primary-foreground px-2 py-1 rounded-full text-sm font-medium">
            <div className="flex items-center gap-1">
              <Star className="h-3 w-3 fill-current" />
              {recipe.rating}
            </div>
          </div>
          {showInteractions && (
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0 bg-card/90 hover:bg-card text-foreground hover:text-destructive"
              onClick={handleFavoriteClick}
            >
              <Heart className={`h-4 w-4 ${isRecipeFavorite ? 'fill-current text-destructive' : ''}`} />
            </Button>
          )}
        </div>
        <div className="absolute top-3 left-3">
          <Badge variant="secondary" className="bg-secondary/90 text-secondary-foreground">
            {recipe.cuisine}
          </Badge>
        </div>
      </div>
      
      <CardHeader className="pb-2">
        <h3 className="font-semibold text-lg leading-tight line-clamp-2">
          {recipe.title}
        </h3>
        <p className="text-muted-foreground text-sm line-clamp-2">
          {recipe.description}
        </p>
      </CardHeader>
      
      <CardContent className="pt-0">
        <div className="flex items-center justify-between text-sm text-muted-foreground mb-3">
          <div className="flex items-center gap-1">
            <Clock className="h-4 w-4" />
            <span>{recipe.cookingTime}m</span>
          </div>
          <div className="flex items-center gap-1">
            <Users className="h-4 w-4" />
            <span>{recipe.servings}</span>
          </div>
          <div className="flex items-center gap-1">
            <ChefHat className="h-4 w-4" />
            <span>{recipe.difficulty}</span>
          </div>
        </div>
        
        <div className="flex flex-wrap gap-1">
          {recipe.dietary.slice(0, 2).map((diet) => (
            <Badge key={diet} variant="outline" className="text-xs bg-accent/20 border-accent/30">
              {diet}
            </Badge>
          ))}
          {recipe.dietary.length > 2 && (
            <Badge variant="outline" className="text-xs bg-muted/50">
              +{recipe.dietary.length - 2}
            </Badge>
          )}
        </div>
        
        <div className="mt-3 pt-3 border-t border-border/50">
          <div className="flex items-center justify-between">
            <div className="text-xs text-muted-foreground">
              <span className="font-medium text-foreground">{recipe.nutrition.calories}</span> cal • 
              <span className="font-medium text-foreground ml-1">{recipe.nutrition.protein}g</span> protein
            </div>
            {showInteractions && (
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onClick={(e) => handleRatingClick(e, star)}
                    className="text-muted-foreground hover:text-accent transition-colors"
                  >
                    <Star 
                      className={`h-3 w-3 ${star <= userRating ? 'fill-current text-accent' : ''}`} 
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};