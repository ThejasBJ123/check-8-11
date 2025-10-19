'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Download, MoreHorizontal } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';

// Mock data
const sales = [
  { id: 'SELL001', farmer: 'Anusha Kumari', crop: 'Tomatoes', quantity: '50kg', price: '$100', buyer: 'Local Market', status: 'Sold' },
  { id: 'SELL002', farmer: 'Balaji Reddy', crop: 'Potatoes', quantity: '100kg', price: '$150', buyer: 'SuperMart', status: 'Sold' },
  { id: 'SELL003', farmer: 'Chandra Mohan', crop: 'Onions', quantity: '75kg', price: '$90', buyer: 'Regional Distributor', status: 'Pending' },
];

export default function SellingPage() {
  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="font-headline text-3xl font-bold tracking-tight">Selling</h1>
          <p className="text-muted-foreground">Monitor ongoing and completed crop sales.</p>
        </div>
        <Button variant="outline">
          <Download className="mr-2 h-4 w-4" />
          Download Report
        </Button>
      </div>

      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Sell ID</TableHead>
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
                      <DropdownMenuItem>Update Status</DropdownMenuItem>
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
