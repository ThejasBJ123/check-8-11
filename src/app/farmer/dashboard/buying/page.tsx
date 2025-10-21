'use client';

import React, { useState, useMemo, useEffect } from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Download, Filter, ShoppingCart, Image as ImageIcon, ShoppingBag, MoreHorizontal, Trash2, Undo, Ban } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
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
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/hooks/useAuth';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';


type Product = {
  id: string;
  name: string;
  seller: string;
  quantity: string;
  price: string;
  imageUrl: string;
  status: 'Available' | 'Sold';
  buyer?: string;
  purchaseStatus?: 'active' | 'removed';
  purchaseDate?: string;
};

const ALLOWED_IMAGE_DOMAINS = ['picsum.photos', 'images.unsplash.com', 'placehold.co', 'images.contentstack.io'];


export default function BuyingPage() {
  const { toast } = useToast();
  const { user } = useAuth();
  const [filter, setFilter] = useState('');
  const [availableProducts, setAvailableProducts] = useState<Product[]>([]);
  const [purchasedProducts, setPurchasedProducts] = useState<Product[]>([]);
  const [removedPurchases, setRemovedPurchases] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isConfirmOpen, setConfirmOpen] = useState(false);
  const [isCancelConfirmOpen, setCancelConfirmOpen] = useState(false);
  
  const loadProducts = () => {
    if (!user) return;
    setLoading(true);
    try {
      const allSales: Product[] = JSON.parse(localStorage.getItem('agri-sales') || '[]');
      
      const available: Product[] = [];
      const purchased: Product[] = [];
      const removed: Product[] = [];

      allSales.forEach((sale) => {
        const formattedProduct: Product = {
            id: sale.id,
            name: (sale as any).crop || sale.name, // Handle both 'crop' and 'name'
            seller: sale.seller || (sale as any).farmerName,
            quantity: sale.quantity,
            price: sale.price,
            imageUrl: sale.imageUrl,
            status: sale.status,
            buyer: sale.buyer,
            purchaseStatus: sale.purchaseStatus || 'active',
            purchaseDate: sale.purchaseDate,
        };

        if (sale.status === 'Available' && (sale.seller || (sale as any).farmerName) !== user.name) {
          available.push(formattedProduct);
        } else if (sale.status === 'Sold' && sale.buyer === user.name) {
          if (sale.purchaseStatus === 'removed') {
            removed.push(formattedProduct);
          } else {
            purchased.push(formattedProduct);
          }
        }
      });
      
      setAvailableProducts(available);
      setPurchasedProducts(purchased.reverse());
      setRemovedPurchases(removed.reverse());

    } catch (error) {
      console.error("Could not load sales data from local storage", error);
      toast({ title: 'Error', description: 'Could not load products.', variant: 'destructive'});
    } finally {
        setLoading(false);
    }
  }

  useEffect(() => {
    if(user) {
        loadProducts();
    }
  }, [user]);

  const handleDownloadHistory = () => {
    toast({
      title: 'Download Started',
      description: 'Your purchase history will be downloaded shortly.',
    });
  };

  const handleBuyClick = (product: Product) => {
    setSelectedProduct(product);
    setConfirmOpen(true);
  };
  
  const handleConfirmPurchase = () => {
    if (!selectedProduct || !user) return;
    
    try {
        const allSales = JSON.parse(localStorage.getItem('agri-sales') || '[]');
        const updatedSales = allSales.map((sale: any) => 
            sale.id === selectedProduct.id ? { ...sale, crop: selectedProduct.name, farmerName: selectedProduct.seller, status: 'Sold', buyer: user.name, purchaseStatus: 'active', purchaseDate: new Date().toISOString() } : sale
        );
        localStorage.setItem('agri-sales', JSON.stringify(updatedSales));
        
        loadProducts();

        toast({
            title: 'Purchase Successful',
            description: `You have successfully purchased ${selectedProduct.name}.`,
        });

    } catch (error) {
        toast({
            title: 'Purchase Failed',
            description: 'Could not complete the purchase.',
            variant: 'destructive',
        });
    }

    setConfirmOpen(false);
    setSelectedProduct(null);
  };

  const handleCancelPurchaseClick = (product: Product) => {
    setSelectedProduct(product);
    setCancelConfirmOpen(true);
  };
  
  const handleConfirmCancelPurchase = () => {
    if (!selectedProduct) return;
    try {
        const allSales = JSON.parse(localStorage.getItem('agri-sales') || '[]');
        const updatedSales = allSales.map((sale: any) => 
            sale.id === selectedProduct.id ? { ...sale, status: 'Available', buyer: undefined, purchaseDate: undefined, purchaseStatus: undefined } : sale
        );
        localStorage.setItem('agri-sales', JSON.stringify(updatedSales));
        loadProducts();
        toast({
            title: 'Purchase Canceled',
            description: `Your purchase of ${selectedProduct.name} has been canceled.`,
        });
    } catch (error) {
         toast({ title: 'Error', description: 'Could not cancel the purchase.', variant: 'destructive' });
    }
    setCancelConfirmOpen(false);
    setSelectedProduct(null);
  }

  const updatePurchaseStatus = (productId: string, status: 'active' | 'removed') => {
    try {
        let allSales = JSON.parse(localStorage.getItem('agri-sales') || '[]');
        allSales = allSales.map((sale: Product) => 
            sale.id === productId ? { ...sale, purchaseStatus: status } : sale
        );
        localStorage.setItem('agri-sales', JSON.stringify(allSales));
        loadProducts();
        toast({
            title: status === 'removed' ? 'Purchase Removed' : 'Purchase Restored',
            description: `The item has been ${status}.`,
        });
    } catch(error) {
        toast({ title: 'Error', description: 'Could not update purchase status.', variant: 'destructive' });
    }
  };

  const filteredProducts = useMemo(() => {
    return availableProducts.filter((product) =>
      product.name.toLowerCase().includes(filter.toLowerCase())
    );
  }, [availableProducts, filter]);
  
  const filteredPurchasedProducts = useMemo(() => {
    return purchasedProducts.filter((product) =>
      product.name.toLowerCase().includes(filter.toLowerCase())
    );
  }, [purchasedProducts, filter]);

  const filteredRemovedPurchases = useMemo(() => {
    return removedPurchases.filter((product) =>
      product.name.toLowerCase().includes(filter.toLowerCase())
    );
  }, [removedPurchases, filter]);
  
  const canCancelPurchase = (purchaseDate?: string) => {
    if (!purchaseDate) return false;
    const fifteenDaysInMs = 15 * 24 * 60 * 60 * 1000;
    const purchaseTime = new Date(purchaseDate).getTime();
    const currentTime = new Date().getTime();
    return (currentTime - purchaseTime) < fifteenDaysInMs;
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="font-headline text-3xl font-bold tracking-tight">
            Buying
          </h1>
          <p className="text-muted-foreground">
            Purchase seeds, fertilizers, or crops.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleDownloadHistory}>
            <Download className="mr-2 h-4 w-4" />
            Download History
          </Button>
        </div>
      </div>

      <div className="flex justify-between items-center mb-4">
        <div className="relative w-full max-w-sm">
          <Filter className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Filter by product..."
            className="pl-8"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          />
        </div>
      </div>

      <div>
        <h2 className="text-2xl font-bold tracking-tight">Available For Sale</h2>
        <Separator className="my-4"/>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {loading ? (
                Array.from({ length: 4 }).map((_, i) => (
                    <Card key={i}>
                        <CardHeader className="p-0">
                            <Skeleton className="h-48 w-full rounded-t-lg" />
                        </CardHeader>
                        <CardContent className="p-4">
                            <Skeleton className="h-6 w-3/4 mb-2" />
                            <Skeleton className="h-4 w-1/2 mb-4" />
                            <Skeleton className="h-8 w-1/3" />
                        </CardContent>
                        <CardFooter className="p-4 pt-0">
                            <Skeleton className="h-10 w-full" />
                        </CardFooter>
                    </Card>
                ))
            ) : filteredProducts.length > 0 ? (
            filteredProducts.map((product) => {
                let imageUrl = product.imageUrl;
                try {
                const url = new URL(product.imageUrl);
                if (!ALLOWED_IMAGE_DOMAINS.includes(url.hostname)) {
                    imageUrl = `https://picsum.photos/seed/${product.name.toLowerCase()}/400/300`;
                }
                } catch (e) {
                imageUrl = `https://picsum.photos/seed/${product.name.toLowerCase()}/400/300`;
                }
                
                return(
                <Card key={product.id} className="flex flex-col">
                <CardHeader className="p-0">
                    <div className="relative h-48 w-full">
                    <Image 
                        src={imageUrl} 
                        alt={product.name} 
                        fill 
                        className="object-cover rounded-t-lg"
                        data-ai-hint="product photo"
                    />
                    <Badge className="absolute top-2 right-2" variant="secondary">
                        {product.quantity} left
                    </Badge>
                    </div>
                </CardHeader>
                <CardContent className="p-4 flex-grow">
                    <h3 className="text-lg font-bold">{product.name}</h3>
                    <p className="text-sm text-muted-foreground">Sold by: {product.seller}</p>
                    <p className="text-xl font-semibold mt-2">₹{product.price.replace(/₹/g, '')}</p>
                </CardContent>
                <CardFooter className="p-4 pt-0">
                    <Button className="w-full" onClick={() => handleBuyClick(product)}>
                    <ShoppingCart className="mr-2 h-4 w-4" />
                    Buy Now
                    </Button>
                </CardFooter>
                </Card>
                )})
            ) : (
            <div className="col-span-full text-center py-24 text-muted-foreground">
                No products available for sale from other farmers.
            </div>
            )}
        </div>
      </div>

      <div className="mt-12">
        <h2 className="text-2xl font-bold tracking-tight">My Purchases</h2>
        <Separator className="my-4"/>
         <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {loading ? (
                 Array.from({ length: 2 }).map((_, i) => <Card key={i}><CardContent className="p-4"><Skeleton className="h-64 w-full" /></CardContent></Card>)
            ) : filteredPurchasedProducts.length > 0 ? (
                filteredPurchasedProducts.map((product) => {
                    let imageUrl = product.imageUrl;
                    try {
                        const url = new URL(product.imageUrl);
                        if (!ALLOWED_IMAGE_DOMAINS.includes(url.hostname)) {
                            imageUrl = `https://picsum.photos/seed/${product.name.toLowerCase()}/400/300`;
                        }
                    } catch (e) {
                        imageUrl = `https://picsum.photos/seed/${product.name.toLowerCase()}/400/300`;
                    }
                    return(
                        <Card key={product.id} className="flex flex-col">
                            <CardHeader className="p-0">
                                <div className="relative h-48 w-full">
                                <Image src={imageUrl} alt={product.name} fill className="object-cover rounded-t-lg" data-ai-hint="product photo" />
                                <Badge className="absolute top-2 right-2" variant="destructive">Purchased</Badge>
                                </div>
                            </CardHeader>
                            <CardContent className="p-4 flex-grow">
                                <h3 className="text-lg font-bold">{product.name}</h3>
                                <p className="text-sm text-muted-foreground">Sold by: {product.seller}</p>
                                <p className="text-xl font-semibold mt-2">{product.price}</p>
                                 {product.purchaseDate && <p className="text-xs text-muted-foreground mt-1">Purchased on: {new Date(product.purchaseDate).toLocaleDateString()}</p>}
                            </CardContent>
                             <CardFooter className="p-4 pt-0">
                                <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="secondary" className="w-full">
                                        <MoreHorizontal className="mr-2 h-4 w-4" /> Manage
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent>
                                    {canCancelPurchase(product.purchaseDate) && (
                                      <DropdownMenuItem onClick={() => handleCancelPurchaseClick(product)} className="text-destructive">
                                        <Ban className="mr-2 h-4 w-4" />
                                        Cancel Purchase
                                      </DropdownMenuItem>
                                    )}
                                    <DropdownMenuItem onClick={() => updatePurchaseStatus(product.id, 'removed')}>
                                        <Trash2 className="mr-2 h-4 w-4" />
                                        Remove from History
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                                </DropdownMenu>
                            </CardFooter>
                        </Card>
                    )
                })
            ) : (
                <div className="col-span-full text-center py-24 text-muted-foreground">
                    <ShoppingBag className="mx-auto h-12 w-12" />
                    <p className="mt-4">You have not purchased any items yet.</p>
                </div>
            )}
        </div>
      </div>
       {filteredRemovedPurchases.length > 0 && (
         <div className="mt-12">
            <h2 className="text-2xl font-bold tracking-tight">Removed Purchases</h2>
            <Separator className="my-4"/>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {filteredRemovedPurchases.map((product) => {
                    let imageUrl = product.imageUrl;
                    try {
                        const url = new URL(product.imageUrl);
                        if (!ALLOWED_IMAGE_DOMAINS.includes(url.hostname)) {
                            imageUrl = `https://picsum.photos/seed/${product.name.toLowerCase()}/400/300`;
                        }
                    } catch (e) {
                        imageUrl = `https://picsum.photos/seed/${product.name.toLowerCase()}/400/300`;
                    }
                    return(
                        <Card key={product.id} className="flex flex-col opacity-70">
                            <CardHeader className="p-0">
                                <div className="relative h-48 w-full">
                                <Image src={imageUrl} alt={product.name} fill className="object-cover rounded-t-lg" data-ai-hint="product photo" />
                                <Badge className="absolute top-2 right-2" variant="destructive">Removed</Badge>
                                </div>
                            </CardHeader>
                            <CardContent className="p-4 flex-grow">
                                <h3 className="text-lg font-bold">{product.name}</h3>
                                <p className="text-sm text-muted-foreground">Sold by: {product.seller}</p>
                                <p className="text-xl font-semibold mt-2">{product.price}</p>
                            </CardContent>
                            <CardFooter className="p-4 pt-0">
                                <Button variant="outline" className="w-full" onClick={() => updatePurchaseStatus(product.id, 'active')}>
                                    <Undo className="mr-2 h-4 w-4" /> Restore
                                </Button>
                            </CardFooter>
                        </Card>
                    )
                })}
            </div>
         </div>
      )}

      {/* Confirmation Dialog */}
       <Dialog open={isConfirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Purchase</DialogTitle>
            <DialogDescription>
              Are you sure you want to buy {selectedProduct?.name} for {selectedProduct?.price}?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
                <Button variant="outline">Cancel</Button>
            </DialogClose>
            <Button onClick={handleConfirmPurchase}>Confirm Purchase</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
       {/* Cancel Purchase Confirmation Dialog */}
       <Dialog open={isCancelConfirmOpen} onOpenChange={setCancelConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancel Purchase</DialogTitle>
            <DialogDescription>
              Are you sure you want to cancel the purchase of {selectedProduct?.name}? This will make the item available for sale again. This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
                <Button variant="outline">Back</Button>
            </DialogClose>
            <Button variant="destructive" onClick={handleConfirmCancelPurchase}>Yes, Cancel Purchase</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
