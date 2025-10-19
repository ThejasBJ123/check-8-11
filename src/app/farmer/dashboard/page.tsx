'use client';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from "@/components/ui/card";
import { TrendingUp, TestTube2, Lightbulb, Sun, Wind, Droplets, Coins, FileText, ArrowUp, ArrowDown, Cloudy, CloudRain, CloudSun, LineChart as LineChartIcon, CloudLightning, SunDim, Snowflake, LocateFixed } from "lucide-react";
import Link from "next/link";
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from "@/hooks/useAuth";
import { useState, useEffect, useCallback } from "react";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableRow, TableHeader, TableHead } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import Image from 'next/image';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { weatherForecast } from "@/ai/flows/weather-forecast-flow";
import type { WeatherForecastOutput, WeatherCondition } from "@/ai/schemas";
import { Skeleton } from "@/components/ui/skeleton";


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

const marketData = {
    trending: [
        { name: 'Tomatoes', price: '₹2,500/quintal', change: '+2.5%', status: 'up' },
        { name: 'Potatoes', price: '₹1,800/quintal', change: '-1.2%', status: 'down' },
        { name: 'Onions', price: '₹3,200/quintal', change: '+5.0%', status: 'up' },
    ],
    vegetables: [
        { name: 'Carrot', price: '₹2,200/quintal', change: '+1.5%', status: 'up' },
        { name: 'Brinjal', price: '₹1,500/quintal', change: '-0.5%', status: 'down' },
        { name: 'Cabbage', price: '₹1,000/quintal', change: '+3.0%', status: 'up' },
    ],
    fruits: [
        { name: 'Mango', price: '₹8,000/quintal', change: '+10.2%', status: 'up' },
        { name: 'Banana', price: '₹1,200/quintal', change: '+0.8%', status: 'up' },
        { name: 'Grapes', price: '₹4,500/quintal', change: '-2.1%', status: 'down' },
    ],
    grains: [
        { name: 'Wheat', price: '₹2,100/quintal', change: '+0.4%', status: 'up' },
        { name: 'Rice', price: '₹3,500/quintal', change: '-0.9%', status: 'down' },
        { name: 'Maize', price: '₹1,900/quintal', change: '+1.1%', status: 'up' },
    ]
};

const weatherIconMap: Record<WeatherCondition, React.ElementType> = {
    Sunny: Sun,
    Cloudy: Cloudy,
    PartlyCloudy: CloudSun,
    Rainy: CloudRain,
    Stormy: CloudLightning,
    Windy: Wind,
    Snowy: Snowflake,
};

