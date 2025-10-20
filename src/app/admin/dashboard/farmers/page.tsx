'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Download, Search, MoreHorizontal, UserPlus, Eye, EyeOff, Trash2, Edit, User as UserIcon, Undo } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import Image from 'next/image';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts';
import { Separator } from '@/components/ui/separator';


type Farmer = {
  id: string;
  name:string;
  email: string;
  location: string;
  password?: string;
  status: 'active' | 'removed';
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

export default function FarmersPage() {
  const [farmers, setFarmers] = useState<Farmer[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddOpen, setAddOpen] = useState(false);
  const [isEditOpen, setEditOpen] = useState(false);
  const [isDeleteOpen, setDeleteOpen] = useState(false);
  const [isProfileOpen, setProfileOpen] = useState(false);
  const { register } = useAuth();
  const { toast } = useToast();
  const [isViewCropsOpen, setViewCropsOpen] = useState(false);
  const [selectedFarmerCrops, setSelectedFarmerCrops] = useState<Crop[]>([]);
  const [selectedFarmer, setSelectedFarmer] = useState<Farmer | null>(null);
  const [visiblePasswords, setVisiblePasswords] = useState<Record<string, boolean>>({});

  const loadFarmers = () => {
    try {
      const storedFarmers = JSON.parse(localStorage.getItem('agri-farmers') || '[]');
      const loginHistory = JSON.parse(localStorage.getItem('agri-login-history') || '{}');
      const now = new Date();
      const currentWeek = getWeekNumber(now);
      const currentYear = now.getFullYear();

      const formattedFarmers = storedFarmers.map((f: any) => {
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
          id: f.email, // Using email as a unique ID
          name: f.name,
          email: f.email,
          location: f.location,
          password: f.password, // Assuming password is saved
          status: f.status || 'active',
          usageData: usageData
        };
      });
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
      status: 'active',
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

  const handleUpdateFarmer = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedFarmer) return;

    const formData = new FormData(e.currentTarget);
    const updatedData = {
        name: formData.get('name') as string,
        location: formData.get('location') as string,
    };

    try {
        let allFarmers = JSON.parse(localStorage.getItem('agri-farmers') || '[]');
        allFarmers = allFarmers.map((f: any) =>
            f.email === selectedFarmer.email ? { ...f, ...updatedData } : f
        );
        localStorage.setItem('agri-farmers', JSON.stringify(allFarmers));
        toast({ title: 'Farmer Updated', description: `${updatedData.name}'s profile has been updated.` });
        loadFarmers();
        setEditOpen(false);
        setSelectedFarmer(null);
    } catch (error) {
        toast({ title: 'Update Failed', description: 'Could not update farmer details.', variant: 'destructive' });
    }
  };
  
  const handleRestoreFarmer = (farmerToRestore: Farmer) => {
    try {
      let allFarmers = JSON.parse(localStorage.getItem('agri-farmers') || '[]');
      allFarmers = allFarmers.map((f: any) =>
        f.email === farmerToRestore.email ? { ...f, status: 'active' } : f
      );
      localStorage.setItem('agri-farmers', JSON.stringify(allFarmers));
      toast({ title: 'Farmer Restored', description: `${farmerToRestore.name}'s account is now active.` });
      loadFarmers();
    } catch (error) {
      toast({ title: 'Restore Failed', description: 'Could not restore the farmer.', variant: 'destructive' });
    }
  };

  const handleConfirmDelete = () => {
    if (!selectedFarmer) return;

    try {
        let allFarmers = JSON.parse(localStorage.getItem('agri-farmers') || '[]');
        allFarmers = allFarmers.map((f: any) => 
            f.email === selectedFarmer.email ? { ...f, status: 'removed' } : f
        );
        localStorage.setItem('agri-farmers', JSON.stringify(allFarmers));

        toast({ title: 'Farmer Removed', description: `${selectedFarmer.name}'s account has been marked as removed.`, variant: 'destructive' });
        loadFarmers();
        setDeleteOpen(false);
        setSelectedFarmer(null);
    } catch (error) {
         toast({ title: 'Deletion Failed', description: 'Could not remove the farmer.', variant: 'destructive' });
    }
  };

  const openDeleteDialog = (farmer: Farmer) => {
    setSelectedFarmer(farmer);
    setDeleteOpen(true);
  };
  
  const openEditDialog = (farmer: Farmer) => {
    setSelectedFarmer(farmer);
    setEditOpen(true);
  };

  const openProfileDialog = (farmer: Farmer) => {
    setSelectedFarmer(farmer);
    setProfileOpen(true);
  }

  const { activeFarmers, removedFarmers } = useMemo(() => {
    const filtered = farmers.filter(farmer => 
        farmer.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        farmer.id.toLowerCase().includes(searchTerm.toLowerCase())
    );
    return {
        activeFarmers: filtered.filter(f => f.status === 'active'),
        removedFarmers: filtered.filter(f => f.status === 'removed'),
    };
  }, [farmers, searchTerm]);

  const convertToCSV = (data: Farmer[]) => {
    const headers = ['Farmer ID', 'Name', 'Email', 'Location', 'Status'];
    const rows = data.map(farmer => 
      [farmer.id, `"${farmer.name}"`, farmer.email, `"${farmer.location}"`, farmer.status].join(',')
    );
    return [headers.join(','), ...rows].join('\n');
  };

  const handleDownload = () => {
    const csvContent = convertToCSV([...activeFarmers, ...removedFarmers]);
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
  
  const togglePasswordVisibility = (farmerId: string) => {
    setVisiblePasswords(prev => ({ ...prev, [farmerId]: !prev[farmerId] }));
  };
  
  const FarmerCard = ({ farmer }: { farmer: Farmer }) => (
    <Card className={`flex flex-col ${farmer.status === 'removed' ? 'opacity-60 bg-muted/30' : ''}`}>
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
                       <DropdownMenuItem onClick={() => openProfileDialog(farmer)}>
                           <UserIcon className="mr-2 h-4 w-4" /> View Profile
                       </DropdownMenuItem>
                       <DropdownMenuItem onClick={() => handleViewCrops(farmer)}>
                           <Eye className="mr-2 h-4 w-4" /> View Crops
                       </DropdownMenuItem>
                       {farmer.status === 'active' && (
                        <>
                          <DropdownMenuItem onClick={() => openEditDialog(farmer)}>
                              <Edit className="mr-2 h-4 w-4" /> Edit
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onClick={() => openDeleteDialog(farmer)} className="text-destructive">
                              <Trash2 className="mr-2 h-4 w-4" /> Remove Account
                          </DropdownMenuItem>
                        </>
                       )}
                       {farmer.status === 'removed' && (
                           <DropdownMenuItem onClick={() => handleRestoreFarmer(farmer)}>
                               <Undo className="mr-2 h-4 w-4" /> Restore Account
                           </DropdownMenuItem>
                       )}
                   </DropdownMenuContent>
               </DropdownMenu>
           </div>
       </CardHeader>
       <CardContent className="flex-grow space-y-4">
           <div>
               <Label>Location</Label>
               <p className="text-sm">{farmer.location}</p>
           </div>
           <div>
               <Label>Password</Label>
                <div className="flex items-center gap-2">
                  <Input
                       type={visiblePasswords[farmer.id] ? 'text' : 'password'}
                       value={farmer.password}
                       readOnly
                       className="border-none p-0 h-auto bg-transparent"
                   />
                   <Button variant="ghost" size="icon" onClick={() => togglePasswordVisibility(farmer.id)}>
                       {visiblePasswords[farmer.id] ? <EyeOff className="h-4 w-4"/> : <Eye className="h-4 w-4"/>}
                   </Button>
               </div>
           </div>
            <div>
               <Label>Activity (Last 4 Weeks)</Label>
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

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
            Array.from({ length: 2 }).map((_, i) => (
                <Card key={i}><CardContent className="p-6"><Skeleton className="h-80 w-full" /></CardContent></Card>
            ))
        ) : activeFarmers.length > 0 ? (
          activeFarmers.map((farmer) => <FarmerCard key={farmer.id} farmer={farmer} />)
        ) : (
            !loading && farmers.length > 0 && <div className="col-span-full text-center h-24 py-10">No active farmers match your search.</div>
        )}
      </div>

      {loading && activeFarmers.length === 0 && removedFarmers.length === 0 && (
         <div className="col-span-full text-center h-24 py-10">No farmers found.</div>
      )}

      {removedFarmers.length > 0 && (
        <div className="mt-12">
            <h2 className="text-2xl font-bold tracking-tight">Removed Accounts</h2>
            <p className="text-muted-foreground">These accounts are inactive and can be restored.</p>
            <Separator className="my-4" />
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {removedFarmers.map((farmer) => <FarmerCard key={farmer.id} farmer={farmer} />)}
            </div>
        </div>
      )}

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
      
      {/* Edit Farmer Dialog */}
        <Dialog open={isEditOpen} onOpenChange={setEditOpen}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Edit Farmer: {selectedFarmer?.name}</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleUpdateFarmer}>
                    <div className="grid gap-4 py-4">
                        <div className="space-y-2">
                            <Label htmlFor="edit-name">Name</Label>
                            <Input id="edit-name" name="name" defaultValue={selectedFarmer?.name} required />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="edit-email">Email</Label>
                            <Input id="edit-email" name="email" type="email" defaultValue={selectedFarmer?.email} disabled />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="edit-location">Location</Label>
                            <Input id="edit-location" name="location" defaultValue={selectedFarmer?.location} required />
                        </div>
                    </div>
                    <DialogFooter>
                        <DialogClose asChild><Button type="button" variant="secondary">Cancel</Button></DialogClose>
                        <Button type="submit">Save Changes</Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>

        {/* Delete Confirmation Dialog */}
        <Dialog open={isDeleteOpen} onOpenChange={setDeleteOpen}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Are you sure?</DialogTitle>
                    <DialogDescription>
                        This action will mark the account for {selectedFarmer?.name} as removed. They will not be able to log in but their data will be preserved.
                    </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                    <DialogClose asChild><Button variant="outline">Cancel</Button></DialogClose>
                    <Button variant="destructive" onClick={handleConfirmDelete}>Remove Account</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>

        {/* View Profile Dialog */}
        <Dialog open={isProfileOpen} onOpenChange={setProfileOpen}>
            <DialogContent>
                <DialogHeader>
                    <div className="flex items-center gap-4">
                        <Avatar className="h-16 w-16">
                            <AvatarImage src={`https://picsum.photos/seed/${selectedFarmer?.name}/100/100`} />
                            <AvatarFallback>{selectedFarmer?.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div>
                            <DialogTitle className="text-2xl">{selectedFarmer?.name}</DialogTitle>
                            <DialogDescription>{selectedFarmer?.email}</DialogDescription>
                        </div>
                    </div>
                </DialogHeader>
                <div className="py-4 space-y-2">
                    <div>
                        <Label>Location</Label>
                        <p className="text-sm">{selectedFarmer?.location}</p>
                    </div>
                    <div>
                        <Label>Total Crops Managed</Label>
                        <p className="text-sm">{selectedFarmerCrops.length}</p>
                    </div>
                </div>
                <DialogFooter>
                    <DialogClose asChild><Button>Close</Button></DialogClose>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    </div>
  );
}
