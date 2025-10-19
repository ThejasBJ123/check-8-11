'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Download, MoreHorizontal, PlusCircle, Filter } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';

type Sale = {
  id: string;
  farmerName: string;
  crop: string;
  quantity: string;
  price: string;
  buyer?: string;
  status: 'Available' | 'Sold' | 'Pending';
};


export default function SellingBuyingPage() {
  const [sales, setSales] = useState<Sale[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterDate, setFilterDate] = useState('');
  const [filterCrop, setFilterCrop] = useState('');

  useEffect(() => {
    try {
      const storedSales = JSON.parse(localStorage.getItem('agri-sales') || '[]');
      setSales(storedSales);
    } catch (error) {
      console.error("Could not load sales from local storage", error);
    } finally {
      setLoading(false);
    }
  }, []);

  const filteredSales = useMemo(() => {
    return sales.filter(sale => {
        const cropMatch = sale.crop.toLowerCase().includes(filterCrop.toLowerCase());
        // Date filtering logic would go here if sale objects had dates
        return cropMatch;
    });
  }, [sales, filterCrop]);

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
          <Input 
            type="date" 
            className="w-auto" 
            value={filterDate}
            onChange={(e) => setFilterDate(e.target.value)}
          />
          <div className="relative">
            <Filter className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Filter by crop..." 
              className="w-auto pl-8" 
              value={filterCrop}
              onChange={(e) => setFilterCrop(e.target.value)}
            />
          </div>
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
            {loading ? (
                Array.from({ length: 3 }).map((_, i) => (
                    <TableRow key={i}>
                        <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                        <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                        <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                        <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                        <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                        <TableCell><Skeleton className="h-5 w-28" /></TableCell>
                        <TableCell><Skeleton className="h-6 w-20 rounded-full" /></TableCell>
                        <TableCell className="text-right"><Skeleton className="h-8 w-8 ml-auto" /></TableCell>
                    </TableRow>
                ))
            ) : filteredSales.length > 0 ? (
                filteredSales.map((sale) => (
                <TableRow key={sale.id}>
                    <TableCell>{sale.id}</TableCell>
                    <TableCell>{sale.farmerName}</TableCell>
                    <TableCell>{sale.crop}</TableCell>
                    <TableCell>{sale.quantity}</TableCell>
                    <TableCell>{sale.price}</TableCell>
                    <TableCell>{sale.buyer || 'N/A'}</TableCell>
                    <TableCell>
                    <Badge variant={sale.status === 'Sold' ? 'default' : (sale.status === 'Available' ? 'secondary' : 'outline')}>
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
                ))
            ) : (
                <TableRow>
                    <TableCell colSpan={8} className="h-24 text-center">No sales data found.</TableCell>
                </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
