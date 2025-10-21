'use client';

import React, { useState, useMemo, useEffect } from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Download, Filter, ShoppingCart, Image as ImageIcon } from 'lucide-react';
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
import { useAuth } from '@/hooks/useAuth';
import { Skeleton } from '@/components/ui/skeleton';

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


export default function BuyingPage() {
  const { toast } = useToast();
  const { user } = useAuth();
  const [filter, setFilter] = useState('');
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isConfirmOpen, setConfirmOpen] = useState(false);
  
  const loadProducts = () => {
    if (!user) return;
    setLoading(true);
    try {
      const allSales = JSON.parse(localStorage.getItem('agri-sales') || '[]');
      const otherFarmersSales = allSales.filter(
        (sale: any) => sale.farmerName !== user.name && sale.status === 'Available'
      );
      
      const formattedProducts = otherFarmersSales.map((sale: any) => ({
        id: sale.id,
        name: sale.crop,
        seller: sale.farmerName,
        quantity: sale.quantity,
        price: sale.price,
        imageUrl: sale.imageUrl,
        status: sale.status,
      }));
      setProducts(formattedProducts);
    } catch (error) {
      console.error("Could not load sales data from local storage", error);
      toast({ title: 'Error', description: 'Could not load products.', variant: 'destructive'});
    } finally {
        setLoading(false);
    }
  }

  useEffect(() => {
    loadProducts();
  }, [user, toast]);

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
    if (!selectedProduct) return;
    
    try {
        const allSales = JSON.parse(localStorage.getItem('agri-sales') || '[]');
        const updatedSales = allSales.map((sale: any) => 
            sale.id === selectedProduct.id ? { ...sale, status: 'Sold' } : sale
        );
        localStorage.setItem('agri-sales', JSON.stringify(updatedSales));
        
        // Remove bought product from the view
        setProducts(prev => prev.filter(p => p.id !== selectedProduct.id));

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

  const filteredProducts = useMemo(() => {
    return products.filter((product) =>
      product.name.toLowerCase().includes(filter.toLowerCase())
    );
  }, [products, filter]);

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

      {/* Confirmation Dialog */}
       <Dialog open={isConfirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Purchase</DialogTitle>
            <DialogDescription>
              Are you sure you want to buy {selectedProduct?.name} for ₹{selectedProduct?.price.replace(/₹/g, '')}?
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
