import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Camera, Loader2 } from "lucide-react";

interface Recipe {
  id: number;
  title: string;
  image: string;
  usedIngredientCount: number;
  missedIngredientCount: number;
}

export const ImageUpload = () => {
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [ingredients, setIngredients] = useState<string[]>([]);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith("image/")) {
      toast({
        title: "Invalid file type",
        description: "Please select an image file (JPEG, PNG, etc.)",
        variant: "destructive",
      });
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "File too large",
        description: "Please select an image smaller than 5MB",
        variant: "destructive",
      });
      return;
    }

    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64 = reader.result as string;
      setImageSrc(base64);
      setLoading(true);
      setIngredients([]);
      setRecipes([]);

      try {
        const response = await fetch("http://localhost:5000/analyze-and-recipes", {
          method: "POST",
          headers: { 
            "Content-Type": "application/json" 
          },
          body: JSON.stringify({ image: base64 }),
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Server error");
        }

        if (data.success) {
          setIngredients(data.ingredients || []);
          setRecipes(data.recipes || []);
          toast({
            title: "Success!",
            description: data.message || "Found recipes based on your image",
          });
        } else {
          throw new Error(data.error || "Processing failed");
        }
      } catch (err: any) {
        console.error("Error:", err);
        toast({
          title: "Error",
          description: err.message || "Failed to process image",
          variant: "destructive",
        });
        
        // Show fallback data even on error
        setIngredients(["vegetables", "fresh ingredients", "herbs", "spices"]);
        setRecipes([
          {
            id: 1,
            title: "Vegetable Medley",
            image: "https://spoonacular.com/recipeImages/1-312x231.jpg",
            usedIngredientCount: 3,
            missedIngredientCount: 2
          }
        ]);
      } finally {
        setLoading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-6 p-4 max-w-4xl mx-auto">
      <div className="text-center">
        <h2 className="text-2xl font-bold mb-4">Food Image Analyzer</h2>
        <p className="text-muted-foreground mb-4">
          Upload a food image to detect ingredients and get recipe suggestions
        </p>
      </div>

      <div className="flex flex-col items-center gap-4">
        <input 
          ref={fileInputRef} 
          type="file" 
          className="hidden" 
          onChange={handleFileSelect} 
          accept="image/*"
        />
        
        <Button 
          onClick={() => fileInputRef.current?.click()}
          disabled={loading}
          className="gap-2 px-6 py-3"
          size="lg"
        >
          {loading ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : (
            <Camera className="h-5 w-5" />
          )}
          {loading ? "Processing Image..." : "Upload Food Image"}
        </Button>
      </div>

      {imageSrc && (
        <div className="flex justify-center">
          <div className="relative">
            <img 
              src={imageSrc} 
              className="w-80 h-80 object-cover border-2 border-primary/20 rounded-lg shadow-lg" 
              alt="Uploaded food" 
            />
            {loading && (
              <div className="absolute inset-0 bg-black/50 flex items-center justify-center rounded-lg">
                <Loader2 className="h-12 w-12 animate-spin text-white" />
              </div>
            )}
          </div>
        </div>
      )}

      {ingredients.length > 0 && (
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="p-6">
            <h3 className="font-bold text-xl mb-4 text-blue-800">Detected Ingredients</h3>
            <div className="flex flex-wrap gap-2">
              {ingredients.map((ingredient, index) => (
                <span
                  key={index}
                  className="bg-blue-100 text-blue-800 px-4 py-2 rounded-full text-sm font-medium"
                >
                  {ingredient}
                </span>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {recipes.length > 0 && (
        <div>
          <h3 className="font-bold text-xl mb-6 text-center text-green-800">
            Recommended Recipes
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recipes.map((recipe) => (
              <Card key={recipe.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                <CardContent className="p-0">
                  <img 
                    src={recipe.image} 
                    alt={recipe.title}
                    className="w-full h-48 object-cover"
                    onError={(e) => {
                      e.currentTarget.src = "https://via.placeholder.com/312x231/3B82F6/FFFFFF?text=Recipe+Image";
                    }}
                  />
                  <div className="p-4">
                    <h4 className="font-semibold mb-2 line-clamp-2 text-gray-800">{recipe.title}</h4>
                    <div className="flex justify-between text-sm text-muted-foreground">
                      <span className="text-green-600">✅ {recipe.usedIngredientCount} used</span>
                      <span className="text-orange-600">❌ {recipe.missedIngredientCount} missing</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};