'use client';

import React, { useState, useMemo, useEffect } from 'react';
import Image from 'next/image';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Download,
  MoreHorizontal,
  PlusCircle,
  Upload,
  Image as ImageIcon,
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';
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
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useAuth } from '@/hooks/useAuth';
import { Progress } from '@/components/ui/progress';

type Crop = {
  id: string;
  farmerName: string;
  name: string;
  plantingDate: string;
  growthStage: 'Seedling' | 'Vegetative' | 'Flowering' | 'Harvest' | 'Start';
  diseaseHistory: string;
  imageUrl: string;
};

type SoilTest = {
  id: string;
  farmerName: string;
  date: string;
  ph: number;
  nitrogen: number;
  phosphorus: number;
  potassium: number;
};

// Mock data for suggested growth days
const CROP_GROWTH_DAYS: { [key: string]: number } = {
  tomato: 70,
  potato: 90,
  ragi: 100,
  wheat: 120,
  default: 90,
};


export default function CropDataPage() {
  const [crops, setCrops] = useState<Crop[]>([]);
  const [soilTests, setSoilTests] = useState<SoilTest[]>([]);
  const [selectedCrop, setSelectedCrop] = useState<Crop | null>(null);
  const [selectedTest, setSelectedTest] = useState<SoilTest | null>(null);
  const [isAddOpen, setAddOpen] = useState(false);
  const [isEditOpen, setEditOpen] = useState(false);
  const [isViewOpen, setViewOpen] = useState(false);
  const [isUploadTestOpen, setUploadTestOpen] = useState(false);
  const [isViewTestOpen, setViewTestOpen] = useState(false);
  const { toast } = useToast();
  const { user } = useAuth();
  const [currentDate, setCurrentDate] = useState(new Date());

  useEffect(() => {
    // Update the current date every day
    const timer = setInterval(() => setCurrentDate(new Date()), 1000 * 60 * 60 * 24);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!user?.name) return;
    try {
      const allCrops = JSON.parse(localStorage.getItem('agri-crops') || '[]');
      const userCrops = allCrops.filter((crop: Crop) => crop.farmerName === user.name);
      setCrops(userCrops);
      
      const allTests = JSON.parse(localStorage.getItem('agri-soil-tests') || '[]');
      const userTests = allTests.filter((test: SoilTest) => test.farmerName === user.name);
      setSoilTests(userTests);
    } catch (error) {
      console.error("Could not load data from local storage", error);
    }
  }, [user]);

  const updateLocalStorage = (storageKey: string, data: any[]) => {
     try {
      localStorage.setItem(storageKey, JSON.stringify(data));
    } catch (error) {
      console.error(`Failed to save to ${storageKey}`, error);
      toast({ title: "Error", description: "Could not save changes.", variant: "destructive" });
    }
  };


  const handleAddOrEditCrop = (
    event: React.FormEvent<HTMLFormElement>,
    cropId?: string
  ) => {
    event.preventDefault();
    if (!user) return;
    
    const formData = new FormData(event.currentTarget);
    const cropData = {
      name: formData.get('cropName') as string,
      plantingDate: formData.get('plantingDate') as string,
      growthStage: formData.get('growthStage') as Crop['growthStage'],
      diseaseHistory: formData.get('diseaseHistory') as string,
      imageUrl: formData.get('imageUrl') as string || `https://picsum.photos/seed/${(formData.get('cropName') as string).toLowerCase()}/400/400`,
      farmerName: user.name,
    };

    const allCrops = JSON.parse(localStorage.getItem('agri-crops') || '[]');

    if (cropId) {
      // Editing
      const updatedAllCrops = allCrops.map((c: Crop) => (c.id === cropId ? { ...c, ...cropData } : c));
      updateLocalStorage('agri-crops', updatedAllCrops);
      setCrops(updatedAllCrops.filter((c: Crop) => c.farmerName === user.name));
      toast({ title: 'Crop Updated', description: `${cropData.name} has been updated.` });
      setEditOpen(false);
    } else {
      // Adding
      const newCrop = {
        id: `CROP${Date.now()}`,
        ...cropData,
      };
      const updatedAllCrops = [...allCrops, newCrop];
      updateLocalStorage('agri-crops', updatedAllCrops);
      setCrops(prev => [...prev, newCrop]);
      toast({ title: 'Crop Added', description: `${newCrop.name} has been added.` });
      setAddOpen(false);
    }
  };

  const handleUploadSoilTest = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!user) {
        toast({title: "Error", description: "You must be logged in to upload a test.", variant: "destructive"});
        return;
    }

    const formData = new FormData(event.currentTarget);
    const newTest: SoilTest = {
      id: `SOIL${Date.now()}`,
      farmerName: user.name,
      date: formData.get('testDate') as string,
      ph: parseFloat(formData.get('phLevel') as string),
      nitrogen: parseInt(formData.get('nitrogenLevel') as string, 10),
      phosphorus: parseInt(formData.get('phosphorusLevel') as string, 10),
      potassium: parseInt(formData.get('potassiumLevel') as string, 10),
    };
    
    try {
        const allTests = JSON.parse(localStorage.getItem('agri-soil-tests') || '[]');
        const updatedTests = [...allTests, newTest];
        localStorage.setItem('agri-soil-tests', JSON.stringify(updatedTests));
        setSoilTests(prevTests => [...prevTests, newTest]);
        toast({ title: 'Soil Test Uploaded', description: `Test ID ${newTest.id} has been added.` });
        setUploadTestOpen(false);
    } catch(error) {
        console.error("Failed to save soil test", error);
        toast({title: "Error", description: "Could not save the soil test.", variant: "destructive"});
    }
  };
  
  const handleViewSoilTest = (test: SoilTest) => {
    setSelectedTest(test);
    setViewTestOpen(true);
  };

  const handleDownloadPdf = (testId: string) => {
    toast({
      title: 'Download Started',
      description: `Downloading report for Test ID ${testId}.`,
    });
  };

  const handleViewDetails = (crop: Crop) => {
    setSelectedCrop(crop);
    setViewOpen(true);
  };

  const handleEdit = (crop: Crop) => {
    setSelectedCrop(crop);
    setEditOpen(true);
  };

  const handleDownloadHistory = (cropName: string) => {
    toast({
      title: 'Download Started',
      description: `Downloading history for ${cropName}.`,
    });
  };

  const growthStageData = useMemo(() => {
    const stageCounts = crops.reduce((acc, crop) => {
      acc[crop.growthStage] = (acc[crop.growthStage] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(stageCounts).map(([name, count]) => ({ name, count }));
  }, [crops]);

  const latestSoilTestData = useMemo(() => {
    if (soilTests.length === 0) return [];
    const latestTest = soilTests.reduce((latest, current) => new Date(current.date) > new Date(latest.date) ? current : latest);
    
    return [
      { name: 'pH', value: latestTest.ph, fill: 'hsl(var(--chart-1))' },
      { name: 'Nitrogen', value: latestTest.nitrogen, fill: 'hsl(var(--chart-2))' },
      { name: 'Phosphorus', value: latestTest.phosphorus, fill: 'hsl(var(--chart-3))' },
      { name: 'Potassium', value: latestTest.potassium, fill: 'hsl(var(--chart-4))' },
    ];
  }, [soilTests]);

  const getDaysGrown = (plantingDate: string) => {
    const plantDate = new Date(plantingDate);
    const timeDiff = currentDate.getTime() - plantDate.getTime();
    return Math.max(0, Math.floor(timeDiff / (1000 * 3600 * 24)));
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
          <Dialog open={isAddOpen} onOpenChange={setAddOpen}>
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
              <form onSubmit={handleAddOrEditCrop}>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="cropName" className="text-right">Name</Label>
                    <Input id="cropName" name="cropName" className="col-span-3" required />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="plantingDate" className="text-right">Planting Date</Label>
                    <Input id="plantingDate" name="plantingDate" type="date" className="col-span-3" required/>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="growthStage" className="text-right">Growth Stage</Label>
                    <Input id="growthStage" name="growthStage" className="col-span-3" required />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="diseaseHistory" className="text-right">Disease History</Label>
                    <Input id="diseaseHistory" name="diseaseHistory" className="col-span-3" />
                  </div>
                   <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="imageUrl" className="text-right">Image URL</Label>
                    <Input id="imageUrl" name="imageUrl" className="col-span-3" placeholder="Optional image URL"/>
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

      <div className="grid gap-8 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Growth Stage Distribution</CardTitle></CardHeader>
          <CardContent>
            <div className="h-[300px]">
             {crops.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={growthStageData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis allowDecimals={false} />
                    <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--background))' }} />
                    <Legend />
                    <Bar dataKey="count" fill="hsl(var(--primary))" name="Number of Crops" />
                    </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                    No crop data available.
                </div>
              )}
            </div>
          </CardContent>
        </Card>

         <Card>
          <CardHeader><CardTitle>Latest Soil Nutrient Analysis</CardTitle></CardHeader>
          <CardContent>
             {soilTests.length > 0 ? (
                <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={latestSoilTestData} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" />
                    <YAxis type="category" dataKey="name" width={120} />
                    <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--background))' }} cursor={{fill: 'hsl(var(--muted))'}} />
                    <Bar dataKey="value" name="Value" />
                    </BarChart>
                </ResponsiveContainer>
                </div>
            ) : (
                <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                    No soil test data available.
                </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="my-8">
        <CardHeader>
          <CardTitle>My Crops</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {crops.length > 0 ? (
              crops.map((crop) => {
                const daysGrown = getDaysGrown(crop.plantingDate);
                const suggestedDays = CROP_GROWTH_DAYS[crop.name.toLowerCase()] || CROP_GROWTH_DAYS.default;
                const progress = Math.min(100, (daysGrown / suggestedDays) * 100);

                return (
                  <Card key={crop.id} className="flex flex-col">
                    <CardHeader className="p-0">
                      <div className="relative h-48 w-full">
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
                    <CardContent className="p-4 flex-grow">
                      <h3 className="text-lg font-bold">{crop.name}</h3>
                      <div className="mt-2">
                        <div className="flex justify-between text-sm text-muted-foreground mb-1">
                          <span>Days Grown</span>
                          <span>{daysGrown} / {suggestedDays}</span>
                        </div>
                        <Progress value={progress} />
                      </div>
                    </CardContent>
                    <CardFooter className="p-4 pt-0">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="outline" className="w-full">
                            <MoreHorizontal className="mr-2 h-4 w-4" />
                            Manage
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-48">
                          <DropdownMenuItem onClick={() => handleViewDetails(crop)}>View Details</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleEdit(crop)}>Edit</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleDownloadHistory(crop.name)}>Download History</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </CardFooter>
                  </Card>
                );
              })
            ) : (
              <div className="col-span-full text-center text-muted-foreground py-24">
                <p>You haven't added any crops yet.</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Soil Test History</CardTitle>
          <Dialog open={isUploadTestOpen} onOpenChange={setUploadTestOpen}>
            <DialogTrigger asChild>
              <Button variant="outline"><Upload className="mr-2 h-4 w-4" /> Upload New Test</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Upload New Soil Test</DialogTitle>
                <DialogDescription>Enter the results from your latest soil test.</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleUploadSoilTest}>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="testDate" className="text-right">Test Date</Label>
                    <Input id="testDate" name="testDate" type="date" className="col-span-3" required />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="phLevel" className="text-right">pH Level</Label>
                    <Input id="phLevel" name="phLevel" type="number" step="0.1" className="col-span-3" required />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="nitrogenLevel" className="text-right">Nitrogen (kg/ha)</Label>
                    <Input id="nitrogenLevel" name="nitrogenLevel" type="number" className="col-span-3" required />
                  </div>
                   <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="phosphorusLevel" className="text-right">Phosphorus (kg/ha)</Label>
                    <Input id="phosphorusLevel" name="phosphorusLevel" type="number" className="col-span-3" required />
                  </div>
                   <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="potassiumLevel" className="text-right">Potassium (kg/ha)</Label>
                    <Input id="potassiumLevel" name="potassiumLevel" type="number" className="col-span-3" required />
                  </div>
                </div>
                <DialogFooter>
                   <DialogClose asChild><Button type="button" variant="secondary">Cancel</Button></DialogClose>
                  <Button type="submit">Upload Test</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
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
                  <TableHead>Phosphorus</TableHead>
                  <TableHead>Potassium</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {soilTests.length > 0 ? (
                  soilTests.map((test) => (
                    <TableRow key={test.id}>
                      <TableCell>{test.id}</TableCell>
                      <TableCell>{test.date}</TableCell>
                      <TableCell>{test.ph}</TableCell>
                      <TableCell>{test.nitrogen} kg/ha</TableCell>
                      <TableCell>{test.phosphorus} kg/ha</TableCell>
                      <TableCell>{test.potassium} kg/ha</TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon"><MoreHorizontal className="h-4 w-4" /></Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleViewSoilTest(test)}>View Full Report</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleDownloadPdf(test.id)}>Download PDF</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={7} className="h-24 text-center">
                      You haven't uploaded any soil tests yet.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Edit Crop Dialog */}
      <Dialog open={isEditOpen} onOpenChange={setEditOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Edit Crop</DialogTitle>
            <DialogDescription>Update the details for {selectedCrop?.name}.</DialogDescription>
          </DialogHeader>
          {selectedCrop && (
            <form onSubmit={(e) => handleAddOrEditCrop(e, selectedCrop.id)}>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="edit-cropName" className="text-right">Name</Label>
                  <Input id="edit-cropName" name="cropName" defaultValue={selectedCrop.name} className="col-span-3" required />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="edit-plantingDate" className="text-right">Planting Date</Label>
                  <Input id="edit-plantingDate" name="plantingDate" type="date" defaultValue={selectedCrop.plantingDate} className="col-span-3" required />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="edit-growthStage" className="text-right">Growth Stage</Label>
                  <Input id="edit-growthStage" name="growthStage" defaultValue={selectedCrop.growthStage} className="col-span-3" required />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="edit-diseaseHistory" className="text-right">Disease History</Label>
                  <Input id="edit-diseaseHistory" name="diseaseHistory" defaultValue={selectedCrop.diseaseHistory} className="col-span-3" />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="edit-imageUrl" className="text-right">Image URL</Label>
                    <Input id="edit-imageUrl" name="imageUrl" defaultValue={selectedCrop.imageUrl} className="col-span-3"/>
                </div>
              </div>
              <DialogFooter>
                <DialogClose asChild><Button type="button" variant="secondary">Cancel</Button></DialogClose>
                <Button type="submit">Save Changes</Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
      
      {/* View Crop Details Dialog */}
      <Dialog open={isViewOpen} onOpenChange={setViewOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{selectedCrop?.name}</DialogTitle>
            <DialogDescription>Crop ID: {selectedCrop?.id}</DialogDescription>
          </DialogHeader>
          {selectedCrop && (
             <div className="space-y-4">
                <div className="relative h-60 w-full">
                    <Image src={selectedCrop.imageUrl} alt={selectedCrop.name} fill className="rounded-md object-cover" data-ai-hint="crop photo" />
                </div>
                <div><strong>Planting Date:</strong> {selectedCrop.plantingDate}</div>
                <div><strong>Growth Stage:</strong> <Badge variant="outline">{selectedCrop.growthStage}</Badge></div>
                <div><strong>Disease History:</strong> {selectedCrop.diseaseHistory}</div>
            </div>
          )}
           <DialogFooter>
                <Button onClick={() => setViewOpen(false)}>Close</Button>
            </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View Soil Test Dialog */}
      <Dialog open={isViewTestOpen} onOpenChange={setViewTestOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Soil Test Report</DialogTitle>
            <DialogDescription>Full details for Test ID: {selectedTest?.id}</DialogDescription>
          </DialogHeader>
          {selectedTest && (
             <div className="space-y-4 py-4">
                <div><strong>Test ID:</strong> {selectedTest.id}</div>
                <div><strong>Test Date:</strong> {selectedTest.date}</div>
                <div><strong>pH Level:</strong> {selectedTest.ph}</div>
                <div><strong>Nitrogen Level:</strong> <Badge>{selectedTest.nitrogen} kg/ha</Badge></div>
                <div><strong>Phosphorus Level:</strong> <Badge>{selectedTest.phosphorus} kg/ha</Badge></div>
                <div><strong>Potassium Level:</strong> <Badge>{selectedTest.potassium} kg/ha</Badge></div>
            </div>
          )}
           <DialogFooter>
                <Button onClick={() => setViewTestOpen(false)}>Close</Button>
            </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
