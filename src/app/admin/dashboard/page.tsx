'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Users, UserCog, ShoppingBag } from "lucide-react";
import { IndianRupee } from 'lucide-react';

export default function AdminDashboardPage() {
  const [farmerCount, setFarmerCount] = useState(0);
  const [agentCount, setAgentCount] = useState(0); // Mocked for now

  useEffect(() => {
    try {
      const farmersData = JSON.parse(localStorage.getItem('agri-farmers') || '[]');
      setFarmerCount(farmersData.length);
      // In a real app, you would fetch agents from a database.
      // We have one mock agent.
      setAgentCount(1);
    } catch (error) {
      console.error("Failed to load data from localStorage", error);
    }
  }, []);

  const stats = [
    { title: "Total Farmers", value: String(farmerCount), icon: Users },
    { title: "Total Agents", value: String(agentCount), icon: UserCog },
    { title: "Total Payments", value: "₹89,420", icon: IndianRupee }, // Static for now
    { title: "Total Sales", value: "3,120", icon: ShoppingBag }, // Static for now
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
      
      <div className="mt-8">
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">Recent activity feed will be displayed here.</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
