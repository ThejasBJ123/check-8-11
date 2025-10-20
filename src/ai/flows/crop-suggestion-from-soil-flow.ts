'use server';
/**
 * @fileOverview Provides AI-driven crop suggestions based on soil data.
 *
 * - cropSuggestionFromSoil - A function that returns crop recommendations from soil analysis.
 */

import { ai } from '@/ai/genkit';
import { CropSuggestionFromSoilInputSchema, CropSuggestionFromSoilOutputSchema, type CropSuggestionFromSoilInput, type CropSuggestionFromSoilOutput } from '@/ai/schemas';

export async function cropSuggestionFromSoil(
  input: CropSuggestionFromSoilInput
): Promise<CropSuggestionFromSoilOutput> {
  return await cropSuggestionFromSoilFlow(input);
}

const cropSuggestionFromSoilFlow = ai.defineFlow(
  {
    name: 'cropSuggestionFromSoilFlow',
    inputSchema: CropSuggestionFromSoilInputSchema,
    outputSchema: CropSuggestionFromSoilOutputSchema,
  },
  async (input) => {
    const prompt = `You are an expert agronomist. Based on the following soil test results, recommend three suitable crops to grow. Provide a brief, practical reasoning for each recommendation, considering the nutrient levels and pH.

Soil Test Results:
- Nitrogen (N): ${input.nitrogenLevel} kg/ha
- Phosphorus (P): ${input.phosphorusLevel} kg/ha
- Potassium (K): ${input.potassiumLevel} kg/ha
- pH Level: ${input.phLevel}

Provide the output in the specified format.
`;

    const llmResponse = await ai.generate({
      prompt: prompt,
      output: {
        schema: CropSuggestionFromSoilOutputSchema,
      },
    });

    return llmResponse.output!;
  }
);
