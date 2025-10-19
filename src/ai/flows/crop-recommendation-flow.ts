'use server';
/**
 * @fileOverview Provides AI-driven crop recommendations.
 *
 * - cropRecommendation - A function that returns crop recommendations.
 * - CropRecommendationInput - The input type for the cropRecommendation function.
 * - CropRecommendationOutput - The return type for the cropRecommendation function.
 */

import { ai } from '@/ai/genkit';
import { CropRecommendationInputSchema, CropRecommendationOutputSchema, type CropRecommendationInput, type CropRecommendationOutput } from '@/ai/schemas';


export async function cropRecommendation(
  input: CropRecommendationInput
): Promise<CropRecommendationOutput> {
  return await cropRecommendationFlow(input);
}

const cropRecommendationFlow = ai.defineFlow(
  {
    name: 'cropRecommendationFlow',
    inputSchema: CropRecommendationInputSchema,
    outputSchema: CropRecommendationOutputSchema,
  },
  async (input) => {
    const prompt = `You are an expert agricultural advisor. Based on the following location, recommend three suitable crops to grow. Provide a brief reasoning for each recommendation, considering typical climate and soil conditions for that area.

Location: ${input.location}

Provide the output in the format specified.
`;

    const llmResponse = await ai.generate({
      prompt: prompt,
      output: {
        schema: CropRecommendationOutputSchema,
      },
    });

    return llmResponse.output()!;
  }
);
