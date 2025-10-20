'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Users, UserCog, ShoppingBag, IndianRupee } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend, LineChart, Line, CartesianGrid } from 'recharts';

type Sale = {
  crop: string;
  price: string;
  status: 'Available' | 'Sold';
  id: string;
};

const COLORS = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))'];

export default function AdminDashboardPage() {
  const [farmerCount, setFarmerCount] = useState(0);
  const [agentCount, setAgentCount] = useState(0);
  const [totalPayments, setTotalPayments] = useState(0);
  const [totalSales, setTotalSales] = useState(0);
  const [salesByCrop, setSalesByCrop] = useState<{name: string, value: number}[]>([]);
  const [userRolesData, setUserRolesData] = useState<{name: string, count: number}[]>([]);
  const [revenueData, setRevenueData] = useState<{name: string, revenue: number}[]>([]);

  useEffect(() => {
    try {
      const farmersData = JSON.parse(localStorage.getItem('agri-farmers') || '[]');
      const agentsData = JSON.parse(localStorage.getItem('agri-agents') || '[]');
      const salesData: Sale[] = JSON.parse(localStorage.getItem('agri-sales') || '[]');
      
      const soldItems = salesData.filter(sale => sale.status === 'Sold');
      
      const revenue = soldItems.reduce((acc, sale) => {
          return acc + parseFloat(sale.price.replace(/₹/g, ''));
      }, 0);

      const salesCount = soldItems.length;

      const cropDistribution = soldItems.reduce((acc, sale) => {
        acc[sale.crop] = (acc[sale.crop] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      const salesByCropData = Object.entries(cropDistribution).map(([name, value]) => ({ name, value }));

      const monthlyRevenue = soldItems.reduce((acc, sale) => {
          const date = new Date(); // Mocking date for now
          const month = date.toLocaleString('default', { month: 'short' });
          acc[month] = (acc[month] || 0) + parseFloat(sale.price.replace(/₹/g, ''));
          return acc;
      }, {} as Record<string, number>);

      const revenueChartData = Object.entries(monthlyRevenue).map(([name, revenue]) => ({ name, revenue }));

      setFarmerCount(farmersData.length);
      setAgentCount(agentsData.length);
      setTotalPayments(revenue);
      setTotalSales(salesCount);
      setSalesByCrop(salesByCropData);
      setUserRolesData([
          { name: 'Farmers', count: farmersData.length },
          { name: 'Agents', count: agentsData.length }
      ]);
      setRevenueData(revenueChartData.length > 0 ? revenueChartData : [{name: 'Current', revenue: revenue}]); // Fallback for single data point
      
    } catch (error) {
      console.error("Failed to load data from localStorage", error);
    }
  }, []);

  const stats = [
    { title: "Total Farmers", value: String(farmerCount), icon: Users },
    { title: "Total Agents", value: String(agentCount), icon: UserCog },
    { title: "Total Payments", value: `₹${totalPayments.toLocaleString()}`, icon: IndianRupee },
    { title: "Total Sales", value: String(totalSales), icon: ShoppingBag },
  ];
  
  return (
    <div>
      <h1 className="font-headline text-3xl font-bold tracking-tight">
        Admin Dashboard
      </h1>
      <p className="text-muted-foreground">Overview of site statistics.</p>

      <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
              <stat.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>
      
       <div className="mt-8 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>User Roles</CardTitle>
            <CardDescription>Distribution of users by role.</CardDescription>
          </CardHeader>
          <CardContent>
             <ResponsiveContainer width="100%" height={300}>
              <BarChart data={userRolesData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" />
                <YAxis allowDecimals={false}/>
                <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--background))', border: '1px solid hsl(var(--border))' }}/>
                <Bar dataKey="count" name="Users" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

         <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Revenue Over Time</CardTitle>
             <CardDescription>Track sales revenue for the current period.</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={revenueData}>
                 <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" />
                <YAxis tickFormatter={(value) => `₹${value / 1000}k`}/>
                <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--background))', border: '1px solid hsl(var(--border))' }} formatter={(value) => `₹${value.toLocaleString()}`} />
                <Legend />
                <Line type="monotone" dataKey="revenue" stroke="hsl(var(--primary))" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="lg:col-span-3">
            <CardHeader>
                <CardTitle>Sales Distribution by Crop</CardTitle>
                <CardDescription>A look at which crops are selling the most.</CardDescription>
            </CardHeader>
            <CardContent>
                <ResponsiveContainer width="100%" height={350}>
                <PieChart>
                    <Pie
                        data={salesByCrop}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        outerRadius={120}
                        fill="#8884d8"
                        dataKey="value"
                        nameKey="name"
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    >
                    {salesByCrop.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                    </Pie>
                    <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--background))', border: '1px solid hsl(var(--border))' }}/>
                    <Legend />
                </PieChart>
                </ResponsiveContainer>
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
