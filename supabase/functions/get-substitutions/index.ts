import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

// Ingredient substitutions database
const substitutions: Record<string, string[]> = {
  "milk": ["almond milk", "soy milk", "oat milk", "coconut milk", "rice milk"],
  "butter": ["olive oil", "ghee", "coconut oil", "avocado oil", "margarine"],
  "egg": ["flax egg (1 tbsp flaxseed + 3 tbsp water)", "chia egg", "mashed banana", "applesauce", "aquafaba"],
  "sugar": ["honey", "maple syrup", "stevia", "agave nectar", "brown sugar", "coconut sugar"],
  "flour": ["almond flour", "coconut flour", "oat flour", "rice flour", "chickpea flour"],
  "cream": ["coconut cream", "cashew cream", "heavy cream", "half and half", "evaporated milk"],
  "cheese": ["nutritional yeast", "cashew cheese", "vegan cheese", "ricotta", "cottage cheese"],
  "yogurt": ["greek yogurt", "coconut yogurt", "almond yogurt", "sour cream", "buttermilk"],
  "chicken": ["tofu", "tempeh", "seitan", "chickpeas", "mushrooms", "turkey"],
  "beef": ["ground turkey", "lentils", "mushrooms", "jackfruit", "tempeh"],
  "fish": ["tofu", "chickpeas", "heart of palm", "mushrooms", "chicken"],
  "breadcrumbs": ["panko", "crushed crackers", "oats", "almond flour", "cornmeal"],
  "garlic": ["garlic powder", "shallots", "onion", "asafoetida", "garlic salt"],
  "onion": ["shallots", "leeks", "chives", "onion powder", "fennel bulb"],
  "tomato": ["tomato paste", "tomato sauce", "red bell pepper", "roasted red pepper"],
  "lemon": ["lime", "vinegar", "citric acid", "orange", "grapefruit"],
  "wine": ["grape juice", "broth", "vinegar", "apple cider vinegar", "water"],
  "honey": ["maple syrup", "agave nectar", "sugar", "brown rice syrup", "stevia"],
  "vanilla": ["almond extract", "rum extract", "maple syrup", "vanilla powder"],
  "baking powder": ["baking soda + cream of tartar", "self-rising flour", "beaten egg whites"],
  "sour cream": ["greek yogurt", "cream cheese + lemon", "buttermilk", "crème fraîche"]
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    const url = new URL(req.url)
    const ingredient = url.searchParams.get('ingredient')?.toLowerCase()

    console.log('Getting substitutions for ingredient:', ingredient)

    if (!ingredient) {
      return new Response(
        JSON.stringify({ error: 'Ingredient parameter is required' }),
        { 
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      )
    }

    // Find exact match or partial match
    let subs = substitutions[ingredient]
    
    if (!subs) {
      // Try to find partial matches
      const partialMatch = Object.keys(substitutions).find(key => 
        key.includes(ingredient) || ingredient.includes(key)
      )
      if (partialMatch) {
        subs = substitutions[partialMatch]
      }
    }

    console.log('Found substitutions:', subs)

    return new Response(
      JSON.stringify({ 
        ingredient,
        substitutions: subs || [],
        success: true 
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    )

  } catch (error) {
    console.error('Error in get-substitutions function:', error)
    return new Response(
      JSON.stringify({ 
        error: 'Failed to get substitutions',
        details: error.message 
      }),
      { 
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    )
  }
})