'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Download, MoreHorizontal, PlusCircle } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';

const sales = [
  { id: 'SALE001', farmer: 'Anusha Kumari', crop: 'Tomatoes', quantity: '50kg', price: '₹5000', buyer: 'Local Market', status: 'Sold' },
  { id: 'SALE002', farmer: 'Balaji Reddy', crop: 'Potatoes', quantity: '100kg', price: '₹8000', buyer: 'SuperMart', status: 'Sold' },
  { id: 'SALE003', farmer: 'Chandra Mohan', crop: 'Onions', quantity: '75kg', price: '₹6000', buyer: 'Distributor', status: 'Pending' },
];

export default function SellingBuyingPage() {
  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="font-headline text-3xl font-bold tracking-tight">Selling & Buying</h1>
          <p className="text-muted-foreground">Track crop sales and purchases for farmers.</p>
        </div>
        <div className="flex gap-2">
          <Button>
            <PlusCircle className="mr-2 h-4 w-4" />
            Add New Sale
          </Button>
           <Button variant="outline">
            <Download className="mr-2 h-4 w-4" />
            Download Report
          </Button>
        </div>
      </div>
      
       <div className="flex justify-between items-center mb-4">
        <div className="flex gap-2">
          <Input type="date" className="w-auto" />
          <Input placeholder="Filter by crop..." className="w-auto" />
        </div>
      </div>

      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Transaction ID</TableHead>
              <TableHead>Farmer Name</TableHead>
              <TableHead>Crop Name</TableHead>
              <TableHead>Quantity</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Buyer</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sales.map((sale) => (
              <TableRow key={sale.id}>
                <TableCell>{sale.id}</TableCell>
                <TableCell>{sale.farmer}</TableCell>
                <TableCell>{sale.crop}</TableCell>
                <TableCell>{sale.quantity}</TableCell>
                <TableCell>{sale.price}</TableCell>
                <TableCell>{sale.buyer}</TableCell>
                <TableCell>
                  <Badge variant={sale.status === 'Sold' ? 'default' : 'secondary'}>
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
                      <DropdownMenuItem>View Details</DropdownMenuItem>
                      <DropdownMenuItem>Edit</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
