'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Download, MoreHorizontal, Upload } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';

const reports = [
  { id: 'REP001', farmer: 'Anusha Kumari', soilType: 'Loamy', ph: 6.8, date: '2023-11-15' },
  { id: 'REP002', farmer: 'Balaji Reddy', soilType: 'Clay', ph: 7.2, date: '2023-11-12' },
  { id: 'REP003', farmer: 'Chandra Mohan', soilType: 'Sandy', ph: 6.5, date: '2023-11-10' },
];

export default function SoilTestingPage() {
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
              <TableHead>Soil Type</TableHead>
              <TableHead>pH Value</TableHead>
              <TableHead>Test Date</TableHead>
              <TableHead>Result File</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {reports.map((report) => (
              <TableRow key={report.id}>
                <TableCell>{report.id}</TableCell>
                <TableCell>{report.farmer}</TableCell>
                <TableCell>{report.soilType}</TableCell>
                <TableCell>{report.ph}</TableCell>
                <TableCell>{report.date}</TableCell>
                <TableCell>
                    <Button variant="link" className="p-0 h-auto">View PDF</Button>
                </TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem>View</DropdownMenuItem>
                      <DropdownMenuItem>Edit</DropdownMenuItem>
                      <DropdownMenuItem>Download</DropdownMenuItem>
                      <DropdownMenuItem className="text-destructive">Delete</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
