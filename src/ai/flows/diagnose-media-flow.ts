'use server';
/**
 * @fileOverview A media diagnosis AI agent.
 *
 * - diagnoseMedia - A function that handles the media diagnosis process.
 * - DiagnoseMediaInput - The input type for the diagnoseMedia function.
 * - DiagnoseMediaOutput - The return type for the diagnoseMedia function.
 */

import { ai } from '@/ai/genkit';
import {
  DiagnoseMediaInputSchema,
  DiagnoseMediaOutputSchema,
  type DiagnoseMediaInput,
  type DiagnoseMediaOutput,
} from '@/ai/schemas';

export async function diagnoseMedia(
  input: DiagnoseMediaInput
): Promise<DiagnoseMediaOutput> {
  return await diagnoseMediaFlow(input);
}

const prompt = ai.definePrompt({
  name: 'diagnoseMediaPrompt',
  input: { schema: DiagnoseMediaInputSchema },
  output: { schema: DiagnoseMediaOutputSchema },
  prompt: `You are an expert in analyzing agricultural images and videos.

You will be provided with an image or a video.

Analyze the media and provide a general description of what you see. Focus on elements relevant to farming, such as crop type, visible health, environment, and any notable objects or conditions.

Media: {{media url=mediaDataUri}}`,
});

const diagnoseMediaFlow = ai.defineFlow(
  {
    name: 'diagnoseMediaFlow',
    inputSchema: DiagnoseMediaInputSchema,
    outputSchema: DiagnoseMediaOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
