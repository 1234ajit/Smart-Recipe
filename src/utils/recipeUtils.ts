import { Recipe, RecipeFilters } from '@/types/recipe';

export const filterRecipes = (recipes: Recipe[], filters: RecipeFilters): Recipe[] => {
  return recipes.filter(recipe => {
    // Dietary filter
    if (filters.dietary.length > 0) {
      const hasDietaryMatch = filters.dietary.some(diet => 
        recipe.dietary.includes(diet as any)
      );
      if (!hasDietaryMatch) return false;
    }

    // Difficulty filter
    if (filters.difficulty.length > 0) {
      if (!filters.difficulty.includes(recipe.difficulty)) return false;
    }

    // Cooking time filter
    if (recipe.cookingTime > filters.maxCookingTime) return false;

    // Cuisine filter
    if (filters.cuisine.length > 0) {
      if (!filters.cuisine.includes(recipe.cuisine)) return false;
    }

    return true;
  });
};

export const searchRecipesByIngredients = (recipes: Recipe[], ingredients: string[]): Recipe[] => {
  if (ingredients.length === 0) return recipes;

  return recipes
    .map(recipe => {
      const matchedIngredients = ingredients.filter(ingredient =>
        recipe.ingredients.some(recipeIngredient =>
          recipeIngredient.toLowerCase().includes(ingredient.toLowerCase()) ||
          ingredient.toLowerCase().includes(recipeIngredient.toLowerCase().split(' ')[0])
        ) ||
        recipe.tags.some(tag => 
          tag.toLowerCase().includes(ingredient.toLowerCase())
        )
      );

      return {
        recipe,
        matchScore: matchedIngredients.length / ingredients.length,
        matchedCount: matchedIngredients.length
      };
    })
    .filter(item => item.matchedCount > 0)
    .sort((a, b) => {
      // Sort by match score (percentage of ingredients matched), then by total matches
      if (a.matchScore !== b.matchScore) {
        return b.matchScore - a.matchScore;
      }
      return b.matchedCount - a.matchedCount;
    })
    .map(item => item.recipe);
};

export const getIngredientSuggestions = (recipes: Recipe[], currentIngredients: string[]): string[] => {
  const allIngredients = new Set<string>();
  
  recipes.forEach(recipe => {
    recipe.ingredients.forEach(ingredient => {
      // Extract main ingredient (first word before comma or parentheses)
      const mainIngredient = ingredient
        .toLowerCase()
        .split(/[,\(]/)[0]
        .replace(/^\d+\s*\w*\s*/, '') // Remove quantities
        .trim();
      
      if (mainIngredient && !currentIngredients.includes(mainIngredient)) {
        allIngredients.add(mainIngredient);
      }
    });
  });

  return Array.from(allIngredients).slice(0, 20);
};

export const calculateNutritionForServings = (recipe: Recipe, servings: number) => {
  const multiplier = servings / recipe.servings;
  
  return {
    calories: Math.round(recipe.nutrition.calories * multiplier),
    protein: Math.round(recipe.nutrition.protein * multiplier),
    carbs: Math.round(recipe.nutrition.carbs * multiplier),
    fat: Math.round(recipe.nutrition.fat * multiplier),
    fiber: Math.round(recipe.nutrition.fiber * multiplier)
  };
};