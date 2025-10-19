import { z } from 'zod';

// Schema for Crop Recommendation
export const CropRecommendationInputSchema = z.object({
  location: z.string().describe('The geographical location for which to recommend crops.'),
});
export type CropRecommendationInput = z.infer<typeof CropRecommendationInputSchema>;

export const CropRecommendationOutputSchema = z.object({
  recommendations: z.array(z.object({
    cropName: z.string().describe('The name of the recommended crop.'),
    reasoning: z.string().describe('The reason why this crop is recommended for the given location.'),
  })),
});
export type CropRecommendationOutput = z.infer<typeof CropRecommendationOutputSchema>;


// Schema for Smart Farming Suggestions
export const SmartFarmingSuggestionsInputSchema = z.object({
  cropType: z.string().describe('The type of crop the user is asking about.'),
  question: z.string().describe('The user\'s question about farming practices.'),
});
export type SmartFarmingSuggestionsInput = z.infer<typeof SmartFarmingSuggestionsInputSchema>;

export const SmartFarmingSuggestionsOutputSchema = z.object({
  suggestion: z.string().describe('The AI-generated suggestion or answer to the user\'s question.'),
});
export type SmartFarmingSuggestionsOutput = z.infer<typeof SmartFarmingSuggestionsOutputSchema>;


// Schema for Soil Health Advice
export const SoilHealthAdviceInputSchema = z.object({
  nitrogenLevel: z.number().describe('The nitrogen level in the soil (e.g., in kg/ha).'),
  phosphorusLevel: z.number().describe('The phosphorus level in the soil (e.g., in kg/ha).'),
  potassiumLevel: z.number().describe('The potassium level in the soil (e.g., in kg/ha).'),
  phLevel: z.number().describe('The pH level of the soil.'),
  targetCrop: z.string().describe('The crop the farmer intends to grow.'),
});
export type SoilHealthAdviceInput = z.infer<typeof SoilHealthAdviceInputSchema>;

export const SoilHealthAdviceOutputSchema = z.object({
  recommendation: z.string().describe('Specific fertilizer types, amounts, and application timing.'),
  analysis: z.string().describe('A brief analysis of the provided soil data and why the recommendation is suitable for the target crop.'),
});
export type SoilHealthAdviceOutput = z.infer<typeof SoilHealthAdviceOutputSchema>;
