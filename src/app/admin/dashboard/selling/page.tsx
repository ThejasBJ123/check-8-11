'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Download, PlusCircle, Filter, MoreHorizontal, ShoppingCart, Undo } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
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
  buyer?: string;
};

const ALLOWED_IMAGE_DOMAINS = ['picsum.photos', 'images.unsplash.com', 'placehold.co', 'images.contentstack.io'];


export default function SellingPage() {
  const { toast } = useToast();
  const [filter, setFilter] = useState('');
  const [availableProducts, setAvailableProducts] = useState<Product[]>([]);
  const [soldProducts, setSoldProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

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
        buyer: sale.status === 'Sold' ? 'Agent/Farmer' : 'N/A', // Simplified buyer logic
      }));

      setAvailableProducts(formattedProducts.filter((p: Product) => p.status === 'Available'));
      setSoldProducts(formattedProducts.filter((p: Product) => p.status === 'Sold').reverse());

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

  const handleUpdateStatus = (productId: string, newStatus: 'Available' | 'Sold') => {
    try {
        const allSales = JSON.parse(localStorage.getItem('agri-sales') || '[]');
        const updatedSales = allSales.map((sale: any) => 
            sale.id === productId ? { ...sale, status: newStatus } : sale
        );
        localStorage.setItem('agri-sales', JSON.stringify(updatedSales));

        // Reload products from storage to ensure consistency
        loadProducts();

        toast({
            title: 'Status Updated',
            description: `Product status has been updated to ${newStatus}.`,
        });
    } catch (error) {
         toast({
            title: 'Update Failed',
            description: 'Could not update the product status.',
            variant: 'destructive'
        });
    }
  };

  const filteredAvailableProducts = useMemo(() => {
    return availableProducts.filter((product) =>
      product.name.toLowerCase().includes(filter.toLowerCase()) ||
      product.seller.toLowerCase().includes(filter.toLowerCase())
    );
  }, [availableProducts, filter]);
  
  const filteredSoldProducts = useMemo(() => {
    return soldProducts.filter((product) =>
      product.name.toLowerCase().includes(filter.toLowerCase()) ||
      product.seller.toLowerCase().includes(filter.toLowerCase())
    );
  }, [soldProducts, filter]);

  const ProductCard = ({ product }: { product: Product }) => {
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
        </div>
      </CardHeader>
      <CardContent className="p-4 flex-grow space-y-2">
        <div className='flex justify-between items-start'>
            <h3 className="text-lg font-bold">{product.name}</h3>
             <Badge variant={product.status === 'Sold' ? 'destructive' : 'default'}>
                {product.status}
            </Badge>
        </div>
        <p className="text-sm text-muted-foreground">Sold by: {product.seller}</p>
        <p className="text-sm text-muted-foreground">Quantity: {product.quantity}</p>
        <p className="text-xl font-semibold mt-2">{product.price}</p>
         {product.status === 'Sold' && <p className="text-sm text-muted-foreground">Buyer: {product.buyer}</p>}
      </CardContent>
      <CardFooter className="p-4 pt-0">
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="outline" className="w-full">
                    <MoreHorizontal className="mr-2 h-4 w-4" />
                    Manage
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                {product.status === 'Available' ? (
                <DropdownMenuItem onClick={() => handleUpdateStatus(product.id, 'Sold')}>Mark as Sold</DropdownMenuItem>
                ) : (
                <DropdownMenuItem onClick={() => handleUpdateStatus(product.id, 'Available')}>
                  <Undo className="mr-2 h-4 w-4" />
                  Mark as Available
                </DropdownMenuItem>
                )}
            </DropdownMenuContent>
        </DropdownMenu>
      </CardFooter>
    </Card>
    )
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="font-headline text-3xl font-bold tracking-tight">
            Selling
          </h1>
          <p className="text-muted-foreground">
            Monitor ongoing and completed crop sales across the platform.
          </p>
        </div>
        <div className="flex gap-2">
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
            placeholder="Filter by crop or farmer..."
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
                    <Card key={i}><CardContent className="p-4"><Skeleton className="h-64 w-full" /></CardContent></Card>
                ))
            ) : filteredAvailableProducts.length > 0 ? (
            filteredAvailableProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
            ))
            ) : (
            <div className="col-span-full text-center py-24 text-muted-foreground">
                No products currently available for sale.
            </div>
            )}
        </div>
      </div>

      <div className="mt-12">
        <h2 className="text-2xl font-bold tracking-tight">Sold Items</h2>
        <Separator className="my-4"/>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {loading ? (
                Array.from({ length: 2 }).map((_, i) => (
                    <Card key={i}><CardContent className="p-4"><Skeleton className="h-64 w-full" /></CardContent></Card>
                ))
            ) : filteredSoldProducts.length > 0 ? (
            filteredSoldProducts.map((product) => (
                <ProductCard key={product.id} product={product}/>
            ))
            ) : (
                 <div className="col-span-full text-center py-24 text-muted-foreground">
                    No products have been sold yet.
                </div>
            )}
        </div>
      </div>
    </div>
  );
}
