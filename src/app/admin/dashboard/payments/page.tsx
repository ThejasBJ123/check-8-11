'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Download, Filter } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

type Payment = {
  id: string;
  user: string;
  amount: string;
  status: 'Completed' | 'Pending';
  date: string;
};

export default function PaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [totalRevenue, setTotalRevenue] = useState(0);

  useEffect(() => {
    try {
      const salesData = JSON.parse(localStorage.getItem('agri-sales') || '[]');
      const completedSales = salesData.filter((sale: any) => sale.status === 'Sold');

      const paymentRecords = completedSales.map((sale: any, index: number) => {
        const saleDate = new Date(); // Using current date as mock transaction date
        return {
          id: `TRX${sale.id.replace('SALE', '')}`,
          user: sale.farmerName,
          amount: `₹${parseFloat(sale.price.replace(/₹/g, ''))}`,
          status: 'Completed' as const,
          date: saleDate.toISOString().split('T')[0],
        };
      });

      const revenue = completedSales.reduce((acc: number, sale: any) => {
        const price = parseFloat(sale.price.replace(/₹/g, ''));
        return acc + (isNaN(price) ? 0 : price);
      }, 0);
      
      setPayments(paymentRecords.reverse());
      setTotalRevenue(revenue);

    } catch (error) {
      console.error("Failed to load payment data from localStorage", error);
    }
  }, []);

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="font-headline text-3xl font-bold tracking-tight">Payments</h1>
          <p className="text-muted-foreground">View all transaction records.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Download className="mr-2 h-4 w-4" />
            Download Report
          </Button>
        </div>
      </div>

       <div className="flex justify-between items-center mb-4">
        <div className="flex gap-2">
          <Input type="date" className="w-auto" />
          <Button variant="outline"><Filter className="mr-2 h-4 w-4" /> Filter</Button>
        </div>
        <div className="text-lg font-bold">Total Revenue: ₹{totalRevenue.toFixed(2)}</div>
      </div>

      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Transaction ID</TableHead>
              <TableHead>Farmer / Agent</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Date</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {payments.length > 0 ? (
                payments.map((payment) => (
                <TableRow key={payment.id}>
                    <TableCell>{payment.id}</TableCell>
                    <TableCell>{payment.user}</TableCell>
                    <TableCell>{payment.amount}</TableCell>
                    <TableCell>
                    <Badge variant={payment.status === 'Completed' ? 'default' : 'secondary'}>
                        {payment.status}
                    </Badge>
                    </TableCell>
                    <TableCell>{payment.date}</TableCell>
                </TableRow>
                ))
            ) : (
                <TableRow>
                    <TableCell colSpan={5} className="text-center h-24">No completed payments yet.</TableCell>
                </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
