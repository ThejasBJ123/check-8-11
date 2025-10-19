'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Download, MoreHorizontal, Upload } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Skeleton } from '@/components/ui/skeleton';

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

    useEffect(() => {
        try {
            const storedReports = JSON.parse(localStorage.getItem('agri-soil-tests') || '[]');
            setReports(storedReports);
        } catch (error) {
            console.error("Could not load soil tests from local storage", error);
        } finally {
            setLoading(false);
        }
    }, []);

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="font-headline text-3xl font-bold tracking-tight">Soil Testing Reports</h1>
          <p className="text-muted-foreground">Upload and view farmers’ soil test results.</p>
        </div>
        <div className="flex gap-2">
            <Button>
                <Upload className="mr-2 h-4 w-4" />
                Upload Report
            </Button>
            <Button variant="outline">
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
