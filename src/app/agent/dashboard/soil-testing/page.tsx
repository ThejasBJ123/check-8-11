'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Download, MoreHorizontal, Upload, TestTube2, BrainCircuit, CheckCircle } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { cropSuggestionFromSoil } from '@/ai/flows/crop-suggestion-from-soil-flow';
import { Badge } from '@/components/ui/badge';

type SoilTestReport = {
  id: string;
  farmerName: string;
  date: string;
  ph: number;
  nitrogen: number;
  phosphorus: number;
  potassium: number;
  status: 'Pending' | 'Verified';
};

export default function SoilTestingPage() {
    const [reports, setReports] = useState<SoilTestReport[]>([]);
    const [loading, setLoading] = useState(true);
    const [isUploadOpen, setUploadOpen] = useState(false);
    const { toast } = useToast();

    const loadReports = () => {
        try {
            const storedReports = JSON.parse(localStorage.getItem('agri-soil-tests') || '[]');
            // Add a default status if it's missing for older records
            const reportsWithStatus = storedReports.map((report: any) => ({
                ...report,
                status: report.status || 'Pending'
            }));
            setReports(reportsWithStatus.reverse());
        } catch (error) {
            console.error("Could not load soil tests from local storage", error);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadReports();
    }, []);

    const handleUploadSoilTest = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const formData = new FormData(event.currentTarget);
        const newTest: SoilTestReport = {
          id: `SOIL${Date.now()}`,
          farmerName: formData.get('farmerName') as string,
          date: formData.get('testDate') as string,
          ph: parseFloat(formData.get('phLevel') as string),
          nitrogen: parseInt(formData.get('nitrogenLevel') as string, 10),
          phosphorus: parseInt(formData.get('phosphorusLevel') as string, 10),
          potassium: parseInt(formData.get('potassiumLevel') as string, 10),
          status: 'Pending',
        };
        
        try {
            const farmers = JSON.parse(localStorage.getItem('agri-farmers') || '[]');
            const farmerExists = farmers.some((f: any) => f.name.toLowerCase() === newTest.farmerName.toLowerCase());

            if (!farmerExists) {
                toast({
                    title: "Farmer Not Found",
                    description: `No farmer with the name "${newTest.farmerName}" exists. Please check the name and try again.`,
                    variant: "destructive"
                });
                return;
            }

            const allTests = JSON.parse(localStorage.getItem('agri-soil-tests') || '[]');
            const updatedTests = [...allTests, newTest];
            localStorage.setItem('agri-soil-tests', JSON.stringify(updatedTests));
            loadReports();
            toast({ title: 'Soil Test Uploaded', description: `Test ID ${newTest.id} for ${newTest.farmerName} has been added.` });
            setUploadOpen(false);
        } catch(error) {
            console.error("Failed to save soil test", error);
            toast({title: "Error", description: "Could not save the soil test.", variant: "destructive"});
        }
    };
    
    const handleVerifyReport = (reportId: string) => {
        try {
            const allTests = JSON.parse(localStorage.getItem('agri-soil-tests') || '[]');
            const updatedTests = allTests.map((test: SoilTestReport) => 
                test.id === reportId ? { ...test, status: 'Verified' } : test
            );
            localStorage.setItem('agri-soil-tests', JSON.stringify(updatedTests));
            loadReports();
            toast({ title: 'Report Verified', description: `Report ${reportId} has been marked as verified.` });
        } catch (error) {
            toast({ title: "Error", description: "Could not verify the report.", variant: "destructive" });
        }
    };

    const handleSuggestCrops = async (report: SoilTestReport) => {
        toast({ title: 'Generating Suggestions', description: 'AI is analyzing the soil report...' });
        try {
          const result = await cropSuggestionFromSoil({
            nitrogenLevel: report.nitrogen,
            phosphorusLevel: report.phosphorus,
            potassiumLevel: report.potassium,
            phLevel: report.ph,
          });
    
          // Store the suggestion
          const allSuggestions = JSON.parse(localStorage.getItem('agri-suggestions') || '[]');
          const newSuggestion = {
            id: `SUGGESTION_${Date.now()}`,
            farmerName: report.farmerName,
            reportId: report.id,
            recommendations: result.recommendations,
            timestamp: new Date().toISOString(),
          };
          const updatedSuggestions = [...allSuggestions, newSuggestion];
          localStorage.setItem('agri-suggestions', JSON.stringify(updatedSuggestions));
    
          toast({ title: 'Suggestions Ready!', description: `Crop suggestions for ${report.farmerName} have been saved.` });
        } catch (error) {
          console.error("Failed to get crop suggestions", error);
          toast({ title: "Error", description: "Could not generate AI crop suggestions.", variant: "destructive" });
        }
      };

    const handleDownloadAll = () => {
        toast({ title: "Download Started", description: "All soil test reports are being downloaded." });
        // In a real app, this would trigger a CSV download.
    };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="font-headline text-3xl font-bold tracking-tight">Soil Testing Reports</h1>
          <p className="text-muted-foreground">Upload and view farmers’ soil test results.</p>
        </div>
        <div className="flex gap-2">
            <Dialog open={isUploadOpen} onOpenChange={setUploadOpen}>
                <DialogTrigger asChild>
                    <Button>
                        <Upload className="mr-2 h-4 w-4" />
                        Upload Report
                    </Button>
                </DialogTrigger>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Upload New Soil Test Report</DialogTitle>
                        <DialogDescription>Enter the results from a farmer's soil test.</DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleUploadSoilTest}>
                        <div className="grid gap-4 py-4">
                             <div className="space-y-2">
                                <Label htmlFor="farmerName">Farmer Name</Label>
                                <Input id="farmerName" name="farmerName" required />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="testDate">Test Date</Label>
                                <Input id="testDate" name="testDate" type="date" required />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="phLevel">pH Level</Label>
                                    <Input id="phLevel" name="phLevel" type="number" step="0.1" required />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="nitrogenLevel">Nitrogen (kg/ha)</Label>
                                    <Input id="nitrogenLevel" name="nitrogenLevel" type="number" required />
                                </div>
                            </div>
                             <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="phosphorusLevel">Phosphorus (kg/ha)</Label>
                                    <Input id="phosphorusLevel" name="phosphorusLevel" type="number" required />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="potassiumLevel">Potassium (kg/ha)</Label>
                                    <Input id="potassiumLevel" name="potassiumLevel" type="number" required />
                                </div>
                            </div>
                        </div>
                        <DialogFooter>
                            <DialogClose asChild><Button type="button" variant="secondary">Cancel</Button></DialogClose>
                            <Button type="submit">Upload Test</Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            <Button variant="outline" onClick={handleDownloadAll}>
                <Download className="mr-2 h-4 w-4" />
                Download All
            </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
            Array.from({ length: 3 }).map((_, i) => (
                <Card key={i}>
                    <CardHeader>
                        <Skeleton className="h-6 w-3/4" />
                        <Skeleton className="h-4 w-1/2" />
                    </CardHeader>
                    <CardContent className="space-y-2">
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-full" />
                    </CardContent>
                    <CardFooter>
                        <Skeleton className="h-8 w-full" />
                    </CardFooter>
                </Card>
            ))
        ) : reports.length > 0 ? (
            reports.map((report) => (
            <Card key={report.id} className="flex flex-col">
                <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                       <span>{report.farmerName}</span>
                         <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                                <MoreHorizontal className="h-4 w-4" />
                            </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                            {report.status === 'Pending' && (
                                <DropdownMenuItem onClick={() => handleVerifyReport(report.id)}>
                                    <CheckCircle className="mr-2 h-4 w-4"/>
                                    Verify Report
                                </DropdownMenuItem>
                            )}
                            <DropdownMenuItem onClick={() => handleSuggestCrops(report)} disabled={report.status !== 'Verified'}>
                                <BrainCircuit className="mr-2 h-4 w-4"/>
                                Suggest Crops
                            </DropdownMenuItem>
                            <DropdownMenuItem>View Details</DropdownMenuItem>
                            <DropdownMenuItem>Download PDF</DropdownMenuItem>
                            <DropdownMenuItem className="text-destructive">Delete</DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </CardTitle>
                    <CardDescription>Report ID: {report.id}</CardDescription>
                </CardHeader>
                <CardContent className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm flex-grow">
                    <div><span className="font-medium text-muted-foreground">pH:</span> {report.ph}</div>
                    <div><span className="font-medium text-muted-foreground">N:</span> {report.nitrogen} kg/ha</div>
                    <div><span className="font-medium text-muted-foreground">P:</span> {report.phosphorus} kg/ha</div>
                    <div><span className="font-medium text-muted-foreground">K:</span> {report.potassium} kg/ha</div>
                    <div className="col-span-2"><Badge variant={report.status === 'Verified' ? 'default' : 'secondary'}>{report.status}</Badge></div>
                </CardContent>
                <CardFooter className="text-xs text-muted-foreground">
                    Test Date: {report.date}
                </CardFooter>
            </Card>
            ))
        ) : (
            <div className="col-span-full text-center py-24 text-muted-foreground">
                <TestTube2 className="mx-auto h-12 w-12" />
                <p className="mt-4">No soil test reports have been uploaded yet.</p>
            </div>
        )}
      </div>
    </div>
  );
}
