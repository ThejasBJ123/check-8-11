'use client';

import { useState, useRef, DragEvent } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { getCropRecommendation, type CropRecommendationOutput } from '@/ai/flows/crop-recommendation-flow';
import { getSmartFarmingSuggestions, type SmartFarmingOutput } from '@/ai/flows/smart-farming-suggestions-flow';
import { cn } from '@/lib/utils';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Loader2, Bot, Lightbulb, Camera, Upload, Wind, TestTube2, Image as ImageIcon } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

const cropRecSchema = z.object({
  location: z.string().min(3, 'Location is required'),
});

const smartFarmSchema = z.object({
  cropType: z.string().min(3, 'Crop type is required'),
  location: z.string().min(3, 'Location is required'),
  soilType: z.string().min(3, 'Soil type is required'),
  environmentalConditions: z.string().min(10, 'Please describe the conditions'),
});

const weatherData = [
    { day: 'Mon', temperature: 22 },
    { day: 'Tue', temperature: 24 },
    { day: 'Wed', temperature: 23 },
    { day: 'Thu', temperature: 25 },
    { day: 'Fri', temperature: 26 },
    { day: 'Sat', temperature: 28 },
    { day: 'Sun', temperature: 27 },
];

export default function AiToolsPage() {
  const [cropResult, setCropResult] = useState<CropRecommendationOutput | null>(null);
  const [farmResult, setFarmResult] = useState<SmartFarmingOutput | null>(null);
  const [diseaseResult, setDiseaseResult] = useState<string | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const [isCropLoading, setIsCropLoading] = useState(false);
  const [isFarmLoading, setIsFarmLoading] = useState(false);
  const [isDiseaseLoading, setIsDiseaseLoading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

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
      toast({ variant: 'destructive', title: 'Error', description: 'Could not fetch crop recommendations.' });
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
      toast({ variant: 'destructive', title: 'Error', description: 'Could not fetch farming suggestions.' });
    } finally {
      setIsFarmLoading(false);
    }
  }

  const handleDiseaseDetection = async (file: File) => {
    if (!file) return;
    setIsDiseaseLoading(true);
    setDiseaseResult(null);

    const reader = new FileReader();
    reader.onload = (e) => {
        setImagePreview(e.target?.result as string);
    };
    reader.readAsDataURL(file);

    // Simulate AI processing
    await new Promise(res => setTimeout(res, 1500));
    setDiseaseResult("Detected early signs of blight. Recommended treatment: Apply a fungicide and ensure proper air circulation.");
    setIsDiseaseLoading(false);
    toast({ title: 'Analysis Complete', description: 'Disease detection results are ready.' });
  };
  
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      handleDiseaseDetection(file);
    }
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      handleDiseaseDetection(file);
    } else {
        toast({
            variant: 'destructive',
            title: 'Invalid File Type',
            description: 'Please upload an image file.',
        });
    }
  };

  return (
    <div>
      <h1 className="font-headline text-3xl font-bold tracking-tight">AI Powered Tools</h1>
      <p className="text-muted-foreground">Get intelligent insights for your farm.</p>

      <div className="mt-8 grid gap-8 lg:grid-cols-1">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Bot className="h-6 w-6" /> Crop Recommendation</CardTitle>
            <CardDescription>Find the best crops to plant in your area based on location, soil, and season.</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...cropForm}>
              <form onSubmit={cropForm.handleSubmit(onCropSubmit)} className="space-y-4">
                <FormField control={cropForm.control} name="location" render={({ field }) => (
                  <FormItem><FormLabel>Your Location</FormLabel><FormControl><Input placeholder="e.g., Central Valley, California" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <Button type="submit" disabled={isCropLoading}>
                  {isCropLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Get Recommendation
                </Button>
              </form>
            </Form>
            {isCropLoading && <div className="mt-4 text-center"><Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" /></div>}
            {cropResult && (
              <div className="mt-6 space-y-4 rounded-lg border p-4">
                <h3 className="font-semibold">Recommended Crops:</h3>
                <div className="flex flex-wrap gap-2">{cropResult.recommendedCrops.map((crop) => <Badge key={crop}>{crop}</Badge>)}</div>
                <h3 className="font-semibold mt-4">Reasoning:</h3>
                <p className="text-sm text-muted-foreground">{cropResult.reasoning}</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Camera className="h-6 w-6" /> Disease Detection</CardTitle>
            <CardDescription>Upload an image of a crop leaf to detect diseases.</CardDescription>
          </CardHeader>
          <CardContent>
            <input type="file" accept="image/*" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
            <div
              className={cn(
                "relative flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-lg cursor-pointer hover:bg-muted transition-colors",
                isDragging ? "border-primary bg-muted" : "border-border"
              )}
              onClick={() => fileInputRef.current?.click()}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              {isDiseaseLoading ? (
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              ) : imagePreview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={imagePreview} alt="Uploaded crop leaf" className="h-full w-full object-cover rounded-md" />
              ) : (
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  <Upload className="w-8 h-8 mb-4 text-muted-foreground" />
                  <p className="mb-2 text-sm text-muted-foreground">
                    <span className="font-semibold">Click to upload</span> or drag and drop
                  </p>
                  <p className="text-xs text-muted-foreground">PNG, JPG, or GIF (MAX. 800x400px)</p>
                </div>
              )}
            </div>
            {diseaseResult && (
              <Alert className="mt-6">
                <Bot className="h-4 w-4" />
                <AlertTitle>Detection Result</AlertTitle>
                <AlertDescription>{diseaseResult}</AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Lightbulb className="h-6 w-6" /> Smart Farming Suggestions</CardTitle>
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
                  {isFarmLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Get Suggestions
                </Button>
              </form>
            </Form>
             {isFarmLoading && <div className="mt-4 text-center"><Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" /></div>}
            {farmResult && (
                <div className="mt-6 space-y-6 rounded-lg border p-4">
                    <div><h3 className="font-semibold">Irrigation Suggestion:</h3><p className="text-sm text-muted-foreground">{farmResult.irrigationSuggestion}</p></div>
                    <div><h3 className="font-semibold">Fertilization Suggestion:</h3><p className="text-sm text-muted-foreground">{farmResult.fertilizationSuggestion}</p></div>
                    <div><h3 className="font-semibold">Pest Control Suggestion:</h3><p className="text-sm text-muted-foreground">{farmResult.pestControlSuggestion}</p></div>
                </div>
            )}
          </CardContent>
        </Card>

        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2"><Wind className="h-6 w-6" /> Weather Forecast</CardTitle>
                <CardDescription>7-day weather forecast and alerts for your crops.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="h-[200px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={weatherData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="day" />
                            <YAxis />
                            <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--background))' }} />
                            <Legend />
                            <Line type="monotone" dataKey="temperature" stroke="hsl(var(--primary))" name="Temp (°C)" />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            </CardContent>
        </Card>

        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2"><TestTube2 className="h-6 w-6" /> Soil Health Advice</CardTitle>
                <CardDescription>Upload soil test results and get fertilizer recommendations.</CardDescription>
            </CardHeader>
            <CardContent>
                <p className="text-muted-foreground">Soil health advice feature coming soon.</p>
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