export default function FarmerDashboardPage() {
  const { toast } = useToast();
  const { user } = useAuth();
  const [recentSales, setRecentSales] = useState<Sale[]>([]);
  const [recentTests, setRecentTests] = useState<SoilTest[]>([]);
  const [weatherData, setWeatherData] = useState<WeatherForecastOutput | null>(null);
  const [weatherLoading, setWeatherLoading] = useState(true);
  const [locationUsed, setLocationUsed] = useState<string | null>(null);

  const fetchWeather = useCallback(async (location: string, type: 'precise' | 'profile') => {
    setWeatherLoading(true);
    setWeatherData(null);
    try {
      const data = await weatherForecast({ location });
      setWeatherData(data);
      setLocationUsed(type === 'precise' ? "your precise location" : location);
    } catch (error) {
      console.error("Failed to fetch weather data", error);
      toast({ title: "Weather Error", description: "Could not fetch weather data.", variant: "destructive" });
    } finally {
      setWeatherLoading(false);
    }
  }, [toast]);

  const getPreciseLocation = useCallback(() => {
    if (!navigator.geolocation) {
      toast({ title: "Location Error", description: "Geolocation is not supported by your browser."});
      if (user?.location) {
        fetchWeather(user.location, 'profile');
      }
      return;
    }
    
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        fetchWeather(`${latitude},${longitude}`, 'precise');
      },
      (error) => {
        console.error("Geolocation error:", error);
        toast({ title: "Location Error", description: "Could not get your precise location. Falling back to profile location.", variant: "destructive"});
        // Fallback to user's profile location if it exists
        if (user?.location) {
          fetchWeather(user.location, 'profile');
        } else {
            setWeatherLoading(false);
        }
      }
    );
  }, [fetchWeather, user?.location, toast]);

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
    
    // Initial weather fetch logic
    getPreciseLocation();

  }, [user, getPreciseLocation]);
  
  const CurrentWeatherIcon = weatherData ? weatherIconMap[weatherData.current.condition] : Cloudy;
  const weeklyForecast = weatherData?.weekly.map(day => ({
      ...day,
      icon: weatherIconMap[day.condition],
  })) || [];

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
      
      <div className="mt-8 grid gap-8">
         <Card className="lg:col-span-3">
           <CardHeader>
             <div className="flex justify-between items-start">
                <div>
                    <CardTitle>Weather Forecast</CardTitle>
                    <CardDescription>Results for {locationUsed || (user?.location || "your location")}</CardDescription>
                </div>
                <Button variant="outline" size="sm" onClick={getPreciseLocation}>
                    <LocateFixed className="mr-2 h-4 w-4"/>
                    Use precise location
                </Button>
            </div>
          </CardHeader>
          <CardContent>
            {weatherLoading ? (
                 <div className="flex flex-col gap-8">
                    <div className="flex items-center gap-4">
                        <Skeleton className="h-16 w-16 rounded-full" />
                        <div className="space-y-2">
                            <Skeleton className="h-12 w-24" />
                            <Skeleton className="h-6 w-20" />
                        </div>
                    </div>
                    <Skeleton className="h-[200px] w-full" />
                    <div className="grid grid-cols-7 gap-2">
                        {Array.from({length: 7}).map((_, i) => <Skeleton key={i} className="h-24 w-full" />)}
                    </div>
                 </div>
            ) : weatherData ? (
                <>
                    <div className="flex flex-col sm:flex-row gap-8">
                        <div className="flex items-center gap-4">
                            <CurrentWeatherIcon className="h-16 w-16 text-muted-foreground" />
                            <div>
                            <p className="text-6xl font-bold">{weatherData.current.temperature}°C</p>
                            <p className="text-muted-foreground">{weatherData.current.condition}</p>
                            </div>
                        </div>
                        <div className="text-sm space-y-1 text-muted-foreground">
                            <p>Precipitation: {weatherData.current.precipitation}%</p>
                            <p>Humidity: {weatherData.current.humidity}%</p>
                            <p>Wind: {weatherData.current.windSpeed} km/h</p>
                        </div>
                    </div>

                    <Tabs defaultValue="temperature" className="mt-6">
                        <TabsList>
                            <TabsTrigger value="temperature">Temperature</TabsTrigger>
                            <TabsTrigger value="precipitation">Precipitation</TabsTrigger>
                            <TabsTrigger value="wind">Wind</TabsTrigger>
                        </TabsList>
                        <TabsContent value="temperature">
                            <div className="h-[200px] w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={weatherData.hourly} margin={{ top: 20, right: 30, left: -10, bottom: 0 }}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                        <XAxis dataKey="time" axisLine={false} tickLine={false} dy={10}/>
                                        <YAxis domain={['dataMin - 2', 'dataMax + 2']} hide/>
                                        <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--background))', border: '1px solid hsl(var(--border))' }}/>
                                        <Line type="monotone" dataKey="temperature" stroke="hsl(var(--primary))" strokeWidth={2} dot={false} name="Temp" />
                                    </LineChart>
                                </ResponsiveContainer>
                            </div>
                        </TabsContent>
                        <TabsContent value="precipitation">
                            <div className="h-[200px] flex items-center justify-center text-muted-foreground">
                                Precipitation data is not available.
                            </div>
                        </TabsContent>
                        <TabsContent value="wind">
                            <div className="h-[200px] flex items-center justify-center text-muted-foreground">
                                Wind data is not available.
                            </div>
                        </TabsContent>
                    </Tabs>

                    <div className="mt-6 grid grid-cols-4 md:grid-cols-7 gap-2 text-center">
                        {weeklyForecast.map((day) => (
                            <div key={day.day} className="flex flex-col items-center p-2 rounded-md hover:bg-muted">
                                <p className="font-semibold">{day.day}</p>
                                <day.icon className="h-8 w-8 my-2 text-muted-foreground" />
                                <p className="text-sm">{day.high}° {day.low}°</p>
                            </div>
                        ))}
                    </div>
                 </>
            ) : (
                <div className="h-full flex items-center justify-center text-muted-foreground">
                    Could not load weather data. Please ensure your location is set in your profile or allow location access.
                </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="mt-8 grid gap-8 md:grid-cols-3">
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Crops Market Price</CardTitle>
            <CardDescription>Live prices from your local market.</CardDescription>
          </CardHeader>
          <CardContent>
             <Tabs defaultValue="trending">
                <TabsList className="grid w-full grid-cols-4">
                    <TabsTrigger value="trending">Trending</TabsTrigger>
                    <TabsTrigger value="vegetables">Vegetables</TabsTrigger>
                    <TabsTrigger value="fruits">Fruits</TabsTrigger>
                    <TabsTrigger value="grains">Grains</TabsTrigger>
                </TabsList>
                {(Object.keys(marketData) as (keyof typeof marketData)[]).map((category) => (
                    <TabsContent key={category} value={category}>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Crop</TableHead>
                                    <TableHead>Price</TableHead>
                                    <TableHead className="text-right">Change</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {marketData[category].map(crop => (
                                    <TableRow key={crop.name}>
                                        <TableCell className="font-medium">{crop.name}</TableCell>
                                        <TableCell>{crop.price}</TableCell>
                                        <TableCell className={cn("text-right font-semibold", crop.status === 'up' ? 'text-green-600' : 'text-red-600')}>
                                            <div className="flex items-center justify-end gap-1">
                                                <LineChartIcon className="h-4 w-4" />
                                                {crop.change}
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TabsContent>
                ))}
            </Tabs>
          </CardContent>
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
        
        <Card className="md:col-span-3">
          <CardHeader>
            <CardTitle>Recent Sale Listings</CardTitle>
            <CardDescription>Your latest crops available for purchase.</CardDescription>
          </CardHeader>
          <CardContent>
            {recentSales.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {recentSales.map(sale => (
                  <Card key={sale.id} className="flex flex-col">
                    <CardHeader className="p-0">
                      <div className="relative h-40 w-full">
                        <Image
                          src={sale.imageUrl}
                          alt={sale.crop}
                          fill
                          className="object-cover rounded-t-lg"
                          data-ai-hint="crop photo"
                        />
                      </div>
                    </CardHeader>
                    <CardContent className="p-4 flex-grow">
                      <h3 className="text-lg font-bold">{sale.crop}</h3>
                      <p className="text-sm text-muted-foreground">{sale.quantity}</p>
                      <p className="text-lg font-semibold mt-1">{sale.price}</p>
                    </CardContent>
                    <CardFooter className="p-4 pt-0">
                      <Badge variant={sale.status === 'Sold' ? 'secondary' : 'default'}>
                        {sale.status}
                      </Badge>
                    </CardFooter>
                  </Card>
                ))}
              </div>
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
      </div>
    </div>
  );
}
