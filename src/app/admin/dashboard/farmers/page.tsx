'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Download, Search, MoreHorizontal, UserPlus, ArrowUpDown } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import Image from 'next/image';
import { Badge } from '@/components/ui/badge';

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

type SortConfig = {
  key: keyof Farmer;
  direction: 'ascending' | 'descending';
} | null;

export default function FarmersPage() {
  const [farmers, setFarmers] = useState<Farmer[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddOpen, setAddOpen] = useState(false);
  const [sortConfig, setSortConfig] = useState<SortConfig>(null);
  const { register } = useAuth();
  const { toast } = useToast();
  const [isViewCropsOpen, setViewCropsOpen] = useState(false);
  const [selectedFarmerCrops, setSelectedFarmerCrops] = useState<Crop[]>([]);
  const [selectedFarmer, setSelectedFarmer] = useState<Farmer | null>(null);

  const loadFarmers = () => {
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
  };

  useEffect(() => {
    loadFarmers();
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

  const handleAddFarmer = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const password = formData.get('password') as string;
    
    if (password.length < 6) {
        toast({ title: "Creation Error", description: "Password must be at least 6 characters long.", variant: "destructive" });
        return;
    }

    const newFarmer = {
      name: formData.get('name') as string,
      email: formData.get('email') as string,
      password: password,
      location: formData.get('location') as string,
    };
    
    try {
      await register(newFarmer);
      toast({
        title: 'Farmer Created',
        description: `Account for ${newFarmer.name} has been successfully created.`,
      });
      loadFarmers();
      setAddOpen(false);
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
        toast({
          title: 'Creation Failed',
          description: errorMessage,
          variant: 'destructive',
        });
    }
  };

  const requestSort = (key: keyof Farmer) => {
    let direction: 'ascending' | 'descending' = 'ascending';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
  };

  const sortedAndFilteredFarmers = useMemo(() => {
    let sortableFarmers = [...farmers];

    if (sortConfig !== null) {
      sortableFarmers.sort((a, b) => {
        if (a[sortConfig.key] < b[sortConfig.key]) {
          return sortConfig.direction === 'ascending' ? -1 : 1;
        }
        if (a[sortConfig.key] > b[sortConfig.key]) {
          return sortConfig.direction === 'ascending' ? 1 : -1;
        }
        return 0;
      });
    }

    return sortableFarmers.filter(farmer => 
        farmer.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        farmer.id.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [farmers, searchTerm, sortConfig]);

  const convertToCSV = (data: Farmer[]) => {
    const headers = ['Farmer ID', 'Name', 'Email', 'Location'];
    const rows = data.map(farmer => 
      [farmer.id, `"${farmer.name}"`, farmer.email, `"${farmer.location}"`].join(',')
    );
    return [headers.join(','), ...rows].join('\n');
  };

  const handleDownload = () => {
    const csvContent = convertToCSV(sortedAndFilteredFarmers);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute("href", url);
      link.setAttribute("download", "farmers_data.csv");
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast({ title: 'Download Started', description: 'Farmer data is being downloaded.' });
    } else {
       toast({ title: 'Download Failed', description: 'Your browser does not support this feature.', variant: 'destructive' });
    }
  };

  const getSortIcon = (key: keyof Farmer) => {
    if (!sortConfig || sortConfig.key !== key) {
      return <ArrowUpDown className="ml-2 h-4 w-4" />;
    }
    return sortConfig.direction === 'ascending' ? '▲' : '▼';
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="font-headline text-3xl font-bold tracking-tight">Farmers Management</h1>
          <p className="text-muted-foreground">View, edit, and manage farmer data.</p>
        </div>
        <div className="flex gap-2">
          <Dialog open={isAddOpen} onOpenChange={setAddOpen}>
            <DialogTrigger asChild>
              <Button>
                <UserPlus className="mr-2 h-4 w-4" />
                Add New Farmer
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create New Farmer Account</DialogTitle>
                <DialogDescription>Enter the details below to create a new login for a farmer.</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleAddFarmer}>
                <div className="grid gap-4 py-4">
                    <div className="space-y-2">
                        <Label htmlFor="name">Name</Label>
                        <Input id="name" name="name" required />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <Input id="email" name="email" type="email" required />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="password">Password</Label>
                        <Input id="password" name="password" type="password" required minLength={6} />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="location">Location</Label>
                        <Input id="location" name="location" required />
                    </div>
                </div>
                <DialogFooter>
                    <DialogClose asChild><Button type="button" variant="outline">Cancel</Button></DialogClose>
                    <Button type="submit">Create Farmer</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
          <Button variant="outline" onClick={handleDownload}>
            <Download className="mr-2 h-4 w-4" />
            Download Data
          </Button>
        </div>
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
              <TableHead>
                 <Button variant="ghost" onClick={() => requestSort('id')} className="px-0">
                    Farmer ID
                    <span className="ml-2">{getSortIcon('id')}</span>
                </Button>
              </TableHead>
              <TableHead>
                <Button variant="ghost" onClick={() => requestSort('name')} className="px-0">
                    Name
                    <span className="ml-2">{getSortIcon('name')}</span>
                </Button>
              </TableHead>
              <TableHead>Email</TableHead>
              <TableHead>
                <Button variant="ghost" onClick={() => requestSort('location')} className="px-0">
                    Location
                    <span className="ml-2">{getSortIcon('location')}</span>
                </Button>
              </TableHead>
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
            ) : sortedAndFilteredFarmers.length > 0 ? (
              sortedAndFilteredFarmers.map((farmer) => (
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
                        <DropdownMenuItem>Edit</DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive">Delete</DropdownMenuItem>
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

    