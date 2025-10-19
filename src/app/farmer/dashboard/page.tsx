'use client';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from "@/components/ui/card";
import { TrendingUp, TestTube2, Lightbulb, Sun, Wind, Droplets, Coins, FileText, ArrowUp, ArrowDown } from "lucide-react";
import Link from "next/link";
import { Button } from '@/components/ui/button';
import { Camera } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from "@/hooks/useAuth";
import { useState, useEffect } from "react";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableRow, TableHeader, TableHead } from "@/components/ui/table";
import { cn } from "@/lib/utils";

type Sale = {
  id: string;
  farmerName: string;
  crop: string;
  quantity: string;
  price: string;
  status: 'Available' | 'Sold';
  imageUrl: string;
};

type SoilTest = {
  id: string;
  farmerName: string;
  date: string;
  ph: number;
};

const overviewCards = [
  { title: "Market Prices", description: "Check live crop prices", icon: TrendingUp, href: "/farmer/dashboard/buying" },
  { title: "Soil Test Results", description: "View your latest soil analysis", icon: TestTube2, href: "/farmer/dashboard/crop-data" },
  { title: "AI Suggestions", description: "Get smart farming advice", icon: Lightbulb, href: "/farmer/dashboard/ai-tools" },
];

const trendingCrops = [
    { name: 'Tomatoes', price: '₹2,500/quintal', change: '+2.5%', status: 'up' },
    { name: 'Potatoes', price: '₹1,800/quintal', change: '-1.2%', status: 'down' },
    { name: 'Onions', price: '₹3,200/quintal', change: '+5.0%', status: 'up' },
];

export default function FarmerDashboardPage() {
  const { toast } = useToast();
  const { user } = useAuth();
  const [recentSales, setRecentSales] = useState<Sale[]>([]);
  const [recentTests, setRecentTests] = useState<SoilTest[]>([]);

  useEffect(() => {
    if (!user) return;
    try {
      const allSales = JSON.parse(localStorage.getItem('agri-sales') || '[]');
      const userSales = allSales.filter((sale: Sale) => sale.farmerName === user.name);
      setRecentSales(userSales.slice(-3).reverse());
      
      const allTests = JSON.parse(localStorage.getItem('agri-soil-tests') || '[]');
      const userTests = allTests.filter((test: SoilTest) => test.farmerName === user.name);
      setRecentTests(userTests.slice(-3).reverse());

    } catch (error) {
      console.error("Failed to load dashboard data from localStorage", error);
    }
  }, [user]);

  const handleCameraClick = () => {
    toast({
      title: "Feature not available",
      description: "Crop disease detection via camera is coming soon!",
    });
  };

  return (
    <div className="relative">
      <h1 className="font-headline text-3xl font-bold tracking-tight">
        Farmer Dashboard
      </h1>
      <p className="text-muted-foreground">Your farm's overview and quick actions.</p>

      <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {overviewCards.map((card) => (
          <Link href={card.href} key={card.title}>
            <Card className="hover:bg-muted/50 transition-colors h-full">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{card.title}</CardTitle>
                <card.icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <p className="text-lg font-bold">{card.description}</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
      
      <div className="mt-8 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Today&apos;s Weather Forecast</CardTitle>
            <CardDescription>Weather for your location</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="flex items-center gap-4">
                <Sun className="h-8 w-8 text-yellow-500" />
                <div>
                  <p className="font-bold text-xl">28°C</p>
                  <p className="text-muted-foreground">Sunny</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <Wind className="h-8 w-8 text-gray-500" />
                <div>
                  <p className="font-bold text-xl">12 km/h</p>
                  <p className="text-muted-foreground">Wind</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <Droplets className="h-8 w-8 text-blue-500" />
                <div>
                  <p className="font-bold text-xl">65%</p>
                  <p className="text-muted-foreground">Humidity</p>
                </div>
              </div>
          </CardContent>
        </Card>
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Trending Crops Market Price</CardTitle>
            <CardDescription>Live prices from your local market.</CardDescription>
          </CardHeader>
          <CardContent>
             <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Crop</TableHead>
                        <TableHead>Price</TableHead>
                        <TableHead className="text-right">Change</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {trendingCrops.map(crop => (
                        <TableRow key={crop.name}>
                            <TableCell className="font-medium">{crop.name}</TableCell>
                            <TableCell>{crop.price}</TableCell>
                            <TableCell className={cn("text-right font-semibold", crop.status === 'up' ? 'text-green-600' : 'text-red-600')}>
                                <div className="flex items-center justify-end gap-1">
                                    {crop.status === 'up' ? <ArrowUp className="h-4 w-4" /> : <ArrowDown className="h-4 w-4" />}
                                    {crop.change}
                                </div>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
          </CardContent>
        </Card>
        
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Recent Sale Listings</CardTitle>
             <CardDescription>Your latest crops available for purchase.</CardDescription>
          </CardHeader>
          <CardContent>
            {recentSales.length > 0 ? (
                <Table>
                  <TableBody>
                    {recentSales.map(sale => (
                      <TableRow key={sale.id}>
                        <TableCell className="font-medium">{sale.crop}</TableCell>
                        <TableCell>{sale.quantity}</TableCell>
                        <TableCell>{sale.price}</TableCell>
                        <TableCell>
                           <Badge variant={sale.status === 'Sold' ? 'secondary' : 'default'}>
                            {sale.status}
                           </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
            ) : (
                <div className="flex flex-col items-center justify-center text-center text-muted-foreground h-full py-8">
                  <Coins className="h-10 w-10 mb-2" />
                  <p>You have no active sale listings.</p>
                </div>
            )}
          </CardContent>
          <CardFooter>
            <Button variant="outline" asChild className="w-full">
              <Link href="/farmer/dashboard/selling">Manage All Listings</Link>
            </Button>
          </CardFooter>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>Recent Soil Tests</CardTitle>
            <CardDescription>Summary of your latest reports.</CardDescription>
          </CardHeader>
          <CardContent>
            {recentTests.length > 0 ? (
              <div className="space-y-4">
                {recentTests.map(test => (
                  <div key={test.id} className="flex justify-between items-center">
                    <div>
                      <p className="font-medium">Test ID: {test.id}</p>
                      <p className="text-sm text-muted-foreground">Date: {test.date}</p>
                    </div>
                    <Badge>pH: {test.ph}</Badge>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center text-center text-muted-foreground h-full py-8">
                <FileText className="h-10 w-10 mb-2" />
                <p>No soil tests submitted yet.</p>
              </div>
            )}
          </CardContent>
          <CardFooter>
            <Button variant="outline" asChild className="w-full">
              <Link href="/farmer/dashboard/crop-data">View All Tests</Link>
            </Button>
          </CardFooter>
        </Card>
        
      </div>

       <Button
        onClick={handleCameraClick}
        className="fixed bottom-6 right-6 h-16 w-16 rounded-full shadow-lg"
        size="icon"
      >
        <Camera className="h-8 w-8" />
        <span className="sr-only">Detect Disease</span>
      </Button>
    </div>
  );
}
