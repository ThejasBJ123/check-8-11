'use server';
/**
 * @fileOverview Provides a conversational AI chat agent.
 *
 * - chat - A function that handles a conversation turn.
 * - ChatInput - The input type for the chat function.
 * - ChatOutput - The return type for the chat function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { ChatInputSchema, ChatOutputSchema, type ChatInput, type ChatOutput } from '@/ai/schemas';
import { Message, Part } from 'genkit';


export async function chat(
  input: ChatInput
): Promise<ChatOutput> {
  return await chatFlow(input);
}

const chatFlow = ai.defineFlow(
  {
    name: 'chatFlow',
    inputSchema: ChatInputSchema,
    outputSchema: ChatOutputSchema,
  },
  async (input) => {

    const history: Message[] = input.history.map(msg => ({
        role: msg.role,
        content: [{ text: msg.content }] as Part[]
    }));

    const llmResponse = await ai.generate({
      prompt: input.newMessage,
      history: history,
      config: {
        temperature: 0.7,
      }
    });

    return {
      response: llmResponse.text,
    };
  }
);
