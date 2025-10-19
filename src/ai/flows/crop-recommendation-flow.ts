'use server';
/**
 * @fileOverview This file defines a Genkit flow for providing crop recommendations based on a farmer's location.
 *
 * It includes:
 * - `getCropRecommendation`: A function to initiate the crop recommendation process.
 * - `CropRecommendationInput`: The input type for the `getCropRecommendation` function, including location information.
 * - `CropRecommendationOutput`: The output type for the `getCropRecommendation` function, providing a list of recommended crops.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const CropRecommendationInputSchema = z.object({
  location: z
    .string()
    .describe(
      'The location of the farm for which crop recommendations are needed. This should be a general location like city and state.'
    ),
});
export type CropRecommendationInput = z.infer<typeof CropRecommendationInputSchema>;

const CropRecommendationOutputSchema = z.object({
  recommendedCrops: z
    .array(z.string())
    .describe('A list of recommended crops suitable for the specified location.'),
  reasoning: z
    .string()
    .describe('The AI reasoning behind crop recommendations, and factors considered.'),
});
export type CropRecommendationOutput = z.infer<typeof CropRecommendationOutputSchema>;

export async function getCropRecommendation(
  input: CropRecommendationInput
): Promise<CropRecommendationOutput> {
  return cropRecommendationFlow(input);
}

const cropRecommendationPrompt = ai.definePrompt({
  name: 'cropRecommendationPrompt',
  input: {schema: CropRecommendationInputSchema},
  output: {schema: CropRecommendationOutputSchema},
  prompt: `You are an AI assistant designed to provide crop recommendations to farmers based on their location. Consider climate, soil type, common local crops, and market demand.

  Location: {{{location}}}

  Based on the location provided, what crops would you recommend that the farmer plant, and why? Provide a list of recommended crops, and reasoning behind crop recommendations, and factors considered.
  Format the response as a JSON object with 'recommendedCrops' and 'reasoning' fields.
  `,
});

const cropRecommendationFlow = ai.defineFlow(
  {
    name: 'cropRecommendationFlow',
    inputSchema: CropRecommendationInputSchema,
    outputSchema: CropRecommendationOutputSchema,
  },
  async input => {
    const {output} = await cropRecommendationPrompt(input);
    return output!;
  }
);
