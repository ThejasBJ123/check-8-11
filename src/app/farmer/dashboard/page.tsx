
'use client';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Cloud, TrendingUp, Sun, Wind, Droplets, TestTube2, Lightbulb } from "lucide-react";
import Link from "next/link";
import { Button } from '@/components/ui/button';
import { Camera } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const overviewCards = [
  { title: "Market Prices", description: "Check live crop prices", icon: TrendingUp, href: "/farmer/dashboard/buying" },
  { title: "Soil Test Results", description: "View your latest soil analysis", icon: TestTube2, href: "/farmer/dashboard/crop-data" },
  { title: "AI Suggestions", description: "Get smart farming advice", icon: Lightbulb, href: "/farmer/dashboard/ai-tools" },
];

export default function FarmerDashboardPage() {
  const { toast } = useToast();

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
      
      <div className="mt-8 grid gap-8 md:grid-cols-2">
        <Card>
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
        <Card>
            <CardHeader>
                <CardTitle>Current Crop Status</CardTitle>
                <CardDescription>Your primary crop progress</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="flex justify-between items-center">
                    <div>
                        <p className="font-bold text-lg">Tomatoes</p>
                        <p className="text-muted-foreground">Vegetative Stage</p>
                    </div>
                    <Button asChild>
                        <Link href="/farmer/dashboard/crop-data">View Details</Link>
                    </Button>
                </div>
            </CardContent>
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
