'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Download, Search, MoreHorizontal } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogClose } from '@/components/ui/dialog';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import Image from 'next/image';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';

type Farmer = {
  id: string;
  name: string;
  email: string;
  location: string;
};

type Crop = {
  id: string;
  farmerName: string;
  name: string;
  plantingDate: string;
  growthStage: 'Seedling' | 'Vegetative' | 'Flowering' | 'Harvest' | 'Start';
  diseaseHistory: string;
  imageUrl: string;
};

export default function FarmersSupportPage() {
  const [farmers, setFarmers] = useState<Farmer[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isViewCropsOpen, setViewCropsOpen] = useState(false);
  const [selectedFarmerCrops, setSelectedFarmerCrops] = useState<Crop[]>([]);
  const [selectedFarmer, setSelectedFarmer] = useState<Farmer | null>(null);
  const { toast } = useToast();


  useEffect(() => {
    try {
      const storedFarmers = JSON.parse(localStorage.getItem('agri-farmers') || '[]');
      const formattedFarmers = storedFarmers.map((f: any, index: number) => ({
        id: `FARM${String(index + 1).padStart(3, '0')}`,
        name: f.name,
        email: f.email,
        location: f.location,
      }));
      setFarmers(formattedFarmers);
    } catch (error) {
      console.error("Could not load farmers from local storage", error);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleViewCrops = (farmer: Farmer) => {
    try {
      const allCrops = JSON.parse(localStorage.getItem('agri-crops') || '[]');
      const farmerCrops = allCrops.filter((crop: Crop) => crop.farmerName === farmer.name);
      setSelectedFarmerCrops(farmerCrops);
      setSelectedFarmer(farmer);
      setViewCropsOpen(true);
    } catch (error) {
      console.error("Could not load crop data", error);
      toast({ title: 'Error', description: 'Could not load crop data for this farmer.', variant: 'destructive' });
    }
  };


  const filteredFarmers = farmers.filter(farmer => 
    farmer.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    farmer.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="font-headline text-3xl font-bold tracking-tight">Farmers Support</h1>
          <p className="text-muted-foreground">Manage and assist your assigned farmers.</p>
        </div>
        <Button variant="outline">
          <Download className="mr-2 h-4 w-4" />
          Download Farmer List
        </Button>
      </div>

      <div className="mb-4">
        <div className="relative">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search by name or ID..." 
            className="pl-8 w-full max-w-sm" 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Farmer ID</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Location</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-40" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                  <TableCell className="text-right"><Skeleton className="h-8 w-8 ml-auto" /></TableCell>
                </TableRow>
              ))
            ) : filteredFarmers.length > 0 ? (
              filteredFarmers.map((farmer) => (
                <TableRow key={farmer.id}>
                  <TableCell>{farmer.id}</TableCell>
                  <TableCell>{farmer.name}</TableCell>
                  <TableCell>{farmer.email}</TableCell>
                  <TableCell>{farmer.location}</TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem>View Profile</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleViewCrops(farmer)}>View Crops</DropdownMenuItem>
                        <DropdownMenuItem>Send Reminder</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={5} className="text-center h-24">No farmers found.</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={isViewCropsOpen} onOpenChange={setViewCropsOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Crops for {selectedFarmer?.name}</DialogTitle>
            <DialogDescription>
              A list of all crops managed by this farmer.
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 max-h-[60vh] overflow-y-auto p-1">
            {selectedFarmerCrops.length > 0 ? (
              selectedFarmerCrops.map((crop) => (
                <Card key={crop.id}>
                  <CardHeader className="p-0">
                    <div className="relative h-40 w-full">
                       <Image
                        src={crop.imageUrl}
                        alt={crop.name}
                        fill
                        className="object-cover rounded-t-lg"
                        data-ai-hint="crop photo"
                      />
                       <Badge className="absolute top-2 right-2" variant="secondary">{crop.growthStage}</Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="p-4">
                    <h3 className="text-md font-bold">{crop.name}</h3>
                    <p className="text-sm text-muted-foreground">Planted: {crop.plantingDate}</p>
                  </CardContent>
                </Card>
              ))
            ) : (
              <p className="col-span-full text-center text-muted-foreground py-10">
                This farmer has not added any crops yet.
              </p>
            )}
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Close</Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

    