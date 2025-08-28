export interface Recipe {
  id: string;
  title: string;
  description: string;
  image: string;
  ingredients: string[];
  instructions: string[];
  nutrition: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    fiber: number;
  };
  difficulty: 'Easy' | 'Medium' | 'Hard';
  cookingTime: number; // in minutes
  servings: number;
  cuisine: string;
  dietary: Array<'Vegetarian' | 'Vegan' | 'Gluten-Free' | 'Dairy-Free' | 'Keto' | 'Paleo'>;
  rating: number;
  tags: string[];
}

export interface RecipeFilters {
  dietary: string[];
  difficulty: string[];
  maxCookingTime: number;
  cuisine: string[];
}

export interface NutritionInfo {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
}