'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { getCropRecommendation, type CropRecommendationOutput } from '@/ai/flows/crop-recommendation-flow';
import { getSmartFarmingSuggestions, type SmartFarmingOutput } from '@/ai/flows/smart-farming-suggestions-flow';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Loader2, Bot, Lightbulb } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

const cropRecSchema = z.object({
  location: z.string().min(3, 'Location is required'),
});

const smartFarmSchema = z.object({
  cropType: z.string().min(3, 'Crop type is required'),
  location: z.string().min(3, 'Location is required'),
  soilType: z.string().min(3, 'Soil type is required'),
  environmentalConditions: z.string().min(10, 'Please describe the conditions'),
});

export default function AiToolsPage() {
  const [cropResult, setCropResult] = useState<CropRecommendationOutput | null>(null);
  const [farmResult, setFarmResult] = useState<SmartFarmingOutput | null>(null);
  const [isCropLoading, setIsCropLoading] = useState(false);
  const [isFarmLoading, setIsFarmLoading] = useState(false);

  const cropForm = useForm<z.infer<typeof cropRecSchema>>({
    resolver: zodResolver(cropRecSchema),
    defaultValues: { location: '' },
  });

  const farmForm = useForm<z.infer<typeof smartFarmSchema>>({
    resolver: zodResolver(smartFarmSchema),
    defaultValues: {
      cropType: '',
      location: '',
      soilType: '',
      environmentalConditions: '',
    },
  });

  async function onCropSubmit(values: z.infer<typeof cropRecSchema>) {
    setIsCropLoading(true);
    setCropResult(null);
    try {
      const result = await getCropRecommendation(values);
      setCropResult(result);
    } catch (error) {
      console.error('Error getting crop recommendation:', error);
    } finally {
      setIsCropLoading(false);
    }
  }

  async function onFarmSubmit(values: z.infer<typeof smartFarmSchema>) {
    setIsFarmLoading(true);
    setFarmResult(null);
    try {
      const result = await getSmartFarmingSuggestions(values);
      setFarmResult(result);
    } catch (error) {
      console.error('Error getting smart farming suggestions:', error);
    } finally {
      setIsFarmLoading(false);
    }
  }

  return (
    <div>
      <h1 className="font-headline text-3xl font-bold tracking-tight">AI Powered Tools</h1>
      <p className="text-muted-foreground">Get intelligent insights for your farm.</p>

      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bot className="h-6 w-6" /> Crop Recommendation
            </CardTitle>
            <CardDescription>Find the best crops to plant in your area.</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...cropForm}>
              <form onSubmit={cropForm.handleSubmit(onCropSubmit)} className="space-y-4">
                <FormField
                  control={cropForm.control}
                  name="location"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Your Location</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Central Valley, California" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" disabled={isCropLoading}>
                  {isCropLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Get Recommendation
                </Button>
              </form>
            </Form>
            {isCropLoading && <div className="mt-4 text-center"><Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" /></div>}
            {cropResult && (
              <div className="mt-6 space-y-4 rounded-lg border p-4">
                <h3 className="font-semibold">Recommended Crops:</h3>
                <div className="flex flex-wrap gap-2">
                  {cropResult.recommendedCrops.map((crop) => (
                    <Badge key={crop}>{crop}</Badge>
                  ))}
                </div>
                <h3 className="font-semibold mt-4">Reasoning:</h3>
                <p className="text-sm text-muted-foreground">{cropResult.reasoning}</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lightbulb className="h-6 w-6" /> Smart Farming Suggestions
            </CardTitle>
            <CardDescription>Get AI advice on irrigation, fertilization, and pest control.</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...farmForm}>
              <form onSubmit={farmForm.handleSubmit(onFarmSubmit)} className="space-y-4">
                <FormField name="cropType" control={farmForm.control} render={({ field }) => (
                  <FormItem><FormLabel>Crop Type</FormLabel><FormControl><Input placeholder="e.g., Tomato" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                 <FormField name="location" control={farmForm.control} render={({ field }) => (
                  <FormItem><FormLabel>Location</FormLabel><FormControl><Input placeholder="e.g., Punjab, India" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                 <FormField name="soilType" control={farmForm.control} render={({ field }) => (
                  <FormItem><FormLabel>Soil Type</FormLabel><FormControl><Input placeholder="e.g., Loamy" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                 <FormField name="environmentalConditions" control={farmForm.control} render={({ field }) => (
                  <FormItem><FormLabel>Current Environmental Conditions</FormLabel><FormControl><Textarea placeholder="e.g., Hot and dry, last rainfall 2 weeks ago." {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <Button type="submit" disabled={isFarmLoading}>
                  {isFarmLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Get Suggestions
                </Button>
              </form>
            </Form>
             {isFarmLoading && <div className="mt-4 text-center"><Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" /></div>}
            {farmResult && (
                <div className="mt-6 space-y-6 rounded-lg border p-4">
                    <div>
                        <h3 className="font-semibold">Irrigation Suggestion:</h3>
                        <p className="text-sm text-muted-foreground">{farmResult.irrigationSuggestion}</p>
                    </div>
                    <div>
                        <h3 className="font-semibold">Fertilization Suggestion:</h3>
                        <p className="text-sm text-muted-foreground">{farmResult.fertilizationSuggestion}</p>
                    </div>
                    <div>
                        <h3 className="font-semibold">Pest Control Suggestion:</h3>
                        <p className="text-sm text-muted-foreground">{farmResult.pestControlSuggestion}</p>
                    </div>
                </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
