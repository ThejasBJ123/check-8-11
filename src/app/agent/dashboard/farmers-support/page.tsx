'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Download, Search, MoreHorizontal, Eye } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogClose } from '@/components/ui/dialog';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import Image from 'next/image';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts';

type Farmer = {
  id: string;
  name: string;
  email: string;
  location: string;
  usageData: { name: string; 'Login Frequency': number; 'Usage Time (hrs)': number }[];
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

const getWeekNumber = (d: Date): number => {
  d = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7));
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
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
      const loginHistory = JSON.parse(localStorage.getItem('agri-login-history') || '{}');
      const now = new Date();
      const currentWeek = getWeekNumber(now);
      const currentYear = now.getFullYear();

      const formattedFarmers = storedFarmers.map((f: any, index: number) => {
         const farmerLoginHistory = loginHistory[f.email] || [];
        const weeklyLogins = [0, 0, 0, 0];

        farmerLoginHistory.forEach((loginTimestamp: string) => {
            const loginDate = new Date(loginTimestamp);
            const loginWeek = getWeekNumber(loginDate);
            const loginYear = loginDate.getFullYear();
            
            if (loginYear === currentYear) {
                const weekDiff = currentWeek - loginWeek;
                if (weekDiff >= 0 && weekDiff < 4) {
                    weeklyLogins[3 - weekDiff]++;
                }
            }
        });
        
        const usageData = [
          { name: 'Week 1', 'Login Frequency': weeklyLogins[0], 'Usage Time (hrs)': Math.floor(Math.random() * 2) + 1 },
          { name: 'Week 2', 'Login Frequency': weeklyLogins[1], 'Usage Time (hrs)': Math.floor(Math.random() * 2) + 1 },
          { name: 'Week 3', 'Login Frequency': weeklyLogins[2], 'Usage Time (hrs)': Math.floor(Math.random() * 2) + 1 },
          { name: 'Week 4', 'Login Frequency': weeklyLogins[3], 'Usage Time (hrs)': Math.floor(Math.random() * 2) + 1 },
        ];

        return {
          id: `FARM${String(index + 1).padStart(3, '0')}`,
          name: f.name,
          email: f.email,
          location: f.location,
          usageData: usageData,
        }
      });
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
  
  const FarmerCard = ({ farmer }: { farmer: Farmer }) => (
    <Card>
       <CardHeader>
           <div className="flex justify-between items-start">
               <div className="flex items-center gap-4">
                    <Avatar className="h-12 w-12">
                       <AvatarImage src={`https://picsum.photos/seed/${farmer.name}/100/100`} />
                       <AvatarFallback>{farmer.name.charAt(0)}</AvatarFallback>
                   </Avatar>
                   <div>
                       <CardTitle>{farmer.name}</CardTitle>
                       <CardDescription>{farmer.email}</CardDescription>
                   </div>
               </div>
                <DropdownMenu>
                   <DropdownMenuTrigger asChild>
                       <Button variant="ghost" size="icon">
                       <MoreHorizontal className="h-4 w-4" />
                       </Button>
                   </DropdownMenuTrigger>
                   <DropdownMenuContent align="end">
                       <DropdownMenuItem>View Profile</DropdownMenuItem>
                       <DropdownMenuItem onClick={() => handleViewCrops(farmer)}><Eye className="mr-2 h-4 w-4" />View Crops</DropdownMenuItem>
                       <DropdownMenuItem>Send Reminder</DropdownMenuItem>
                   </DropdownMenuContent>
               </DropdownMenu>
           </div>
       </CardHeader>
       <CardContent className="space-y-4">
           <div>
              <p className="text-sm font-medium text-muted-foreground">Location</p>
              <p className="text-sm">{farmer.location}</p>
           </div>
           <div>
               <p className="text-sm font-medium text-muted-foreground">Activity (Last 4 Weeks)</p>
               <div className="h-40 w-full mt-2">
                   <ResponsiveContainer width="100%" height="100%">
                       <BarChart data={farmer.usageData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                           <CartesianGrid strokeDasharray="3 3" vertical={false}/>
                           <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
                           <YAxis fontSize={12} tickLine={false} axisLine={false} domain={[0, 'dataMax + 2']}/>
                           <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--background))', border: '1px solid hsl(var(--border))' }}/>
                           <Legend wrapperStyle={{fontSize: "12px"}}/>
                           <Bar dataKey="Login Frequency" fill="hsl(var(--chart-1))" radius={[4, 4, 0, 0]} />
                           <Bar dataKey="Usage Time (hrs)" fill="hsl(var(--chart-2))" radius={[4, 4, 0, 0]} />
                       </BarChart>
                   </ResponsiveContainer>
               </div>
           </div>
       </CardContent>
    </Card>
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
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
           Array.from({ length: 3 }).map((_, i) => (
             <Card key={i}><CardHeader><Skeleton className="h-12 w-full"/></CardHeader><CardContent><Skeleton className="h-40 w-full" /></CardContent></Card>
           ))
        ) : filteredFarmers.length > 0 ? (
          filteredFarmers.map((farmer) => (
            <FarmerCard key={farmer.id} farmer={farmer} />
          ))
        ) : (
          <div className="col-span-full text-center py-24 text-muted-foreground">
            <p>No farmers found.</p>
          </div>
        )}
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
