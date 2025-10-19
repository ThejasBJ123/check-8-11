'use server';
/**
 * @fileOverview Provides AI-driven soil health advice.
 *
 * - soilHealthAdvice - A function that returns fertilizer recommendations.
 */

import { ai } from '@/ai/genkit';
import { SoilHealthAdviceInputSchema, SoilHealthAdviceOutputSchema, type SoilHealthAdviceInput, type SoilHealthAdviceOutput } from '@/ai/schemas';


export async function soilHealthAdvice(
  input: SoilHealthAdviceInput
): Promise<SoilHealthAdviceOutput> {
  return await soilHealthAdviceFlow(input);
}

const soilHealthAdviceFlow = ai.defineFlow(
  {
    name: 'soilHealthAdviceFlow',
    inputSchema: SoilHealthAdviceInputSchema,
    outputSchema: SoilHealthAdviceOutputSchema,
  },
  async (input) => {
    const prompt = `You are an expert soil scientist and agricultural advisor. Based on the provided soil test results and the target crop, generate a specific fertilizer recommendation and a brief analysis.

Soil Test Results:
- Nitrogen (N): ${input.nitrogenLevel} kg/ha
- Phosphorus (P): ${input.phosphorusLevel} kg/ha
- Potassium (K): ${input.potassiumLevel} kg/ha
- pH Level: ${input.phLevel}

Target Crop: ${input.targetCrop}

Provide a detailed fertilizer recommendation, including types of fertilizers (e.g., Urea, DAP, MOP), application rates in kg/ha, and ideal timing (e.g., at planting, top dressing at 30 days).
Also, provide a brief analysis explaining how the soil's current nutrient levels and pH relate to the needs of the target crop and justify your recommendation.
`;

    const llmResponse = await ai.generate({
      prompt: prompt,
      output: {
        schema: SoilHealthAdviceOutputSchema,
      },
    });

    return llmResponse.output()!;
  }
);
