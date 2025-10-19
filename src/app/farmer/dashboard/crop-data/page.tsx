'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Download, MoreHorizontal, PlusCircle, Upload } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';

const crops = [
  { id: 'CROP001', name: 'Tomatoes', plantingDate: '2023-10-01', growthStage: 'Flowering', diseaseHistory: 'None' },
  { id: 'CROP002', name: 'Potatoes', plantingDate: '2023-09-15', growthStage: 'Vegetative', diseaseHistory: 'Early Blight (Resolved)' },
];

const soilTests = [
    { id: 'SOIL01', date: '2023-09-20', ph: '6.5', nitrogen: 'High' }
];

export default function CropDataPage() {
  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="font-headline text-3xl font-bold tracking-tight">Crop Data</h1>
          <p className="text-muted-foreground">Track detailed information about your crops and soil.</p>
        </div>
        <div className="flex gap-2">
          <Button>
            <PlusCircle className="mr-2 h-4 w-4" />
            Add New Crop
          </Button>
           <Button variant="outline">
            <Download className="mr-2 h-4 w-4" />
            Export All Data
          </Button>
        </div>
      </div>

      <Card className="mb-8">
        <CardHeader>
            <CardTitle>My Crops</CardTitle>
        </CardHeader>
        <CardContent>
            <div className="rounded-lg border">
                <Table>
                <TableHeader>
                    <TableRow>
                    <TableHead>Crop ID</TableHead>
                    <TableHead>Crop Name</TableHead>
                    <TableHead>Planting Date</TableHead>
                    <TableHead>Growth Stage</TableHead>
                    <TableHead>Disease History</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {crops.map((crop) => (
                    <TableRow key={crop.id}>
                        <TableCell>{crop.id}</TableCell>
                        <TableCell>{crop.name}</TableCell>
                        <TableCell>{crop.plantingDate}</TableCell>
                        <TableCell><Badge variant="secondary">{crop.growthStage}</Badge></TableCell>
                        <TableCell>{crop.diseaseHistory}</TableCell>
                        <TableCell className="text-right">
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon"><MoreHorizontal className="h-4 w-4" /></Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                            <DropdownMenuItem>View Details</DropdownMenuItem>
                            <DropdownMenuItem>Edit</DropdownMenuItem>
                            <DropdownMenuItem>Download History</DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                        </TableCell>
                    </TableRow>
                    ))}
                </TableBody>
                </Table>
            </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Soil Test History</CardTitle>
            <Button variant="outline"><Upload className="mr-2 h-4 w-4" /> Upload New Test</Button>
        </CardHeader>
        <CardContent>
             <div className="rounded-lg border">
                <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Test ID</TableHead>
                        <TableHead>Test Date</TableHead>
                        <TableHead>pH Level</TableHead>
                        <TableHead>Nitrogen</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {soilTests.map((test) => (
                    <TableRow key={test.id}>
                        <TableCell>{test.id}</TableCell>
                        <TableCell>{test.date}</TableCell>
                        <TableCell>{test.ph}</TableCell>
                        <TableCell><Badge>{test.nitrogen}</Badge></TableCell>
                        <TableCell className="text-right">
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon"><MoreHorizontal className="h-4 w-4" /></Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                            <DropdownMenuItem>View Full Report</DropdownMenuItem>
                            <DropdownMenuItem>Download PDF</DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                        </TableCell>
                    </TableRow>
                    ))}
                </TableBody>
                </Table>
            </div>
        </CardContent>
      </Card>
    </div>
  );
}
