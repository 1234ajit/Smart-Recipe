import { useState, useEffect } from 'react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { supabase } from '@/integrations/supabase/client';
import { RefreshCw, ArrowRight } from 'lucide-react';

interface IngredientSubstitutionsProps {
  selectedIngredient: string | null;
  onSubstitutionSelect: (substitution: string) => void;
}

interface SubstitutionResponse {
  ingredient: string;
  substitutions: string[];
  success: boolean;
  error?: string;
}

export const IngredientSubstitutions = ({ 
  selectedIngredient, 
  onSubstitutionSelect 
}: IngredientSubstitutionsProps) => {
  const [substitutions, setSubstitutions] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (selectedIngredient) {
      fetchSubstitutions(selectedIngredient);
    } else {
      setSubstitutions([]);
      setError(null);
    }
  }, [selectedIngredient]);

  const fetchSubstitutions = async (ingredient: string) => {
    setIsLoading(true);
    setError(null);

    try {
      console.log('Fetching substitutions for:', ingredient);

      const { data, error: functionError } = await supabase.functions.invoke('get-substitutions', {
        body: null,
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      // Since we're using a GET request with query params, we need to construct the URL
      const response = await fetch(`https://vwxjhpjgknvtvjqhxdsx.supabase.co/functions/v1/get-substitutions?ingredient=${encodeURIComponent(ingredient)}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ3eGpocGpna252dHZqcWh4ZHN4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTYzNDUyMDcsImV4cCI6MjA3MTkyMTIwN30.YGUD3ElyJA91M_LpVkJecm1Ag7-CPm0Vf0CUWbL49X0`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result: SubstitutionResponse = await response.json();

      console.log('Substitutions response:', result);

      if (!result.success) {
        throw new Error(result.error || 'Failed to get substitutions');
      }

      setSubstitutions(result.substitutions || []);
      
      if (result.substitutions?.length === 0) {
        setError(`No substitutions found for "${ingredient}"`);
      }
    } catch (err) {
      console.error('Error fetching substitutions:', err);
      setError(err instanceof Error ? err.message : 'Failed to load substitutions');
      setSubstitutions([]);
    } finally {
      setIsLoading(false);
    }
  };

  if (!selectedIngredient) {
    return (
      <Card className="bg-card/30 border-accent/20">
        <CardContent className="p-4 text-center">
          <p className="text-sm text-muted-foreground">
            Select an ingredient to see substitution suggestions
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-card/50 border-primary/10">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <RefreshCw className="h-4 w-4 text-primary" />
          Substitutions for "{selectedIngredient}"
        </CardTitle>
      </CardHeader>
      
      <CardContent className="pt-0">
        {isLoading ? (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <RefreshCw className="h-4 w-4 animate-spin" />
            Loading substitutions...
          </div>
        ) : error ? (
          <p className="text-sm text-muted-foreground">{error}</p>
        ) : substitutions.length > 0 ? (
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">
              Click any substitution to add it to your ingredients:
            </p>
            <div className="flex flex-wrap gap-2">
              {substitutions.map((substitution, index) => (
                <Badge
                  key={index}
                  variant="outline"
                  className="cursor-pointer hover:bg-accent/50 transition-all hover:scale-105 border-accent/30 text-accent-foreground group"
                  onClick={() => onSubstitutionSelect(substitution)}
                >
                  <ArrowRight className="h-3 w-3 mr-1 opacity-0 group-hover:opacity-100 transition-opacity" />
                  {substitution}
                </Badge>
              ))}
            </div>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            No substitutions available for this ingredient
          </p>
        )}
      </CardContent>
    </Card>
  );
};