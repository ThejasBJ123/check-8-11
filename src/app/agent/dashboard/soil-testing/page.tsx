'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Download, MoreHorizontal, Upload } from 'lucide-react';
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


type SoilTestReport = {
  id: string;
  farmerName: string;
  date: string;
  ph: number;
  nitrogen: number;
  phosphorus: number;
  potassium: number;
};

export default function SoilTestingPage() {
    const [reports, setReports] = useState<SoilTestReport[]>([]);
    const [loading, setLoading] = useState(true);
    const [isUploadOpen, setUploadOpen] = useState(false);
    const { toast } = useToast();

    const loadReports = () => {
        try {
            const storedReports = JSON.parse(localStorage.getItem('agri-soil-tests') || '[]');
            setReports(storedReports);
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
            setReports(updatedTests); // Update state to re-render table
            toast({ title: 'Soil Test Uploaded', description: `Test ID ${newTest.id} for ${newTest.farmerName} has been added.` });
            setUploadOpen(false);
        } catch(error) {
            console.error("Failed to save soil test", error);
            toast({title: "Error", description: "Could not save the soil test.", variant: "destructive"});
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

      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Report ID</TableHead>
              <TableHead>Farmer Name</TableHead>
              <TableHead>Nitrogen</TableHead>
              <TableHead>Phosphorus</TableHead>
              <TableHead>Potassium</TableHead>
              <TableHead>pH Value</TableHead>
              <TableHead>Test Date</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
                 Array.from({ length: 3 }).map((_, i) => (
                    <TableRow key={i}>
                        <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                        <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                        <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                        <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                        <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                        <TableCell><Skeleton className="h-5 w-16" /></TableCell>
                        <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                        <TableCell className="text-right"><Skeleton className="h-8 w-8 ml-auto" /></TableCell>
                    </TableRow>
                ))
            ) : reports.length > 0 ? (
                reports.map((report) => (
                <TableRow key={report.id}>
                    <TableCell>{report.id}</TableCell>
                    <TableCell>{report.farmerName}</TableCell>
                    <TableCell>{report.nitrogen} kg/ha</TableCell>
                    <TableCell>{report.phosphorus} kg/ha</TableCell>
                    <TableCell>{report.potassium} kg/ha</TableCell>
                    <TableCell>{report.ph}</TableCell>
                    <TableCell>{report.date}</TableCell>
                    <TableCell className="text-right">
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                            <MoreHorizontal className="h-4 w-4" />
                        </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                        <DropdownMenuItem>View</DropdownMenuItem>
                        <DropdownMenuItem>Download</DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive">Delete</DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                    </TableCell>
                </TableRow>
                ))
            ) : (
                <TableRow>
                    <TableCell colSpan={8} className="text-center h-24">No reports found.</TableCell>
                </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
