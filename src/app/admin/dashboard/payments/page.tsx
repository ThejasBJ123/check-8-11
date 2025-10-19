'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Download, Filter } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

// Mock data
const payments = [
  { id: 'TRX001', user: 'Anusha Kumari', amount: '₹50.00', status: 'Completed', date: '2023-10-26' },
  { id: 'TRX002', user: 'Balaji Reddy', amount: '₹120.00', status: 'Completed', date: '2023-10-25' },
  { id: 'TRX003', user: 'Sunita Sharma', amount: '₹75.00', status: 'Pending', date: '2023-10-24' },
];

export default function PaymentsPage() {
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
        <div className="text-lg font-bold">Total Revenue: ₹170.00</div>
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
            {payments.map((payment) => (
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
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
