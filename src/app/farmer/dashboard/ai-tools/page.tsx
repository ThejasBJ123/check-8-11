'use client';
import { useState, useEffect, useRef } from "react";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, BrainCircuit, UploadCloud, File, Video, Image as ImageIcon, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { cropRecommendation } from "@/ai/flows/crop-recommendation-flow";
import { smartFarmingSuggestions } from "@/ai/flows/smart-farming-suggestions-flow";
import { soilHealthAdvice } from "@/ai/flows/soil-health-advice-flow";
import { diagnoseMedia } from "@/ai/flows/diagnose-media-flow";
import type { DiagnoseMediaOutput } from "@/ai/schemas";

type Suggestion = {
  id: string;
  farmerName: string;
  reportId: string;
  recommendations: { cropName: string; reasoning: string }[];
  timestamp: string;
};

export default function AIToolsPage() {
  const { toast } = useToast();
  const { user } = useAuth();

  // State for Crop Recommendation
  const [location, setLocation] = useState('');
  const [cropRecLoading, setCropRecLoading] = useState(false);
  const [cropRecResult, setCropRecResult] = useState<any>(null);

  // State for Smart Farming Suggestions
  const [cropType, setCropType] = useState('');
  const [query, setQuery] = useState('');
  const [smartFarmingLoading, setSmartFarmingLoading] = useState(false);
  const [smartFarmingResult, setSmartFarmingResult] = useState<any>(null);

  // State for Soil Health Advice
  const [nitrogen, setNitrogen] = useState('');
  const [phosphorus, setPhosphorus] = useState('');
  const [potassium, setPotassium] = useState('');
  const [ph, setPh] = useState('');
  const [targetCrop, setTargetCrop] = useState('');
  const [soilHealthLoading, setSoilHealthLoading] = useState(false);
  const [soilHealthResult, setSoilHealthResult] = useState<any>(null);

  // State for Agent Suggestions
  const [agentSuggestions, setAgentSuggestions] = useState<Suggestion[]>([]);

  // State for Media Analysis
  const [mediaFile, setMediaFile] = useState<File | null>(null);
  const [mediaPreview, setMediaPreview] = useState<string | null>(null);
  const [mediaLoading, setMediaLoading] = useState(false);
  const [mediaResult, setMediaResult] = useState<DiagnoseMediaOutput | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (user?.name) {
      try {
        const allSuggestions = JSON.parse(localStorage.getItem('agri-suggestions') || '[]');
        const userSuggestions = allSuggestions.filter((s: Suggestion) => s.farmerName === user.name);
        setAgentSuggestions(userSuggestions.reverse()); // Show most recent first
      } catch (error) {
        console.error("Could not load suggestions from local storage", error);
      }
    }
  }, [user]);


  const handleCropRecommendation = async (e: React.FormEvent) => {
    e.preventDefault();
    setCropRecLoading(true);
    setCropRecResult(null);
    try {
      const result = await cropRecommendation({ location });
      setCropRecResult(result);
    } catch (error) {
      toast({ title: "Error", description: "Could not get crop recommendations.", variant: "destructive" });
    } finally {
      setCropRecLoading(false);
    }
  };

  const handleSmartFarming = async (e: React.FormEvent) => {
    e.preventDefault();
    setSmartFarmingLoading(true);
    setSmartFarmingResult(null);
    try {
      const result = await smartFarmingSuggestions({ cropType, question: query });
      setSmartFarmingResult(result);
    } catch (error) {
      toast({ title: "Error", description: "Could not get smart farming advice.", variant: "destructive" });
    } finally {
      setSmartFarmingLoading(false);
    }
  };

  const handleSoilHealthAdvice = async (e: React.FormEvent) => {
    e.preventDefault();
    setSoilHealthLoading(true);
    setSoilHealthResult(null);
    try {
      const result = await soilHealthAdvice({
        nitrogenLevel: parseFloat(nitrogen),
        phosphorusLevel: parseFloat(phosphorus),
        potassiumLevel: parseFloat(potassium),
        phLevel: parseFloat(ph),
        targetCrop: targetCrop
      });
      setSoilHealthResult(result);
    } catch (error) {
      toast({ title: "Error", description: "Could not get soil health advice.", variant: "destructive" });
    } finally {
      setSoilHealthLoading(false);
    }
  };

  const handleFileChange = (file: File) => {
    if (!file) return;
    setMediaFile(file);
    setMediaResult(null);
    const reader = new FileReader();
    reader.onloadend = () => {
      setMediaPreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      handleFileChange(files[0]);
    }
  };
  
  const handleMediaAnalysis = async () => {
    if (!mediaPreview) return;
    setMediaLoading(true);
    setMediaResult(null);
    try {
      const result = await diagnoseMedia({ mediaDataUri: mediaPreview });
      setMediaResult(result);
    } catch (error) {
      toast({ title: "Error", description: "Could not analyze the media.", variant: "destructive" });
    } finally {
      setMediaLoading(false);
    }
  };

  const clearMedia = () => {
    setMediaFile(null);
    setMediaPreview(null);
    setMediaResult(null);
  };


  return (
    <div>
      <h1 className="font-headline text-3xl font-bold tracking-tight">
        AI Tools
      </h1>
      <p className="text-muted-foreground">Get AI-powered insights and recommendations for your farm.</p>

      {agentSuggestions.length > 0 && (
        <Card className="mt-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BrainCircuit className="text-primary"/>
              Crop Suggestions from your Agent
            </CardTitle>
            <CardDescription>Your agent has generated these crop suggestions based on your recent soil tests.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {agentSuggestions.map(suggestion => (
              <div key={suggestion.id} className="rounded-md border bg-muted p-4">
                 <h4 className="font-semibold">Suggestions from Soil Report <span className="font-normal text-muted-foreground text-sm">{suggestion.reportId}</span></h4>
                 <p className="text-xs text-muted-foreground mb-2">Generated on: {new Date(suggestion.timestamp).toLocaleDateString()}</p>
                 <ul className="list-disc pl-5 mt-2 space-y-1">
                  {suggestion.recommendations.map((rec, index) => (
                    <li key={index}><strong>{rec.cropName}:</strong> {rec.reasoning}</li>
                  ))}
                </ul>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <div className="mt-8 grid gap-8 md:grid-cols-1 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Crop Recommendation</CardTitle>
            <CardDescription>Get suggestions for the best crops to plant based on your location.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCropRecommendation} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="location">Location</Label>
                <Input id="location" placeholder="e.g., Belgaum, Karnataka" value={location} onChange={e => setLocation(e.target.value)} />
              </div>
              <Button type="submit" disabled={cropRecLoading}>
                {cropRecLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : 'Get Recommendations'}
              </Button>
            </form>
            {cropRecResult && (
              <div className="mt-4 rounded-md border bg-muted p-4">
                <h4 className="font-semibold">Recommended Crops:</h4>
                <ul className="list-disc pl-5 mt-2">
                  {cropRecResult.recommendations.map((rec: any) => (
                    <li key={rec.cropName}><strong>{rec.cropName}:</strong> {rec.reasoning}</li>
                  ))}
                </ul>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Smart Farming Suggestions</CardTitle>
            <CardDescription>Receive AI-driven advice on irrigation, fertilization, and pest control.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSmartFarming} className="space-y-4">
               <div className="space-y-2">
                <Label htmlFor="crop-type">Crop Type</Label>
                <Input id="crop-type" placeholder="e.g., Tomato" value={cropType} onChange={e => setCropType(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="query">Your Question</Label>
                <Textarea id="query" placeholder="e.g., What's the best irrigation schedule for tomatoes in summer?" value={query} onChange={e => setQuery(e.target.value)} />
              </div>
              <Button type="submit" disabled={smartFarmingLoading}>
                {smartFarmingLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : 'Get Advice'}
              </Button>
            </form>
             {smartFarmingResult && (
              <div className="mt-4 rounded-md border bg-muted p-4">
                <h4 className="font-semibold">Our Advice:</h4>
                <p className="mt-2">{smartFarmingResult.suggestion}</p>
              </div>
            )}
          </CardContent>
        </Card>
        
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Soil Health Advice</CardTitle>
            <CardDescription>Get fertilizer recommendations based on your soil test results.</CardDescription>
          </CardHeader>
          <CardContent>
             <form onSubmit={handleSoilHealthAdvice} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="nitrogen">Nitrogen (kg/ha)</Label>
                  <Input id="nitrogen" type="number" value={nitrogen} onChange={e => setNitrogen(e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phosphorus">Phosphorus (kg/ha)</Label>
                  <Input id="phosphorus" type="number" value={phosphorus} onChange={e => setPhosphorus(e.target.value)} required />
                </div>
                 <div className="space-y-2">
                  <Label htmlFor="potassium">Potassium (kg/ha)</Label>
                  <Input id="potassium" type="number" value={potassium} onChange={e => setPotassium(e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="ph">pH Level</Label>
                  <Input id="ph" type="number" step="0.1" value={ph} onChange={e => setPh(e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="target-crop">Target Crop</Label>
                  <Input id="target-crop" value={targetCrop} onChange={e => setTargetCrop(e.target.value)} required />
                </div>
              </div>
              <Button type="submit" disabled={soilHealthLoading}>
                {soilHealthLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : 'Get Fertilizer Plan'}
              </Button>
            </form>
            {soilHealthResult && (
              <div className="mt-4 rounded-md border bg-muted p-4">
                <h4 className="font-semibold">Fertilizer Recommendation:</h4>
                <p className="mt-2 whitespace-pre-wrap">{soilHealthResult.recommendation}</p>
                <h5 className="font-semibold mt-4">Analysis:</h5>
                <p className="mt-1 whitespace-pre-wrap">{soilHealthResult.analysis}</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Media Analysis</CardTitle>
            <CardDescription>Upload an image or video to get AI-powered analysis.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div
                className={`relative flex flex-col items-center justify-center p-6 border-2 border-dashed rounded-lg cursor-pointer transition-colors ${isDragging ? 'border-primary bg-accent' : 'border-muted-foreground/30'}`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  className="hidden"
                  accept="image/*,video/*"
                  onChange={(e) => e.target.files && handleFileChange(e.target.files[0])}
                />
                {!mediaPreview ? (
                  <div className="text-center text-muted-foreground">
                    <UploadCloud className="w-12 h-12 mx-auto" />
                    <p className="mt-2">Drag & drop an image or video, or click to select a file.</p>
                  </div>
                ) : (
                  <div className="relative w-full h-full">
                    {mediaFile?.type.startsWith('image/') ? (
                      <img src={mediaPreview} alt="Preview" className="max-h-60 w-full object-contain rounded-md" />
                    ) : (
                      <video src={mediaPreview} controls className="max-h-60 w-full object-contain rounded-md" />
                    )}
                     <Button variant="destructive" size="icon" className="absolute -top-2 -right-2 rounded-full h-7 w-7" onClick={(e) => { e.stopPropagation(); clearMedia();}}>
                        <X className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </div>
              <div className="flex flex-col">
                <Button onClick={handleMediaAnalysis} disabled={!mediaPreview || mediaLoading} className="mb-4">
                  {mediaLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : 'Analyze Media'}
                </Button>
                {mediaLoading && <p className="text-muted-foreground text-sm text-center">AI analysis in progress...</p>}
                {mediaResult && (
                  <div className="mt-4 rounded-md border bg-muted p-4 space-y-2">
                    <h4 className="font-semibold">Analysis Results:</h4>
                    <p><strong>Description:</strong> {mediaResult.description}</p>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

      </div>
    </div>
  );
}
