import { useState, useEffect } from 'react';

export interface UserRating {
  recipeId: string;
  rating: number;
}

export interface UserPreferences {
  ratings: UserRating[];
  favorites: string[];
  dietaryPreferences: string[];
}

const STORAGE_KEY = 'smart-recipe-preferences';

export const useRecipeInteractions = () => {
  const [preferences, setPreferences] = useState<UserPreferences>({
    ratings: [],
    favorites: [],
    dietaryPreferences: []
  });

  // Load preferences from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        setPreferences(JSON.parse(stored));
      } catch (error) {
        console.error('Error loading preferences:', error);
      }
    }
  }, []);

  // Save preferences to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences));
  }, [preferences]);

  const rateRecipe = (recipeId: string, rating: number) => {
    setPreferences(prev => {
      const existingRatingIndex = prev.ratings.findIndex(r => r.recipeId === recipeId);
      const newRatings = [...prev.ratings];
      
      if (existingRatingIndex >= 0) {
        newRatings[existingRatingIndex] = { recipeId, rating };
      } else {
        newRatings.push({ recipeId, rating });
      }
      
      return { ...prev, ratings: newRatings };
    });
  };

  const toggleFavorite = (recipeId: string) => {
    setPreferences(prev => {
      const isFavorite = prev.favorites.includes(recipeId);
      const newFavorites = isFavorite
        ? prev.favorites.filter(id => id !== recipeId)
        : [...prev.favorites, recipeId];
      
      return { ...prev, favorites: newFavorites };
    });
  };

  const updateDietaryPreferences = (dietary: string[]) => {
    setPreferences(prev => ({ ...prev, dietaryPreferences: dietary }));
  };

  const getUserRating = (recipeId: string): number => {
    const rating = preferences.ratings.find(r => r.recipeId === recipeId);
    return rating?.rating || 0;
  };

  const isFavorite = (recipeId: string): boolean => {
    return preferences.favorites.includes(recipeId);
  };

  const getRecommendedRecipes = (allRecipes: any[]) => {
    // Simple recommendation algorithm based on ratings and favorites
    const favoriteRecipes = allRecipes.filter(recipe => 
      preferences.favorites.includes(recipe.id)
    );
    
    const highRatedRecipes = allRecipes.filter(recipe => {
      const userRating = getUserRating(recipe.id);
      return userRating >= 4;
    });

    // Combine and deduplicate
    const recommended = [...favoriteRecipes, ...highRatedRecipes]
      .filter((recipe, index, self) => 
        index === self.findIndex(r => r.id === recipe.id)
      )
      .slice(0, 6);

    return recommended;
  };

  return {
    preferences,
    rateRecipe,
    toggleFavorite,
    updateDietaryPreferences,
    getUserRating,
    isFavorite,
    getRecommendedRecipes
  };
};