'use client';

import React, { useState, useMemo } from 'react';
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

type Product = {
  id: string;
  name: string;
  seller: string;
  quantity: string;
  price: string;
  imageUrl: string;
};

const initialProducts: Product[] = [
  {
    id: 'PROD001',
    name: 'Organic Fertilizer',
    seller: 'Farm Supplies Inc.',
    quantity: '10 bags',
    price: '₹1200/bag',
    imageUrl: 'https://picsum.photos/seed/fertilizer/400/300',
  },
  {
    id: 'PROD002',
    name: 'Maize Seeds',
    seller: 'Seed & Co.',
    quantity: '50 packets',
    price: '₹300/packet',
    imageUrl: 'https://picsum.photos/seed/maize/400/300',
  },
  {
    id: 'PROD003',
    name: 'Tomatoes',
    seller: 'Anusha Kumari',
    quantity: '20 kg',
    price: '₹40/kg',
    imageUrl: 'https://picsum.photos/seed/tomatoes-buy/400/300',
  },
   {
    id: 'PROD004',
    name: 'Pesticide',
    seller: 'Agro Chemicals',
    quantity: '5 Liters',
    price: '₹800/Litre',
    imageUrl: 'https://picsum.photos/seed/pesticide/400/300',
  },
];

export default function BuyingPage() {
  const { toast } = useToast();
  const [filter, setFilter] = useState('');
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isConfirmOpen, setConfirmOpen] = useState(false);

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
    if (selectedProduct) {
        toast({
            title: 'Purchase Successful',
            description: `You have successfully purchased ${selectedProduct.name}.`,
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
        {filteredProducts.length > 0 ? (
          filteredProducts.map((product) => (
            <Card key={product.id} className="flex flex-col">
              <CardHeader className="p-0">
                <div className="relative h-48 w-full">
                  <Image 
                    src={product.imageUrl} 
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
                <p className="text-xl font-semibold mt-2">{product.price}</p>
              </CardContent>
              <CardFooter className="p-4 pt-0">
                <Button className="w-full" onClick={() => handleBuyClick(product)}>
                  <ShoppingCart className="mr-2 h-4 w-4" />
                  Buy Now
                </Button>
              </CardFooter>
            </Card>
          ))
        ) : (
          <div className="col-span-full text-center py-24 text-muted-foreground">
            No products found.
          </div>
        )}
      </div>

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
    </div>
  );
}
