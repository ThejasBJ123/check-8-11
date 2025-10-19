'use server';
/**
 * @fileOverview Provides AI-driven weather forecasts.
 *
 * - weatherForecast - A function that returns weather data.
 * - WeatherForecastInput - The input type for the weatherForecast function.
 * - WeatherForecastOutput - The return type for the weatherForecast function.
 */

import { ai } from '@/ai/genkit';
import { WeatherForecastInputSchema, WeatherForecastOutputSchema, type WeatherForecastInput, type WeatherForecastOutput } from '@/ai/schemas';

export async function weatherForecast(
  input: WeatherForecastInput
): Promise<WeatherForecastOutput> {
  return await weatherForecastFlow(input);
}

const weatherForecastFlow = ai.defineFlow(
  {
    name: 'weatherForecastFlow',
    inputSchema: WeatherForecastInputSchema,
    outputSchema: WeatherForecastOutputSchema,
  },
  async (input) => {
    const prompt = `You are a weather forecasting service. Based on the following location, provide a detailed weather forecast. The forecast must include the current weather, an hourly temperature forecast for the next 24 hours (in 3-hour intervals), and a 7-day weekly forecast.

The location can be a city name or latitude,longitude coordinates. Use the most specific location information available.

Location: ${input.location}

Today is ${new Date().toLocaleDateString('en-US', { weekday: 'long' })}. The weekly forecast should start from tomorrow.

The output must be in the specified JSON format. The 'condition' fields must be one of the allowed enum values. The hourly forecast must contain exactly 8 data points. The weekly forecast must contain exactly 7 data points.
`;

    const llmResponse = await ai.generate({
      prompt: prompt,
      output: {
        schema: WeatherForecastOutputSchema,
      },
      config: {
        temperature: 0.2, // Lower temperature for more deterministic, factual output
      }
    });

    return llmResponse.output()!;
  }
);
