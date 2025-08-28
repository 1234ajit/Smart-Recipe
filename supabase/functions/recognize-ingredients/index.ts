import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { HfInference } from 'https://esm.sh/@huggingface/inference@2.3.2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    const HUGGING_FACE_API_KEY = Deno.env.get('HUGGING_FACE_API_KEY')
    if (!HUGGING_FACE_API_KEY) {
      throw new Error('HUGGING_FACE_API_KEY is not configured')
    }

    console.log('Received request to recognize ingredients')

    const formData = await req.formData()
    const imageFile = formData.get('image') as File
    
    if (!imageFile) {
      return new Response(
        JSON.stringify({ error: 'No image file provided' }),
        { 
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      )
    }

    console.log('Processing image:', imageFile.name, 'Size:', imageFile.size)

    const hf = new HfInference(HUGGING_FACE_API_KEY)

    // Convert file to arrayBuffer for HuggingFace
    const imageBuffer = await imageFile.arrayBuffer()

    // Use image classification model to detect food items
    const result = await hf.imageClassification({
      data: imageBuffer,
      model: 'google/vit-base-patch16-224',
    })

    console.log('HuggingFace result:', result)

    // Filter and map results to food ingredients
    const foodKeywords = [
      'banana', 'apple', 'orange', 'tomato', 'potato', 'carrot', 'onion', 
      'garlic', 'pepper', 'broccoli', 'lettuce', 'spinach', 'cucumber',
      'chicken', 'beef', 'pork', 'fish', 'salmon', 'egg', 'cheese',
      'bread', 'pasta', 'rice', 'bean', 'corn', 'mushroom', 'avocado',
      'lemon', 'lime', 'strawberry', 'grape', 'pineapple', 'mango'
    ]

    const recognizedIngredients = result
      .filter(item => {
        const label = item.label.toLowerCase()
        return foodKeywords.some(keyword => 
          label.includes(keyword) || 
          keyword.includes(label.split(',')[0].trim())
        )
      })
      .slice(0, 10) // Limit to top 10 results
      .map(item => ({
        ingredient: item.label.split(',')[0].trim().toLowerCase(),
        confidence: Math.round(item.score * 100)
      }))

    console.log('Recognized ingredients:', recognizedIngredients)

    return new Response(
      JSON.stringify({ 
        ingredients: recognizedIngredients,
        success: true 
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    )

  } catch (error) {
    console.error('Error in recognize-ingredients function:', error)
    return new Response(
      JSON.stringify({ 
        error: 'Failed to recognize ingredients',
        details: error.message 
      }),
      { 
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    )
  }
})