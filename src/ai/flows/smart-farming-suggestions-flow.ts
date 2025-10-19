'use server';

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SmartFarmingInputSchema = z.object({
  cropType: z.string().describe('The type of crop being grown.'),
  location: z.string().describe('The geographical location of the farm.'),
  soilType: z.string().describe('The type of soil on the farm.'),
  environmentalConditions: z
    .string()
    .describe('Description of current environmental conditions.'),
});
export type SmartFarmingInput = z.infer<typeof SmartFarmingInputSchema>;

const SmartFarmingOutputSchema = z.object({
  irrigationSuggestion: z
    .string()
    .describe('AI-driven suggestion for irrigation practices.'),
  fertilizationSuggestion: z
    .string()
    .describe('AI-driven suggestion for fertilization strategies.'),
  pestControlSuggestion: z
    .string()
    .describe('AI-driven suggestion for pest control methods.'),
});
export type SmartFarmingOutput = z.infer<typeof SmartFarmingOutputSchema>;


/**
 * @fileOverview AI-powered smart farming suggestions flow.
 *
 * This file defines a Genkit flow that provides farmers with AI-driven suggestions
 * on irrigation, fertilization, and pest control based on their crop and location.
 *
 * @module src/ai/flows/smart-farming-suggestions-flow.ts
 *
 * @exported
 * - `getSmartFarmingSuggestions` - An async function that takes `SmartFarmingInput` and returns `SmartFarmingOutput`.
 * - `SmartFarmingInput` - The input type for the `getSmartFarmingSuggestions` function.
 * - `SmartFarmingOutput` - The output type for the `getSmartFarmingSuggestions` function.
 */
export async function getSmartFarmingSuggestions(
  input: SmartFarmingInput
): Promise<SmartFarmingOutput> {
  return smartFarmingSuggestionsFlow(input);
}

const smartFarmingSuggestionsPrompt = ai.definePrompt({
  name: 'smartFarmingSuggestionsPrompt',
  input: {schema: SmartFarmingInputSchema},
  output: {schema: SmartFarmingOutputSchema},
  prompt: `You are an expert agricultural advisor providing smart farming suggestions.

  Based on the provided crop type, location, soil type, and environmental conditions, generate suggestions for irrigation, fertilization, and pest control.

  Crop Type: {{{cropType}}}
  Location: {{{location}}}
  Soil Type: {{{soilType}}}
  Environmental Conditions: {{{environmentalConditions}}}

  Provide specific and actionable suggestions for each category:
  - Irrigation
  - Fertilization
  - Pest Control`,
});

const smartFarmingSuggestionsFlow = ai.defineFlow(
  {
    name: 'smartFarmingSuggestionsFlow',
    inputSchema: SmartFarmingInputSchema,
    outputSchema: SmartFarmingOutputSchema,
  },
  async input => {
    const {output} = await smartFarmingSuggestionsPrompt(input);
    return output!;
  }
);
