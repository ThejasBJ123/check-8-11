import { z } from 'zod';

// Schema for Crop Recommendation
export const CropRecommendationInputSchema = z.object({
  location: z.string().describe('The geographical location for which to recommend crops.'),
});
export type CropRecommendationInput = z.infer<typeof CropRecommendationInputSchema>;

export const CropRecommendationOutputSchema = z.object({
  recommendations: z.array(z.object({
    cropName: z.string().describe('The name of the recommended crop.'),
    reasoning: z.string().describe('The reason why this crop is recommended for the given location.'),
  })),
});
export type CropRecommendationOutput = z.infer<typeof CropRecommendationOutputSchema>;


// Schema for Smart Farming Suggestions
export const SmartFarmingSuggestionsInputSchema = z.object({
  cropType: z.string().describe('The type of crop the user is asking about.'),
  question: z.string().describe('The user\'s question about farming practices.'),
});
export type SmartFarmingSuggestionsInput = z.infer<typeof SmartFarmingSuggestionsInputSchema>;

export const SmartFarmingSuggestionsOutputSchema = z.object({
  suggestion: z.string().describe('The AI-generated suggestion or answer to the user\'s question.'),
});
export type SmartFarmingSuggestionsOutput = z.infer<typeof SmartFarmingSuggestionsOutputSchema>;


// Schema for Soil Health Advice
export const SoilHealthAdviceInputSchema = z.object({
  nitrogenLevel: z.number().describe('The nitrogen level in the soil (e.g., in kg/ha).'),
  phosphorusLevel: z.number().describe('The phosphorus level in the soil (e.g., in kg/ha).'),
  potassiumLevel: z.number().describe('The potassium level in the soil (e.g., in kg/ha).'),
  phLevel: z.number().describe('The pH level of the soil.'),
  targetCrop: z.string().describe('The crop the farmer intends to grow.'),
});
export type SoilHealthAdviceInput = z.infer<typeof SoilHealthAdviceInputSchema>;

export const SoilHealthAdviceOutputSchema = z.object({
  recommendation: z.string().describe('Specific fertilizer types, amounts, and application timing.'),
  analysis: z.string().describe('A brief analysis of the provided soil data and why the recommendation is suitable for the target crop.'),
});
export type SoilHealthAdviceOutput = z.infer<typeof SoilHealthAdviceOutputSchema>;

// Schema for Weather Forecast
export const WeatherConditionEnum = z.enum([
  'Sunny',
  'Cloudy',
  'PartlyCloudy',
  'Rainy',
  'Stormy',
  'Windy',
  'Snowy',
]);
export type WeatherCondition = z.infer<typeof WeatherConditionEnum>;

export const WeatherForecastInputSchema = z.object({
  location: z.string().describe('The location (can be a city name, or "lat,lon" coordinates) to get the weather forecast for.'),
});
export type WeatherForecastInput = z.infer<typeof WeatherForecastInputSchema>;

export const WeatherForecastOutputSchema = z.object({
  current: z.object({
    temperature: z.number().describe('The current temperature in Celsius.'),
    condition: WeatherConditionEnum.describe('The current weather condition.'),
    precipitation: z.number().describe('The current precipitation percentage.'),
    humidity: z.number().describe('The current humidity percentage.'),
    windSpeed: z.number().describe('The current wind speed in km/h.'),
  }),
  hourly: z.array(z.object({
    time: z.string().describe('The time for the forecast (e.g., "3 am", "12 pm").'),
    temperature: z.number().describe('The temperature at that time in Celsius.'),
  })).describe('An array of 8 temperature points for the next 24 hours (every 3 hours).'),
  weekly: z.array(z.object({
    day: z.string().describe('The day of the week (e.g., "Mon", "Tue").'),
    high: z.number().describe('The high temperature for the day in Celsius.'),
    low: z.number().describe('The low temperature for the day in Celsius.'),
    condition: WeatherConditionEnum.describe('The weather condition for the day.'),
  })).describe('A 7-day forecast for the week ahead.'),
});
export type WeatherForecastOutput = z.infer<typeof WeatherForecastOutputSchema>;


// Schema for Chat
export const ChatMessageSchema = z.object({
    role: z.enum(['user', 'model']),
    content: z.string(),
});
export type ChatMessage = z.infer<typeof ChatMessageSchema>;

export const ChatInputSchema = z.object({
  history: z.array(ChatMessageSchema),
  newMessage: z.string(),
});
export type ChatInput = z.infer<typeof ChatInputSchema>;

export const ChatOutputSchema = z.object({
  response: z.string(),
});
export type ChatOutput = z.infer<typeof ChatOutputSchema>;


// Schema for Plant Diagnosis
export const DiagnosePlantInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of a plant, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type DiagnosePlantInput = z.infer<typeof DiagnosePlantInputSchema>;

export const DiagnosePlantOutputSchema = z.object({
  identification: z.object({
    isPlant: z.boolean().describe('Whether or not the input is a plant.'),
    commonName: z.string().describe('The name of the identified plant.'),
    latinName: z.string().describe('The Latin name of the identified plant.'),
  }),
  diagnosis: z.object({
    isHealthy: z.boolean().describe('Whether or not the plant is healthy.'),
    diagnosis: z.string().describe("The diagnosis of the plant's health."),
    treatment: z.string().describe("Suggested treatment for any issues found."),
  }),
});
export type DiagnosePlantOutput = z.infer<typeof DiagnosePlantOutputSchema>;

// Schema for Media Analysis
export const DiagnoseMediaInputSchema = z.object({
  mediaDataUri: z
    .string()
    .describe(
      "An image or video file, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type DiagnoseMediaInput = z.infer<typeof DiagnoseMediaInputSchema>;

export const DiagnoseMediaOutputSchema = z.object({
    description: z.string().describe('A general description of the contents of the image or video, focusing on agricultural elements.'),
});
export type DiagnoseMediaOutput = z.infer<typeof DiagnoseMediaOutputSchema>;


// Schema for Crop Suggestion from Soil Data
export const CropSuggestionFromSoilInputSchema = z.object({
  nitrogenLevel: z.number().describe('The nitrogen level in the soil (e.g., in kg/ha).'),
  phosphorusLevel: z.number().describe('The phosphorus level in the soil (e.g., in kg/ha).'),
  potassiumLevel: z.number().describe('The potassium level in the soil (e.g., in kg/ha).'),
  phLevel: z.number().describe('The pH level of the soil.'),
});
export type CropSuggestionFromSoilInput = z.infer<typeof CropSuggestionFromSoilInputSchema>;

export const CropSuggestionFromSoilOutputSchema = z.object({
  recommendations: z.array(z.object({
    cropName: z.string().describe('The name of the recommended crop.'),
    reasoning: z.string().describe('The reason this crop is recommended based on the soil data.'),
  })),
});
export type CropSuggestionFromSoilOutput = z.infer<typeof CropSuggestionFromSoilOutputSchema>;
