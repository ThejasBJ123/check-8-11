'use client';

import React from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Download } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function DownloadDataPage() {
  const { toast } = useToast();

  const convertToCSV = (data: any[]) => {
    if (!data || data.length === 0) {
      return '';
    }
    const headers = Object.keys(data[0]);
    const csvRows = [
      headers.join(','),
      ...data.map(row =>
        headers.map(header => JSON.stringify(row[header])).join(',')
      ),
    ];
    return csvRows.join('\n');
  };

  const downloadFile = (filename: string, content: string, fileType: string) => {
    if (!content) {
      toast({
        title: 'No Data Available',
        description: `There is no data to download for ${filename}.`,
        variant: 'destructive',
      });
      return;
    }

    const blob = new Blob([content], { type: fileType });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast({
      title: 'Download Started',
      description: `${filename} is being downloaded.`,
    });
  };
  
  const handleDownloadFarmers = () => {
    try {
      const farmersData = JSON.parse(localStorage.getItem('agri-farmers') || '[]');
      const csvContent = convertToCSV(farmersData);
      downloadFile('farmers_data.csv', csvContent, 'text/csv');
    } catch (error) {
      console.error("Failed to download farmer data", error);
      toast({ title: 'Error', description: 'Could not prepare farmer data for download.', variant: 'destructive'});
    }
  };
  
  const handleDownloadSoilTests = () => {
     try {
      const soilTestsData = JSON.parse(localStorage.getItem('agri-soil-tests') || '[]');
      const csvContent = convertToCSV(soilTestsData);
      downloadFile('soil_tests_data.csv', csvContent, 'text/csv');
    } catch (error) {
      console.error("Failed to download soil test data", error);
      toast({ title: 'Error', description: 'Could not prepare soil test data for download.', variant: 'destructive'});
    }
  };

  const handleDownloadSales = () => {
     try {
      const salesData = JSON.parse(localStorage.getItem('agri-sales') || '[]');
      const csvContent = convertToCSV(salesData);
      downloadFile('crop_sales_data.csv', csvContent, 'text/csv');
    } catch (error) {
      console.error("Failed to download sales data", error);
      toast({ title: 'Error', description: 'Could not prepare sales data for download.', variant: 'destructive'});
    }
  };


  return (
    <div>
      <h1 className="font-headline text-3xl font-bold tracking-tight">Download Data</h1>
      <p className="text-muted-foreground">Export platform data in CSV format.</p>

      <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Farmers Data</CardTitle>
            <CardDescription>Download a complete list of all registered farmers, including their contact details and primary crops.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={handleDownloadFarmers} className="w-full">
              <Download className="mr-2 h-4 w-4" />
              Download Farmers CSV
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Soil Test Reports</CardTitle>
            <CardDescription>Export all submitted soil test results, including nutrient levels and farmer details.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={handleDownloadSoilTests} className="w-full">
              <Download className="mr-2 h-4 w-4" />
              Download Soil Tests CSV
            </Button>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>Crop Sale Listings</CardTitle>
            <CardDescription>Get a full report of all crops currently listed for sale by farmers on the platform.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={handleDownloadSales} className="w-full">
              <Download className="mr-2 h-4 w-4" />
              Download Sales CSV
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
