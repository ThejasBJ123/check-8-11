'use client';

import React, { useState, useEffect } from 'react';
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
  Image as ImageIcon,
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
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
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useAuth } from '@/hooks/useAuth';

type Sale = {
  id: string;
  farmerName: string;
  crop: string;
  quantity: string;
  price: string;
  status: 'Available' | 'Sold';
  imageUrl: string;
};

export default function SellingPage() {
  const [sales, setSales] = useState<Sale[]>([]);
  const [isAddOpen, setAddOpen] = useState(false);
  const [isEditOpen, setEditOpen] = useState(false);
  const [selectedSale, setSelectedSale] = useState<Sale | null>(null);
  const { toast } = useToast();
  const { user } = useAuth();

  useEffect(() => {
    if (!user) return;
    try {
        const allSales = JSON.parse(localStorage.getItem('agri-sales') || '[]');
        const userSales = allSales.filter((sale: Sale) => sale.farmerName === user.name);
        setSales(userSales);
    } catch (error) {
        console.error("Could not load sales from local storage", error);
    }
  }, [user]);

  const updateLocalStorage = (updatedSales: Sale[]) => {
    try {
      localStorage.setItem('agri-sales', JSON.stringify(updatedSales));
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
        ).toLowerCase()}/40/40`,
    };

    const allSales = JSON.parse(localStorage.getItem('agri-sales') || '[]');
    
    if (saleId) {
      // Editing
      const updatedAllSales = allSales.map((s: Sale) => (s.id === saleId ? { ...s, ...saleData } : s));
      updateLocalStorage(updatedAllSales);
      setSales(updatedAllSales.filter((s: Sale) => s.farmerName === user.name));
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
      setSales(prev => [...prev, newSale]);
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
    const updatedAllSales = allSales.filter((s: Sale) => s.id !== saleId);
    updateLocalStorage(updatedAllSales);
    setSales(sales.filter((s) => s.id !== saleId));
    toast({
      title: 'Listing Deleted',
      description: 'The sale listing has been removed.',
      variant: 'destructive',
    });
  };
  
  const handleDownload = () => {
    toast({
        title: 'Preparing Download',
        description: 'Your sales history will be downloaded shortly.',
    })
  }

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

      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Crop</TableHead>
              <TableHead>Quantity</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sales.map((sale) => (
              <TableRow key={sale.id}>
                <TableCell className="flex items-center gap-4">
                  <Avatar>
                    <AvatarImage src={sale.imageUrl} alt={sale.crop} data-ai-hint="crop photo" />
                    <AvatarFallback>
                      <ImageIcon />
                    </AvatarFallback>
                  </Avatar>
                  <span className="font-medium">{sale.crop}</span>
                </TableCell>
                <TableCell>{sale.quantity}</TableCell>
                <TableCell>{sale.price}</TableCell>
                <TableCell>
                  <Badge
                    variant={sale.status === 'Sold' ? 'secondary' : 'default'}
                  >
                    {sale.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => handleEditClick(sale)}>
                        Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        className="text-destructive"
                        onClick={() => handleDeleteClick(sale.id)}
                      >
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
             {sales.length === 0 && (
                <TableRow>
                    <TableCell colSpan={5} className="h-24 text-center">
                        You haven't listed any crops for sale yet.
                    </TableCell>
                </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      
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
