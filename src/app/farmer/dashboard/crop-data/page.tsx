'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Download, MoreHorizontal, PlusCircle, Upload } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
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

const initialCrops = [
  {
    id: 'CROP001',
    name: 'Tomatoes',
    plantingDate: '2023-10-01',
    growthStage: 'Flowering',
    diseaseHistory: 'None',
  },
  {
    id: 'CROP002',
    name: 'Potatoes',
    plantingDate: '2023-09-15',
    growthStage: 'Vegetative',
    diseaseHistory: 'Early Blight (Resolved)',
  },
];

const soilTests = [
  { id: 'SOIL01', date: '2023-09-20', ph: '6.5', nitrogen: 'High' },
];

export default function CropDataPage() {
  const [crops, setCrops] = useState(initialCrops);
  const [open, setOpen] = useState(false);

  const handleAddCrop = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const newCrop = {
      id: `CROP${String(crops.length + 1).padStart(3, '0')}`,
      name: formData.get('cropName') as string,
      plantingDate: formData.get('plantingDate') as string,
      growthStage: formData.get('growthStage') as string,
      diseaseHistory: formData.get('diseaseHistory') as string,
    };
    setCrops([...crops, newCrop]);
    setOpen(false); // Close the dialog
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="font-headline text-3xl font-bold tracking-tight">
            Crop Data
          </h1>
          <p className="text-muted-foreground">
            Track detailed information about your crops and soil.
          </p>
        </div>
        <div className="flex gap-2">
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button>
                <PlusCircle className="mr-2 h-4 w-4" />
                Add New Crop
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Add New Crop</DialogTitle>
                <DialogDescription>
                  Enter the details for your new crop. Click save when you&apos;re done.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleAddCrop}>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="cropName" className="text-right">
                      Crop Name
                    </Label>
                    <Input id="cropName" name="cropName" className="col-span-3" required />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="plantingDate" className="text-right">
                      Planting Date
                    </Label>
                    <Input id="plantingDate" name="plantingDate" type="date" className="col-span-3" required/>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="growthStage" className="text-right">
                      Growth Stage
                    </Label>
                    <Input id="growthStage" name="growthStage" className="col-span-3" required />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="diseaseHistory" className="text-right">
                      Disease History
                    </Label>
                    <Input id="diseaseHistory" name="diseaseHistory" className="col-span-3" />
                  </div>
                </div>
                <DialogFooter>
                  <DialogClose asChild>
                     <Button type="button" variant="secondary">Cancel</Button>
                  </DialogClose>
                  <Button type="submit">Save Crop</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>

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
                    <TableCell>
                      <Badge variant="secondary">{crop.growthStage}</Badge>
                    </TableCell>
                    <TableCell>{crop.diseaseHistory}</TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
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
          <Button variant="outline">
            <Upload className="mr-2 h-4 w-4" /> Upload New Test
          </Button>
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
                    <TableCell>
                      <Badge>{test.nitrogen}</Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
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
