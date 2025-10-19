'use server';
/**
 * @fileOverview A plant problem diagnosis AI agent.
 *
 * - diagnosePlant - A function that handles the plant diagnosis process.
 * - DiagnosePlantInput - The input type for the diagnosePlant function.
 * - DiagnosePlantOutput - The return type for the diagnosePlant function.
 */

import { ai } from '@/ai/genkit';
import {
  DiagnosePlantInputSchema,
  DiagnosePlantOutputSchema,
  type DiagnosePlantInput,
  type DiagnosePlantOutput,
} from '@/ai/schemas';

export async function diagnosePlant(
  input: DiagnosePlantInput
): Promise<DiagnosePlantOutput> {
  return await diagnosePlantFlow(input);
}

const prompt = ai.definePrompt({
  name: 'diagnosePlantPrompt',
  input: { schema: DiagnosePlantInputSchema },
  output: { schema: DiagnosePlantOutputSchema },
  prompt: `You are an expert botanist specializing in diagnosing plant illnesses.

You will be provided with a photo of a plant.

First, identify the plant. If it is not a plant, set the isPlant field to false and return.

If it is a plant, proceed to diagnose its health. Determine if the plant is healthy. If it is not healthy, provide a diagnosis of the problem and suggest a course of treatment.

Use the following as the primary source of information about the plant.

Photo: {{media url=photoDataUri}}`,
});

const diagnosePlantFlow = ai.defineFlow(
  {
    name: 'diagnosePlantFlow',
    inputSchema: DiagnosePlantInputSchema,
    outputSchema: DiagnosePlantOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
