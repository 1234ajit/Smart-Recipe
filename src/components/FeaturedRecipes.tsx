import { Recipe } from '@/types/recipe';
import { RecipeCard } from './RecipeCard';
import { useRecipeInteractions } from '@/hooks/useRecipeInteractions';

interface FeaturedRecipesProps {
  recipes: Recipe[];
  onRecipeClick: (recipe: Recipe) => void;
}

export const FeaturedRecipes = ({ recipes, onRecipeClick }: FeaturedRecipesProps) => {
  const { getRecommendedRecipes } = useRecipeInteractions();
  
  // Get recommended recipes based on user preferences, fallback to high-rated recipes
  const recommendedRecipes = getRecommendedRecipes(recipes);
  const featuredRecipes = recommendedRecipes.length > 0 
    ? recommendedRecipes 
    : recipes.filter(recipe => recipe.rating >= 4.7).slice(0, 6);

  if (featuredRecipes.length === 0) return null;

  return (
    <section className="mb-12">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-foreground mb-2">
          {recommendedRecipes.length > 0 ? 'Recommended for You' : 'Featured Recipes'}
        </h2>
        <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
          {recommendedRecipes.length > 0 
            ? 'Based on your ratings and favorites' 
            : 'Discover our most popular and highly-rated dishes'
          }
        </p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {featuredRecipes.map((recipe) => (
          <RecipeCard
            key={recipe.id}
            recipe={recipe}
            onClick={() => onRecipeClick(recipe)}
            className="bg-card/60 backdrop-blur-sm border border-border/50"
          />
        ))}
      </div>
    </section>
  );
};