import { RecipeFilters as IRecipeFilters } from '@/types/recipe';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { Filter, X } from 'lucide-react';
import { dietaryOptions, difficultyLevels, cuisines } from '@/data/recipes';

interface RecipeFiltersProps {
  filters: IRecipeFilters;
  onFiltersChange: (filters: IRecipeFilters) => void;
  isOpen: boolean;
  onToggle: () => void;
}

export const RecipeFilters = ({ filters, onFiltersChange, isOpen, onToggle }: RecipeFiltersProps) => {
  const toggleFilter = (category: keyof IRecipeFilters, value: string) => {
    const currentFilters = filters[category] as string[];
    const newFilters = currentFilters.includes(value)
      ? currentFilters.filter(f => f !== value)
      : [...currentFilters, value];
    
    onFiltersChange({
      ...filters,
      [category]: newFilters
    });
  };

  const clearAllFilters = () => {
    onFiltersChange({
      dietary: [],
      difficulty: [],
      maxCookingTime: 120,
      cuisine: []
    });
  };

  const hasActiveFilters = filters.dietary.length > 0 || 
                          filters.difficulty.length > 0 || 
                          filters.cuisine.length > 0 || 
                          filters.maxCookingTime < 120;

  if (!isOpen) {
    return (
      <Button 
        variant="outline" 
        onClick={onToggle}
        className="bg-card/50 border-primary/20 hover:bg-primary/10"
      >
        <Filter className="h-4 w-4 mr-2" />
        Filters
        {hasActiveFilters && (
          <Badge variant="secondary" className="ml-2 h-5 w-5 rounded-full p-0 text-xs bg-primary text-primary-foreground">
            !
          </Badge>
        )}
      </Button>
    );
  }

  return (
    <Card className="bg-card/80 backdrop-blur-sm border-primary/10">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filters
          </CardTitle>
          <div className="flex gap-2">
            {hasActiveFilters && (
              <Button variant="outline" size="sm" onClick={clearAllFilters}>
                Clear All
              </Button>
            )}
            <Button variant="ghost" size="sm" onClick={onToggle}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* Dietary Preferences */}
        <div>
          <h4 className="font-medium mb-3 text-foreground">Dietary Preferences</h4>
          <div className="flex flex-wrap gap-2">
            {dietaryOptions.map(option => (
              <Badge
                key={option}
                variant={filters.dietary.includes(option) ? "default" : "outline"}
                className={`cursor-pointer transition-colors ${
                  filters.dietary.includes(option) 
                    ? "bg-primary text-primary-foreground hover:bg-primary/90" 
                    : "hover:bg-accent/50 border-accent/30"
                }`}
                onClick={() => toggleFilter('dietary', option)}
              >
                {option}
              </Badge>
            ))}
          </div>
        </div>

        {/* Difficulty */}
        <div>
          <h4 className="font-medium mb-3 text-foreground">Difficulty</h4>
          <div className="flex gap-2">
            {difficultyLevels.map(level => (
              <Badge
                key={level}
                variant={filters.difficulty.includes(level) ? "default" : "outline"}
                className={`cursor-pointer transition-colors ${
                  filters.difficulty.includes(level) 
                    ? "bg-secondary text-secondary-foreground hover:bg-secondary/90" 
                    : "hover:bg-accent/50 border-accent/30"
                }`}
                onClick={() => toggleFilter('difficulty', level)}
              >
                {level}
              </Badge>
            ))}
          </div>
        </div>

        {/* Cooking Time */}
        <div>
          <h4 className="font-medium mb-3 text-foreground">
            Max Cooking Time: {filters.maxCookingTime === 120 ? '2+ hours' : `${filters.maxCookingTime} min`}
          </h4>
          <Slider
            value={[filters.maxCookingTime]}
            onValueChange={([value]) => onFiltersChange({ ...filters, maxCookingTime: value })}
            max={120}
            min={15}
            step={15}
            className="w-full"
          />
          <div className="flex justify-between text-xs text-muted-foreground mt-1">
            <span>15 min</span>
            <span>2+ hours</span>
          </div>
        </div>

        {/* Cuisine */}
        <div>
          <h4 className="font-medium mb-3 text-foreground">Cuisine</h4>
          <div className="flex flex-wrap gap-2">
            {cuisines.slice(0, 8).map(cuisine => (
              <Badge
                key={cuisine}
                variant={filters.cuisine.includes(cuisine) ? "default" : "outline"}
                className={`cursor-pointer transition-colors ${
                  filters.cuisine.includes(cuisine) 
                    ? "bg-accent text-accent-foreground hover:bg-accent/90" 
                    : "hover:bg-accent/50 border-accent/30"
                }`}
                onClick={() => toggleFilter('cuisine', cuisine)}
              >
                {cuisine}
              </Badge>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};