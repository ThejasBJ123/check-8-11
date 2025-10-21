'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Download, PlusCircle, Filter, ShoppingCart, MoreHorizontal, Undo } from 'lucide-react';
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
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import Image from 'next/image';
import { Separator } from '@/components/ui/separator';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';

type Product = {
  id: string;
  name: string;
  seller: string;
  quantity: string;
  price: string;
  imageUrl: string;
  status: 'Available' | 'Sold';
};

const ALLOWED_IMAGE_DOMAINS = ['picsum.photos', 'images.unsplash.com', 'placehold.co', 'images.contentstack.io'];

export default function SellingBuyingPage() {
  const { toast } = useToast();
  const [filter, setFilter] = useState('');
  const [availableProducts, setAvailableProducts] = useState<Product[]>([]);
  const [soldProducts, setSoldProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isConfirmOpen, setConfirmOpen] = useState(false);
  
  const loadProducts = () => {
    setLoading(true);
    try {
      const allSales = JSON.parse(localStorage.getItem('agri-sales') || '[]');
      
      const formattedProducts = allSales.map((sale: any) => ({
        id: sale.id,
        name: sale.crop,
        seller: sale.farmerName,
        quantity: sale.quantity,
        price: sale.price,
        imageUrl: sale.imageUrl,
        status: sale.status,
      }));

      setAvailableProducts(formattedProducts.filter((p: Product) => p.status === 'Available'));
      setSoldProducts(formattedProducts.filter((p: Product) => p.status === 'Sold').reverse()); // show most recent first

    } catch (error) {
      console.error("Could not load sales data from local storage", error);
      toast({ title: 'Error', description: 'Could not load products.', variant: 'destructive'});
    } finally {
        setLoading(false);
    }
  }

  useEffect(() => {
    loadProducts();
  }, [toast]);

  const handleBuyClick = (product: Product) => {
    setSelectedProduct(product);
    setConfirmOpen(true);
  };
  
  const handleConfirmPurchase = () => {
    if (selectedProduct) {
        try {
            const allSales = JSON.parse(localStorage.getItem('agri-sales') || '[]');
            const updatedSales = allSales.map((sale: any) => 
                sale.id === selectedProduct.id ? { ...sale, status: 'Sold' } : sale
            );
            localStorage.setItem('agri-sales', JSON.stringify(updatedSales));

            // Move product from available to sold
            loadProducts();

            toast({
                title: 'Purchase Confirmed',
                description: `${selectedProduct.name} has been marked as sold.`,
            });
        } catch (error) {
             toast({
                title: 'Update Failed',
                description: 'Could not update the product status.',
                variant: 'destructive'
            });
        }
    }
    setConfirmOpen(false);
    setSelectedProduct(null);
  };

  const handleUndoSale = (productToUndo: Product) => {
    try {
        const allSales = JSON.parse(localStorage.getItem('agri-sales') || '[]');
        const updatedSales = allSales.map((sale: any) => 
            sale.id === productToUndo.id ? { ...sale, status: 'Available' } : sale
        );
        localStorage.setItem('agri-sales', JSON.stringify(updatedSales));
        
        loadProducts();

        toast({
            title: 'Sale Undone',
            description: `${productToUndo.name} is now available for sale again.`,
        });
    } catch (error) {
        toast({
            title: 'Update Failed',
            description: 'Could not undo the sale.',
            variant: 'destructive'
        });
    }
  };

  const filteredProducts = useMemo(() => {
    return availableProducts.filter((product) =>
      product.name.toLowerCase().includes(filter.toLowerCase())
    );
  }, [availableProducts, filter]);
  
  const filteredSoldProducts = useMemo(() => {
    return soldProducts.filter((product) =>
      product.name.toLowerCase().includes(filter.toLowerCase())
    );
  }, [soldProducts, filter]);

  const ProductCard = ({ product, isSold = false }: { product: Product, isSold?: boolean }) => {
    let imageUrl = product.imageUrl;
    try {
      const url = new URL(product.imageUrl);
      if (!ALLOWED_IMAGE_DOMAINS.includes(url.hostname)) {
        imageUrl = `https://picsum.photos/seed/${product.name.toLowerCase()}/400/300`;
      }
    } catch (e) {
      imageUrl = `https://picsum.photos/seed/${product.name.toLowerCase()}/400/300`;
    }

    return (
        <Card className="flex flex-col">
        <CardHeader className="p-0">
            <div className="relative h-48 w-full">
            <Image 
                src={imageUrl} 
                alt={product.name} 
                fill 
                className="object-cover rounded-t-lg"
                data-ai-hint="product photo"
            />
            <Badge className="absolute top-2 right-2" variant={isSold ? 'destructive' : 'secondary'}>
                {isSold ? 'Sold' : `${product.quantity} left`}
            </Badge>
            </div>
        </CardHeader>
        <CardContent className="p-4 flex-grow">
            <h3 className="text-lg font-bold">{product.name}</h3>
            <p className="text-sm text-muted-foreground">Sold by: {product.seller}</p>
            <p className="text-xl font-semibold mt-2">₹{product.price.replace(/₹/g, '')}</p>
        </CardContent>
        <CardFooter className="p-4 pt-0">
            {isSold ? (
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="secondary" className="w-full">
                            <MoreHorizontal className="mr-2 h-4 w-4" />
                            Manage
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleUndoSale(product)}>
                            <Undo className="mr-2 h-4 w-4" />
                            Undo Sale
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            ) : (
                <Button className="w-full" onClick={() => handleBuyClick(product)}>
                    <ShoppingCart className="mr-2 h-4 w-4" />
                    Buy Now
                </Button>
            )}
        </CardFooter>
        </Card>
    );
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="font-headline text-3xl font-bold tracking-tight">
            Selling & Buying
          </h1>
          <p className="text-muted-foreground">
            Browse and manage all available crop listings.
          </p>
        </div>
        <div className="flex gap-2">
           <Dialog>
             <DialogTrigger asChild>
                <Button>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Add New Sale
                </Button>
             </DialogTrigger>
             <DialogContent>
                 <DialogHeader>
                    <DialogTitle>Feature Unavailable</DialogTitle>
                    <DialogDescription>
                        Adding sales on behalf of farmers is not yet implemented.
                    </DialogDescription>
                 </DialogHeader>
             </DialogContent>
           </Dialog>
           <Button variant="outline">
            <Download className="mr-2 h-4 w-4" />
            Download Report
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
        <h2 className="text-2xl font-bold tracking-tight">Available for Sale</h2>
        <Separator className="my-4"/>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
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
            filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
            ))
            ) : (
            <div className="col-span-full text-center py-24 text-muted-foreground">
                No products currently available for sale.
            </div>
            )}
        </div>
      </div>

      {soldProducts.length > 0 && (
          <div className="mt-12">
            <h2 className="text-2xl font-bold tracking-tight">Recently Sold</h2>
            <Separator className="my-4"/>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                 {loading ? (
                    Array.from({ length: 2 }).map((_, i) => (
                       <Card key={i}>
                            <CardHeader className="p-0"><Skeleton className="h-48 w-full rounded-t-lg" /></CardHeader>
                            <CardContent className="p-4"><Skeleton className="h-4 w-full" /></CardContent>
                       </Card>
                    ))
                ) : filteredSoldProducts.map((product) => (
                    <ProductCard key={product.id} product={product} isSold={true} />
                ))}
            </div>
          </div>
      )}


       <Dialog open={isConfirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Purchase</DialogTitle>
            <DialogDescription>
              Are you sure you want to buy {selectedProduct?.name} for {selectedProduct?.price}? This action will mark the item as sold for the seller.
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
    </div>
  );
}
