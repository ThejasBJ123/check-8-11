'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Loader2, Camera, CheckCircle, XCircle, Leaf, HeartPulse, RefreshCw } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import { diagnosePlant } from '@/ai/flows/diagnose-plant-flow';
import type { DiagnosePlantOutput } from '@/ai/schemas';

export default function DetectDiseasePage() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [diagnosis, setDiagnosis] = useState<DiagnosePlantOutput | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    const getCameraPermission = async () => {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        toast({
          variant: 'destructive',
          title: 'Camera Not Supported',
          description: 'Your browser does not support camera access.',
        });
        setHasCameraPermission(false);
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        setHasCameraPermission(true);
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (error) {
        console.error('Error accessing camera:', error);
        setHasCameraPermission(false);
        toast({
          variant: 'destructive',
          title: 'Camera Access Denied',
          description: 'Please enable camera permissions in your browser settings.',
        });
      }
    };

    getCameraPermission();

    return () => {
      // Cleanup: stop camera stream when component unmounts
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [toast]);

  const handleCapture = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext('2d');
      if (context) {
        context.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
        const dataUrl = canvas.toDataURL('image/jpeg');
        setCapturedImage(dataUrl);
      }
    }
  };

  const handleRetake = () => {
    setCapturedImage(null);
    setDiagnosis(null);
  };

  const handleDiagnose = async () => {
    if (!capturedImage) return;

    setIsLoading(true);
    setDiagnosis(null);

    try {
      const result = await diagnosePlant({ photoDataUri: capturedImage });
      setDiagnosis(result);
    } catch (error) {
      console.error('Diagnosis error:', error);
      toast({
        variant: 'destructive',
        title: 'Diagnosis Failed',
        description: 'An error occurred while analyzing the image. Please try again.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      <h1 className="font-headline text-3xl font-bold tracking-tight">Detect Disease</h1>
      <p className="text-muted-foreground">Use your camera to identify crop diseases.</p>

      <div className="mt-8 grid md:grid-cols-2 gap-8 items-start">
        <Card>
          <CardHeader>
            <CardTitle>Camera</CardTitle>
            <CardDescription>Position the plant's leaf in the frame and capture an image.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="relative w-full aspect-video border rounded-md bg-muted flex items-center justify-center overflow-hidden">
              {hasCameraPermission === null && <Loader2 className="h-8 w-8 animate-spin" />}
              {hasCameraPermission === false && (
                <Alert variant="destructive" className="m-4">
                  <AlertTitle>Camera Access Required</AlertTitle>
                  <AlertDescription>Please allow camera access to use this feature.</AlertDescription>
                </Alert>
              )}
              <video ref={videoRef} className="w-full h-full object-cover" autoPlay playsInline muted hidden={!hasCameraPermission || !!capturedImage} />
              {capturedImage && <img src={capturedImage} alt="Captured Plant" className="w-full h-full object-cover" />}
              <canvas ref={canvasRef} className="hidden"></canvas>
            </div>
            <div className="flex gap-4 mt-4">
              {!capturedImage ? (
                <Button onClick={handleCapture} disabled={!hasCameraPermission} className="w-full">
                  <Camera className="mr-2 h-4 w-4" />
                  Capture Image
                </Button>
              ) : (
                <>
                  <Button onClick={handleRetake} variant="outline" className="w-full">
                    <RefreshCw className="mr-2 h-4 w-4" />
                    Retake
                  </Button>
                  <Button onClick={handleDiagnose} disabled={isLoading} className="w-full">
                    {isLoading ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <HeartPulse className="mr-2 h-4 w-4" />
                    )}
                    Diagnose
                  </Button>
                </>
              )}
            </div>
             {isLoading && (
              <div className="flex items-center gap-2 text-muted-foreground mt-4">
                  <Loader2 className="animate-spin h-5 w-5" />
                  <p>Analyzing image... This may take a moment.</p>
              </div>
            )}
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>Diagnosis Result</CardTitle>
             <CardDescription>The AI-powered analysis of your plant's health will appear here.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 min-h-[400px]">
            {diagnosis ? (
               <>
                {!diagnosis.identification.isPlant ? (
                  <Alert variant="destructive">
                    <XCircle className="h-4 w-4" />
                    <AlertTitle>Not a Plant</AlertTitle>
                    <AlertDescription>The AI could not identify a plant in the image. Please try again.</AlertDescription>
                  </Alert>
                ) : (
                  <>
                    <div>
                      <h3 className="font-semibold text-lg flex items-center gap-2"><Leaf className="text-primary"/>Plant Identification</h3>
                      <p><strong>Common Name:</strong> {diagnosis.identification.commonName}</p>
                      <p className="text-sm text-muted-foreground"><strong>Latin Name:</strong> <em>{diagnosis.identification.latinName}</em></p>
                    </div>
                    <Separator/>
                     <div>
                      <h3 className="font-semibold text-lg flex items-center gap-2"><HeartPulse className="text-primary"/>Health Analysis</h3>
                      <div className="flex items-center gap-2 mt-2">
                         {diagnosis.diagnosis.isHealthy ? <CheckCircle className="text-green-500"/> : <XCircle className="text-destructive"/>}
                         <p className="font-bold text-lg">{diagnosis.diagnosis.isHealthy ? 'Healthy' : 'Potential Issues Detected'}</p>
                      </div>
                      <p className="mt-2 text-muted-foreground">{diagnosis.diagnosis.diagnosis}</p>
                    </div>
                    
                    {!diagnosis.diagnosis.isHealthy && (
                         <div>
                            <h3 className="font-semibold text-lg">Suggested Treatment</h3>
                            <p className="mt-2 text-muted-foreground">{diagnosis.diagnosis.treatment}</p>
                        </div>
                    )}
                  </>
                )}
                <Button onClick={handleRetake} variant="outline" className="w-full mt-4">Start New Diagnosis</Button>
              </>
            ) : !isLoading && (
                <div className="flex flex-col items-center justify-center text-center text-muted-foreground h-full py-10">
                    <p>Results will be displayed here after diagnosis.</p>
                </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
