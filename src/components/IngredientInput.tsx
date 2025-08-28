import { useState, KeyboardEvent } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { X, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ImageUpload } from './ImageUpload';
import { IngredientSubstitutions } from './IngredientSubstitutions';

interface IngredientInputProps {
  ingredients: string[];
  onIngredientsChange: (ingredients: string[]) => void;
  placeholder?: string;
  className?: string;
}

export const IngredientInput = ({ 
  ingredients, 
  onIngredientsChange, 
  placeholder = "Add ingredients (e.g., tomatoes, basil, pasta)...",
  className 
}: IngredientInputProps) => {
  const [inputValue, setInputValue] = useState('');
  const [selectedIngredientForSubs, setSelectedIngredientForSubs] = useState<string | null>(null);

  const addIngredient = () => {
    const trimmed = inputValue.trim();
    if (trimmed && !ingredients.includes(trimmed.toLowerCase())) {
      onIngredientsChange([...ingredients, trimmed.toLowerCase()]);
      setInputValue('');
    }
  };

  const removeIngredient = (ingredient: string) => {
    onIngredientsChange(ingredients.filter(i => i !== ingredient));
    // Clear substitutions if the removed ingredient was selected
    if (selectedIngredientForSubs === ingredient) {
      setSelectedIngredientForSubs(null);
    }
  };

  const handleIngredientsDetected = (detectedIngredients: string[]) => {
    const newIngredients = [...ingredients];
    detectedIngredients.forEach(ingredient => {
      if (!newIngredients.includes(ingredient)) {
        newIngredients.push(ingredient);
      }
    });
    onIngredientsChange(newIngredients);
  };

  const handleSubstitutionSelect = (substitution: string) => {
    if (!ingredients.includes(substitution.toLowerCase())) {
      onIngredientsChange([...ingredients, substitution.toLowerCase()]);
    }
  };

  const handleIngredientClick = (ingredient: string) => {
    setSelectedIngredientForSubs(
      selectedIngredientForSubs === ingredient ? null : ingredient
    );
  };

  const handleKeyPress = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addIngredient();
    }
  };

  const commonIngredients = [
    'chicken', 'beef', 'salmon', 'pasta', 'rice', 'quinoa',
    'broccoli', 'spinach', 'tomatoes', 'onions', 'garlic', 'peppers',
    'carrots', 'potatoes', 'mushrooms', 'cheese', 'eggs', 'olive oil'
  ];

  const suggestedIngredients = commonIngredients.filter(
    ingredient => !ingredients.includes(ingredient) && 
    ingredient.toLowerCase().includes(inputValue.toLowerCase())
  ).slice(0, 6);

  return (
    <div className={cn("space-y-4", className)}>
      <div className="flex gap-2">
        <Input
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder={placeholder}
          className="flex-1 bg-card/50 border-primary/20 focus:border-primary/50 transition-colors"
        />
        <Button 
          onClick={addIngredient}
          disabled={!inputValue.trim()}
          className="bg-primary hover:bg-primary/90 text-primary-foreground"
        >
          <Plus className="h-4 w-4" />
        </Button>
      </div>

      {/* Image Upload */}
      <ImageUpload onIngredientsDetected={handleIngredientsDetected} />

      {/* Current Ingredients */}
      {ingredients.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {ingredients.map((ingredient) => (
            <Badge 
              key={ingredient} 
              variant="secondary"
              className={`bg-primary-soft text-primary-foreground px-3 py-1 text-sm cursor-pointer transition-all hover:scale-105 ${
                selectedIngredientForSubs === ingredient 
                  ? 'ring-2 ring-primary ring-offset-1' 
                  : ''
              }`}
              onClick={() => handleIngredientClick(ingredient)}
            >
              {ingredient}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  removeIngredient(ingredient);
                }}
                className="ml-2 hover:bg-primary/20 rounded-full p-0.5 transition-colors"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
        </div>
      )}

      {/* Ingredient Substitutions */}
      {ingredients.length > 0 && (
        <IngredientSubstitutions 
          selectedIngredient={selectedIngredientForSubs}
          onSubstitutionSelect={handleSubstitutionSelect}
        />
      )}

      {/* Suggested Ingredients */}
      {suggestedIngredients.length > 0 && inputValue && (
        <div className="space-y-2">
          <p className="text-sm text-muted-foreground">Suggestions:</p>
          <div className="flex flex-wrap gap-2">
            {suggestedIngredients.map((ingredient) => (
              <Badge 
                key={ingredient}
                variant="outline"
                className="cursor-pointer hover:bg-accent/50 transition-colors border-accent/30 text-accent-foreground"
                onClick={() => {
                  onIngredientsChange([...ingredients, ingredient]);
                  setInputValue('');
                }}
              >
                <Plus className="h-3 w-3 mr-1" />
                {ingredient}
              </Badge>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};