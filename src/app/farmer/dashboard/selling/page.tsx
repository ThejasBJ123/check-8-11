'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import {
  Download,
  MoreHorizontal,
  PlusCircle,
  Image as ImageIcon,
  Undo,
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import Image from 'next/image';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';

type Sale = {
  id: string;
  farmerName: string;
  crop: string;
  quantity: string;
  price: string;
  status: 'Available' | 'Sold' | 'Deleted';
  imageUrl: string;
};

// List of allowed domains for next/image
const ALLOWED_IMAGE_DOMAINS = ['picsum.photos', 'images.unsplash.com', 'placehold.co', 'images.contentstack.io'];


export default function SellingPage() {
  const [sales, setSales] = useState<Sale[]>([]);
  const [isAddOpen, setAddOpen] = useState(false);
  const [isEditOpen, setEditOpen] = useState(false);
  const [selectedSale, setSelectedSale] = useState<Sale | null>(null);
  const { toast } = useToast();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);

  const loadSales = () => {
    if (!user) return;
    setLoading(true);
    try {
        const allSales = JSON.parse(localStorage.getItem('agri-sales') || '[]');
        const userSales = allSales.filter((sale: Sale) => sale.farmerName === user.name);
        setSales(userSales);
    } catch (error) {
        console.error("Could not load sales from local storage", error);
        toast({ title: "Error", description: "Failed to load your sale listings.", variant: "destructive" });
    } finally {
        setLoading(false);
    }
  };

  useEffect(() => {
    loadSales();
  }, [user]);

  const updateLocalStorage = (updatedAllSales: Sale[]) => {
    try {
      localStorage.setItem('agri-sales', JSON.stringify(updatedAllSales));
    } catch (error) {
      console.error("Failed to save sales to local storage", error);
      toast({ title: "Error", description: "Could not save changes.", variant: "destructive" });
    }
  };

  const handleAddOrEditSale = (
    event: React.FormEvent<HTMLFormElement>,
    saleId?: string
  ) => {
    event.preventDefault();
    if (!user) {
      toast({ title: "Error", description: "You must be logged in.", variant: "destructive" });
      return;
    }
    const formData = new FormData(event.currentTarget);
    const saleData = {
      farmerName: user.name,
      crop: formData.get('cropName') as string,
      quantity: formData.get('quantity') as string,
      price: formData.get('price') as string,
      status: (formData.get('status') as Sale['status']) || 'Available',
      imageUrl:
        (formData.get('imageUrl') as string) ||
        `https://picsum.photos/seed/${(
          formData.get('cropName') as string
        ).toLowerCase()}/400/300`,
    };

    const allSales = JSON.parse(localStorage.getItem('agri-sales') || '[]');
    
    if (saleId) {
      // Editing
      const updatedAllSales = allSales.map((s: Sale) => (s.id === saleId ? { ...s, ...saleData } : s));
      updateLocalStorage(updatedAllSales);
      loadSales();
      toast({
        title: 'Listing Updated',
        description: `Your ${saleData.crop} listing has been updated.`,
      });
      setEditOpen(false);
    } else {
      // Adding
      const newSale: Sale = {
        id: `SALE${Date.now()}`,
        ...saleData,
      };
      const updatedAllSales = [...allSales, newSale];
      updateLocalStorage(updatedAllSales);
      loadSales();
      toast({
        title: 'Listing Added',
        description: `${newSale.crop} has been listed for sale.`,
      });
      setAddOpen(false);
    }
  };

  const handleEditClick = (sale: Sale) => {
    setSelectedSale(sale);
    setEditOpen(true);
  };

  const handleDeleteClick = (saleId: string) => {
    const allSales = JSON.parse(localStorage.getItem('agri-sales') || '[]');
    const updatedAllSales = allSales.map((s: Sale) => s.id === saleId ? {...s, status: 'Deleted'} : s);
    updateLocalStorage(updatedAllSales);
    setSales(sales.map((s) => s.id === saleId ? {...s, status: 'Deleted'} : s));
    toast({
      title: 'Listing Removed',
      description: 'The sale listing has been moved to the deleted section.',
      variant: 'destructive',
    });
  };

  const handleRestoreClick = (saleId: string) => {
    const allSales = JSON.parse(localStorage.getItem('agri-sales') || '[]');
    const updatedAllSales = allSales.map((s: Sale) => s.id === saleId ? {...s, status: 'Available'} : s);
    updateLocalStorage(updatedAllSales);
    setSales(sales.map((s) => s.id === saleId ? {...s, status: 'Available'} : s));
    toast({
      title: 'Listing Restored',
      description: 'The sale listing is now available again.',
    });
  }
  
  const handleDownload = () => {
    toast({
        title: 'Preparing Download',
        description: 'Your sales history will be downloaded shortly.',
    })
  }

  const { availableItems, soldItems, deletedItems } = useMemo(() => {
    return sales.reduce((acc, sale) => {
        if (sale.status === 'Available') acc.availableItems.push(sale);
        else if (sale.status === 'Sold') acc.soldItems.push(sale);
        else if (sale.status === 'Deleted') acc.deletedItems.push(sale);
        return acc;
    }, { availableItems: [] as Sale[], soldItems: [] as Sale[], deletedItems: [] as Sale[] });
  }, [sales]);


  const SaleCard = ({ sale, isDeleted = false }: { sale: Sale, isDeleted?: boolean }) => {
    
    // Validate image URL to prevent Next/Image errors
    let imageUrl = sale.imageUrl;
    try {
      const url = new URL(sale.imageUrl);
      if (!ALLOWED_IMAGE_DOMAINS.includes(url.hostname)) {
        imageUrl = `https://picsum.photos/seed/${sale.crop.toLowerCase()}/400/300`;
      }
    } catch (e) {
      // If URL is invalid, fallback to placeholder
      imageUrl = `https://picsum.photos/seed/${sale.crop.toLowerCase()}/400/300`;
    }

    return (
     <Card key={sale.id} className={`flex flex-col ${isDeleted ? 'opacity-60 bg-muted/30' : ''}`}>
        <CardHeader className="p-0">
            <div className="relative h-48 w-full">
                <Image 
                    src={imageUrl} 
                    alt={sale.crop} 
                    fill 
                    className="object-cover rounded-t-lg"
                    data-ai-hint="crop photo"
                />
                 <Badge className="absolute top-2 right-2" variant={sale.status === 'Sold' ? 'secondary' : sale.status === 'Deleted' ? 'destructive' : 'default'}>
                    {sale.status}
                </Badge>
            </div>
        </CardHeader>
        <CardContent className="p-4 flex-grow">
        <h3 className="text-lg font-bold">{sale.crop}</h3>
        <p className="text-muted-foreground">{sale.quantity}</p>
        <p className="text-xl font-semibold mt-2">{sale.price}</p>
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
                {sale.status === 'Deleted' ? (
                     <DropdownMenuItem onClick={() => handleRestoreClick(sale.id)}>
                        <Undo className="mr-2 h-4 w-4" />
                        Restore
                    </DropdownMenuItem>
                ) : (
                    <>
                        <DropdownMenuItem onClick={() => handleEditClick(sale)} disabled={sale.status === 'Sold'}>
                            Edit
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                            className="text-destructive"
                            onClick={() => handleDeleteClick(sale.id)}
                        >
                            Delete
                        </DropdownMenuItem>
                    </>
                )}
            </DropdownMenuContent>
            </DropdownMenu>
        </CardFooter>
    </Card>
  )}

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="font-headline text-3xl font-bold tracking-tight">
            Selling
          </h1>
          <p className="text-muted-foreground">
            List and manage your crops for sale.
          </p>
        </div>
        <div className="flex gap-2">
          <Dialog open={isAddOpen} onOpenChange={setAddOpen}>
            <DialogTrigger asChild>
              <Button>
                <PlusCircle className="mr-2 h-4 w-4" />
                Add New Listing
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create a New Sale Listing</DialogTitle>
                <DialogDescription>
                  Fill in the details of the crop you want to sell.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleAddOrEditSale}>
                <div className="grid gap-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="cropName">Crop Name</Label>
                    <Input id="cropName" name="cropName" required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="quantity">Quantity (e.g., 50kg)</Label>
                    <Input id="quantity" name="quantity" required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="price">Price (e.g., ₹5000)</Label>
                    <Input id="price" name="price" required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="imageUrl">Image URL (Optional)</Label>
                    <Input
                      id="imageUrl"
                      name="imageUrl"
                      placeholder="https://example.com/image.jpg"
                    />
                  </div>
                </div>
                <DialogFooter>
                  <DialogClose asChild>
                    <Button variant="outline">Cancel</Button>
                  </DialogClose>
                  <Button type="submit">Create Listing</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>

          <Button variant="outline" onClick={handleDownload}>
            <Download className="mr-2 h-4 w-4" />
            Download History
          </Button>
        </div>
      </div>

       <div>
        <h2 className="text-2xl font-bold tracking-tight">Available for Sale</h2>
        <Separator className="my-4"/>
         <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {loading ? (
                Array.from({length: 2}).map((_, i) => 
                    <Card key={i}><CardContent className="p-4"><Skeleton className="h-64 w-full" /></CardContent></Card>
                )
            ) : availableItems.length > 0 ? (
                availableItems.map((sale) => <SaleCard key={sale.id} sale={sale} />)
            ) : (
                <div className="col-span-full text-center text-muted-foreground py-10">
                    <p>You haven't listed any crops for sale yet.</p>
                </div>
            )}
        </div>
       </div>

       {soldItems.length > 0 && <div className="mt-12">
            <h2 className="text-2xl font-bold tracking-tight">Sold Items</h2>
            <Separator className="my-4"/>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {soldItems.map((sale) => <SaleCard key={sale.id} sale={sale} />)}
            </div>
       </div>}
      
       {deletedItems.length > 0 && <div className="mt-12">
            <h2 className="text-2xl font-bold tracking-tight">Deleted Listings</h2>
            <Separator className="my-4"/>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {deletedItems.map((sale) => <SaleCard key={sale.id} sale={sale} isDeleted={true} />)}
            </div>
       </div>}


      {/* Edit Dialog */}
      <Dialog open={isEditOpen} onOpenChange={setEditOpen}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Edit Sale Listing</DialogTitle>
                <DialogDescription>
                  Update the details for your crop listing.
                </DialogDescription>
              </DialogHeader>
             {selectedSale && <form onSubmit={(e) => handleAddOrEditSale(e, selectedSale.id)}>
                <div className="grid gap-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="edit-cropName">Crop Name</Label>
                    <Input id="edit-cropName" name="cropName" defaultValue={selectedSale.crop} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="edit-quantity">Quantity</Label>
                    <Input id="edit-quantity" name="quantity" defaultValue={selectedSale.quantity} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="edit-price">Price</Label>
                    <Input id="edit-price" name="price" defaultValue={selectedSale.price} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="edit-status">Status</Label>
                    <Select name="status" defaultValue={selectedSale.status}>
                      <SelectTrigger id="edit-status">
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Available">Available</SelectItem>
                        <SelectItem value="Sold">Sold</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="edit-imageUrl">Image URL</Label>
                    <Input id="edit-imageUrl" name="imageUrl" defaultValue={selectedSale.imageUrl} />
                  </div>
                </div>
                <DialogFooter>
                  <DialogClose asChild>
                    <Button variant="outline">Cancel</Button>
                  </DialogClose>
                  <Button type="submit">Save Changes</Button>
                </DialogFooter>
              </form>}
            </DialogContent>
          </Dialog>
    </div>
  );
}
