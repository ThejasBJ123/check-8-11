'use server';
/**
 * @fileOverview Provides AI-driven smart farming suggestions.
 *
 * - smartFarmingSuggestions - A function that returns farming advice.
 * - SmartFarmingSuggestionsInput - The input type for the smartFarmingSuggestions function.
 * - SmartFarmingSuggestionsOutput - The return type for the smartFarmingSuggestions function.
 */

import { ai } from '@/ai/genkit';
import { SmartFarmingSuggestionsInputSchema, SmartFarmingSuggestionsOutputSchema, type SmartFarmingSuggestionsInput, type SmartFarmingSuggestionsOutput } from '@/ai/schemas';

export async function smartFarmingSuggestions(
  input: SmartFarmingSuggestionsInput
): Promise<SmartFarmingSuggestionsOutput> {
  return await smartFarmingSuggestionsFlow(input);
}

const smartFarmingSuggestionsFlow = ai.defineFlow(
  {
    name: 'smartFarmingSuggestionsFlow',
    inputSchema: SmartFarmingSuggestionsInputSchema,
    outputSchema: SmartFarmingSuggestionsOutputSchema,
  },
  async (input) => {
    const prompt = `You are an expert agricultural AI assistant. A farmer has a question about their crop. Provide a concise and practical suggestion.

Crop Type: ${input.cropType}
Question: ${input.question}

Provide a helpful suggestion in the format specified.
`;

    const llmResponse = await ai.generate({
      prompt: prompt,
      output: {
        schema: SmartFarmingSuggestionsOutputSchema,
      },
    });

    return llmResponse.output()!;
  }
);
