'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Users, TestTube2, BarChart, FileText, UserPlus, Coins } from "lucide-react";
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

type Farmer = { name: string; email: string; location: string };
type SoilTest = { farmerName: string; date: string; ph: number };
type Sale = { farmerName: string; crop: string; price: string };

export default function AgentDashboardPage() {
  const [farmerCount, setFarmerCount] = useState(0);
  const [soilTestCount, setSoilTestCount] = useState(0);
  const [salesCount, setSalesCount] = useState(0);
  const [recentFarmers, setRecentFarmers] = useState<Farmer[]>([]);
  const [recentSoilTests, setRecentSoilTests] = useState<SoilTest[]>([]);

  useEffect(() => {
    // Fetch and process data from localStorage
    try {
      const farmersData = JSON.parse(localStorage.getItem('agri-farmers') || '[]');
      const soilTestsData = JSON.parse(localStorage.getItem('agri-soil-tests') || '[]');
      const salesData = JSON.parse(localStorage.getItem('agri-sales') || '[]');
      
      setFarmerCount(farmersData.length);
      setSoilTestCount(soilTestsData.length);
      setSalesCount(salesData.length);

      // Get last 3 of each for display
      setRecentFarmers(farmersData.slice(-3).reverse());
      setRecentSoilTests(soilTestsData.slice(-3).reverse());

    } catch (error) {
      console.error("Failed to load dashboard data from localStorage", error);
    }
  }, []);

  const stats = [
    { title: "Managed Farmers", value: String(farmerCount), icon: Users, href: '/agent/dashboard/farmers-support' },
    { title: "Pending Soil Reports", value: String(soilTestCount), icon: TestTube2, href: '/agent/dashboard/soil-testing' },
    { title: "Total Sale Listings", value: String(salesCount), icon: Coins, href: '/agent/dashboard/selling-buying' },
  ];

  return (
    <div>
      <h1 className="font-headline text-3xl font-bold tracking-tight">
        Agent Dashboard
      </h1>
      <p className="text-muted-foreground">Summary of your activities.</p>

      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {stats.map((stat) => (
          <Link href={stat.href} key={stat.title}>
            <Card className="hover:bg-muted/50 transition-colors">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                <stat.icon className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
                </CardContent>
            </Card>
          </Link>
        ))}
      </div>
      
      <div className="mt-8 grid gap-8 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>New Farmers</CardTitle>
            <CardDescription>Recently registered farmers.</CardDescription>
          </CardHeader>
          <CardContent>
            {recentFarmers.length > 0 ? (
                <div className="space-y-4">
                    {recentFarmers.map((farmer, index) => (
                        <div key={index} className="flex items-center gap-4">
                             <Avatar>
                                <AvatarImage src={`https://picsum.photos/seed/${farmer.name}/40/40`} />
                                <AvatarFallback>{farmer.name.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <div>
                                <p className="font-medium">{farmer.name}</p>
                                <p className="text-sm text-muted-foreground">{farmer.location}</p>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center text-center text-muted-foreground h-full py-8">
                  <UserPlus className="h-10 w-10 mb-2" />
                  <p>No new farmers have registered yet.</p>
                </div>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Recent Soil Test Uploads</CardTitle>
            <CardDescription>Latest soil analysis reports from farmers.</CardDescription>
          </CardHeader>
          <CardContent>
            {recentSoilTests.length > 0 ? (
                 <div className="space-y-4">
                    {recentSoilTests.map((test, index) => (
                        <div key={index} className="flex items-center justify-between">
                            <div>
                                <p className="font-medium">{test.farmerName}</p>
                                <p className="text-sm text-muted-foreground">Test Date: {test.date}</p>
                            </div>
                            <Button variant="outline" size="sm" asChild>
                                <Link href="/agent/dashboard/soil-testing">View Report</Link>
                            </Button>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center text-center text-muted-foreground h-full py-8">
                  <FileText className="h-10 w-10 mb-2" />
                  <p>No new soil tests have been uploaded.</p>
                </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
