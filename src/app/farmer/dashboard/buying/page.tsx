'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Download, Filter, ShoppingCart } from 'lucide-react';
import { Input } from '@/components/ui/input';

const products = [
  { id: 'PROD001', crop: 'Organic Fertilizer', seller: 'Farm Supplies Inc.', quantity: '10 bags', price: '₹1200/bag' },
  { id: 'PROD002', crop: 'Maize Seeds', seller: 'Seed & Co.', quantity: '50 packets', price: '₹300/packet' },
  { id: 'PROD003', crop: 'Tomatoes', seller: 'Anusha Kumari', quantity: '20 kg', price: '₹40/kg' },
];

export default function BuyingPage() {
  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="font-headline text-3xl font-bold tracking-tight">Buying</h1>
          <p className="text-muted-foreground">Purchase seeds, fertilizers, or crops.</p>
        </div>
        <div className="flex gap-2">
           <Button variant="outline">
            <Download className="mr-2 h-4 w-4" />
            Download History
          </Button>
        </div>
      </div>
      
       <div className="flex justify-between items-center mb-4">
        <div className="flex gap-2">
          <Input placeholder="Filter by product..." className="w-auto" />
          <Button variant="outline"><Filter className="mr-2 h-4 w-4" /> Filter</Button>
        </div>
      </div>

      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Product Name</TableHead>
              <TableHead>Seller</TableHead>
              <TableHead>Available Quantity</TableHead>
              <TableHead>Price</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {products.map((product) => (
              <TableRow key={product.id}>
                <TableCell>{product.crop}</TableCell>
                <TableCell>{product.seller}</TableCell>
                <TableCell>{product.quantity}</TableCell>
                <TableCell>{product.price}</TableCell>
                <TableCell className="text-right">
                  <Button size="sm">
                    <ShoppingCart className="mr-2 h-4 w-4" />
                    Buy Now
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
