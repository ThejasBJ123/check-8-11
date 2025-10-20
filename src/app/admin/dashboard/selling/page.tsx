'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Download, MoreHorizontal } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';

type Sale = {
  id: string;
  farmerName: string;
  crop: string;
  quantity: string;
  price: string;
  buyer?: string;
  status: 'Available' | 'Sold';
};

export default function SellingPage() {
  const [sales, setSales] = useState<Sale[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const loadSales = () => {
    setLoading(true);
    try {
      const storedSales = JSON.parse(localStorage.getItem('agri-sales') || '[]');
      const formattedSales = storedSales.map((s: any) => ({
        id: s.id,
        farmerName: s.farmerName,
        crop: s.crop,
        quantity: s.quantity,
        price: s.price,
        status: s.status,
        buyer: s.status === 'Sold' ? 'Agent/Admin' : 'N/A', // Simplified buyer logic
      }));
      setSales(formattedSales);
    } catch (error) {
      console.error("Could not load sales from local storage", error);
      toast({ title: "Error", description: "Failed to load sales data.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };
  
  useEffect(() => {
    loadSales();
  }, [toast]);

  const handleUpdateStatus = (saleId: string, newStatus: 'Available' | 'Sold') => {
    try {
        const allSales = JSON.parse(localStorage.getItem('agri-sales') || '[]');
        const updatedSales = allSales.map((sale: any) => 
            sale.id === saleId ? { ...sale, status: newStatus } : sale
        );
        localStorage.setItem('agri-sales', JSON.stringify(updatedSales));
        setSales(prevSales => prevSales.map(s => s.id === saleId ? {...s, status: newStatus, buyer: newStatus === 'Sold' ? 'Agent/Admin' : 'N/A'} : s));

        toast({
            title: 'Status Updated',
            description: `Sale ${saleId} has been marked as ${newStatus}.`,
        });
    } catch (error) {
         toast({
            title: 'Update Failed',
            description: 'Could not update the sale status.',
            variant: 'destructive'
        });
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="font-headline text-3xl font-bold tracking-tight">Selling</h1>
          <p className="text-muted-foreground">Monitor ongoing and completed crop sales across the platform.</p>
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
            {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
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
            ) : sales.length > 0 ? (
                sales.map((sale) => (
              <TableRow key={sale.id}>
                <TableCell>{sale.id}</TableCell>
                <TableCell>{sale.farmerName}</TableCell>
                <TableCell>{sale.crop}</TableCell>
                <TableCell>{sale.quantity}</TableCell>
                <TableCell>{sale.price}</TableCell>
                <TableCell>{sale.buyer || 'N/A'}</TableCell>
                <TableCell>
                   <Badge variant={sale.status === 'Sold' ? 'destructive' : 'default'}>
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
                       {sale.status === 'Available' ? (
                        <DropdownMenuItem onClick={() => handleUpdateStatus(sale.id, 'Sold')}>Mark as Sold</DropdownMenuItem>
                      ) : (
                        <DropdownMenuItem onClick={() => handleUpdateStatus(sale.id, 'Available')}>Mark as Available</DropdownMenuItem>
                      )}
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
