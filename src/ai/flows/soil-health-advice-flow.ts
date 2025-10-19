'use server';

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

export const SoilHealthAdviceInputSchema = z.object({
  cropType: z.string().describe('The type of crop the farmer wants to grow.'),
  phLevel: z.number().describe('The pH level of the soil.'),
  nitrogenLevel: z.number().describe('The nitrogen level in the soil (in kg/ha).'),
  phosphorusLevel: z.number().describe('The phosphorus level in the soil (in kg/ha).'),
  potassiumLevel: z.number().describe('The potassium level in the soil (in kg/ha).'),
});
export type SoilHealthAdviceInput = z.infer<typeof SoilHealthAdviceInputSchema>;

export const SoilHealthAdviceOutputSchema = z.object({
  recommendation: z
    .string()
    .describe('A detailed fertilizer recommendation, including types and amounts.'),
  reasoning: z
    .string()
    .describe('A clear explanation for the recommendation, referencing the provided soil data.'),
});
export type SoilHealthAdviceOutput = z.infer<typeof SoilHealthAdviceOutputSchema>;

const soilHealthAdvicePrompt = ai.definePrompt({
  name: 'soilHealthAdvicePrompt',
  input: {schema: SoilHealthAdviceInputSchema},
  output: {schema: SoilHealthAdviceOutputSchema},
  prompt: `You are an expert agronomist specializing in soil health.

Based on the soil test results and the target crop provided, generate a specific fertilizer recommendation. Explain your reasoning clearly.

Target Crop: {{{cropType}}}
Soil pH: {{{phLevel}}}
Nitrogen (N): {{{nitrogenLevel}}} kg/ha
Phosphorus (P): {{{phosphorusLevel}}} kg/ha
Potassium (K): {{{potassiumLevel}}} kg/ha

Provide a detailed recommendation for the types and amounts of fertilizer needed to optimize the soil for the target crop. Also, provide the reasoning behind your recommendation based on the nutrient levels.`,
});

const soilHealthAdviceFlow = ai.defineFlow(
  {
    name: 'soilHealthAdviceFlow',
    inputSchema: SoilHealthAdviceInputSchema,
    outputSchema: SoilHealthAdviceOutputSchema,
  },
  async input => {
    const {output} = await soilHealthAdvicePrompt(input);
    return output!;
  }
);

/**
 * @fileOverview Provides AI-driven soil health and fertilizer recommendations.
 *
 * This flow takes soil test data (pH, N, P, K) and a target crop, then returns
 * a specific fertilizer recommendation and the reasoning behind it.
 */
export async function getSoilHealthAdvice(
  input: SoilHealthAdviceInput
): Promise<SoilHealthAdviceOutput> {
  return soilHealthAdviceFlow(input);
}
