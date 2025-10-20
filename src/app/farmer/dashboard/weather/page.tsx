'use client';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Sun, Wind, Droplets, LocateFixed, Cloudy, CloudRain, CloudSun, CloudLightning, Snowflake, BrainCircuit, Sunrise, Sunset, Eye } from "lucide-react";
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from "@/hooks/useAuth";
import { useState, useEffect, useCallback, useMemo } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { weatherForecast } from "@/ai/flows/weather-forecast-flow";
import type { WeatherForecastOutput, WeatherCondition } from "@/ai/schemas";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

const weatherIconMap: Record<WeatherCondition, React.ElementType> = {
    Sunny: Sun,
    Cloudy: Cloudy,
    PartlyCloudy: CloudSun,
    Rainy: CloudRain,
    Stormy: CloudLightning,
    Windy: Wind,
    Snowy: Snowflake,
};

const getFarmingAdvice = (weather: WeatherForecastOutput | null): {title: string, advice: string} => {
    if (!weather) return {title: "Awaiting data...", advice: "Please wait for the weather forecast to load."};

    if (weather.current.temperature > 35) {
        return {
            title: "Extreme Heat Warning",
            advice: "Ensure crops are well-irrigated. Consider applying sun protection if you have sensitive plants. Avoid heavy work during peak sun hours."
        };
    }
    if (weather.weekly.some(d => d.condition === 'Stormy')) {
        return {
            title: "Storm Alert",
            advice: "A storm is forecasted this week. Secure any loose equipment and ensure proper drainage to prevent waterlogging."
        };
    }
    if (weather.current.precipitation > 60) {
        return {
            title: "Heavy Rain Expected",
            advice: "High chance of heavy rain. Delay irrigation and be prepared for potential flooding or soil erosion."
        };
    }
     if (weather.current.humidity > 80) {
        return {
            title: "High Humidity",
            advice: "High humidity increases the risk of fungal diseases. Ensure good air circulation around your plants and monitor for signs of infection."
        };
    }

    return {
        title: "Favorable Conditions",
        advice: "The weather looks stable. It's a good time for regular farm activities. Continue monitoring your crops as usual."
    };
};


export default function WeatherPage() {
    const { toast } = useToast();
    const { user } = useAuth();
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
            toast({ title: "Location Error", description: "Geolocation is not supported by your browser." });
            if (user?.location) fetchWeather(user.location, 'profile');
            return;
        }

        navigator.geolocation.getCurrentPosition(
            (position) => {
                const { latitude, longitude } = position.coords;
                fetchWeather(`${latitude},${longitude}`, 'precise');
            },
            (error) => {
                console.error("Geolocation error:", error);
                toast({ title: "Location Error", description: "Could not get your precise location. Falling back to profile location.", variant: "destructive" });
                if (user?.location) {
                    fetchWeather(user.location, 'profile');
                } else {
                    setWeatherLoading(false);
                }
            }
        );
    }, [fetchWeather, user?.location, toast]);

    useEffect(() => {
        if (user) {
            getPreciseLocation();
        }
    }, [user, getPreciseLocation]);

    const farmingAdvice = useMemo(() => getFarmingAdvice(weatherData), [weatherData]);

    const WeatherSkeleton = () => (
        <div className="grid gap-8">
            <Card>
                <CardHeader className="flex flex-row justify-between items-start">
                    <div>
                        <Skeleton className="h-8 w-48 mb-2" />
                        <Skeleton className="h-4 w-64" />
                    </div>
                    <Skeleton className="h-10 w-40" />
                </CardHeader>
                <CardContent>
                    <div className="flex flex-col sm:flex-row gap-8">
                        <div className="flex items-center gap-4">
                            <Skeleton className="h-16 w-16 rounded-full" />
                            <div>
                                <Skeleton className="h-16 w-32" />
                                <Skeleton className="h-6 w-24 mt-2" />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Skeleton className="h-4 w-28" />
                            <Skeleton className="h-4 w-24" />
                            <Skeleton className="h-4 w-20" />
                        </div>
                    </div>
                </CardContent>
            </Card>
            <Card>
                <CardHeader><Skeleton className="h-8 w-40" /></CardHeader>
                <CardContent>
                    <Skeleton className="h-[200px] w-full" />
                </CardContent>
            </Card>
             <Card>
                <CardHeader><Skeleton className="h-8 w-40" /></CardHeader>
                <CardContent className="grid grid-cols-4 md:grid-cols-7 gap-2">
                    {Array.from({ length: 7 }).map((_, i) => (
                        <div key={i} className="flex flex-col items-center gap-2">
                            <Skeleton className="h-6 w-10" />
                            <Skeleton className="h-8 w-8 rounded-full" />
                            <Skeleton className="h-4 w-12" />
                        </div>
                    ))}
                </CardContent>
            </Card>
        </div>
    );
    
    const CurrentWeatherIcon = weatherData ? weatherIconMap[weatherData.current.condition] : Cloudy;
    const weeklyForecast = weatherData?.weekly.map(day => ({
        ...day,
        icon: weatherIconMap[day.condition],
    })) || [];

    return (
        <div>
            <h1 className="font-headline text-3xl font-bold tracking-tight">Weather Center</h1>
            <p className="text-muted-foreground">Detailed weather analysis and farming advice.</p>
            
            <div className="mt-8 grid gap-8">
                {weatherLoading ? <WeatherSkeleton /> : weatherData ? (
                    <>
                         <Card>
                            <CardHeader className="flex flex-row justify-between items-start">
                                <div>
                                    <CardTitle>Current Weather</CardTitle>
                                    <CardDescription>Results for {locationUsed || user?.location}</CardDescription>
                                </div>
                                <Button variant="outline" size="sm" onClick={getPreciseLocation}>
                                    <LocateFixed className="mr-2 h-4 w-4" />
                                    Refresh Location
                                </Button>
                            </CardHeader>
                            <CardContent>
                               <div className="flex flex-col sm:flex-row items-start gap-4 sm:gap-12">
                                    <div className="flex items-center gap-4">
                                        <CurrentWeatherIcon className="h-20 w-20 text-primary" />
                                        <div>
                                            <p className="text-7xl font-bold">{Math.round(weatherData.current.temperature)}°C</p>
                                            <p className="text-muted-foreground text-lg">{weatherData.current.condition}</p>
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm sm:text-base text-muted-foreground pt-2">
                                        <p><strong>Feels like:</strong> {Math.round(weatherData.current.temperature)}°C</p>
                                        <p className="flex items-center gap-1"><Droplets className="h-4 w-4 text-blue-400" /> Humidity: {weatherData.current.humidity}%</p>
                                        <p><strong>UV Index:</strong> 5/10</p>
                                        <p className="flex items-center gap-1"><Wind className="h-4 w-4 text-gray-400" /> Wind: {weatherData.current.windSpeed} km/h</p>
                                        <p className="flex items-center gap-1"><CloudRain className="h-4 w-4 text-cyan-400" /> Precipitation: {weatherData.current.precipitation}%</p>
                                        <p className="flex items-center gap-1"><Eye className="h-4 w-4 text-gray-400" /> Visibility: 10km</p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                        
                        <Alert className="bg-accent/50">
                            <BrainCircuit className="h-5 w-5 text-primary" />
                            <AlertTitle className="font-bold">{farmingAdvice.title}</AlertTitle>
                            <AlertDescription>
                                {farmingAdvice.advice}
                            </AlertDescription>
                        </Alert>

                        <Card>
                            <CardHeader>
                                <CardTitle>Hourly Temperature Forecast (Next 24h)</CardTitle>
                            </CardHeader>
                            <CardContent>
                                 <div className="h-[200px] w-full">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <LineChart data={weatherData.hourly} margin={{ top: 5, right: 20, left: -20, bottom: 0 }}>
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                            <XAxis dataKey="time" axisLine={false} tickLine={false} dy={10} />
                                            <YAxis domain={['dataMin - 2', 'dataMax + 2']} hide />
                                            <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--background))', border: '1px solid hsl(var(--border))' }} formatter={(value) => `${value}°C`} />
                                            <Line type="monotone" dataKey="temperature" stroke="hsl(var(--primary))" strokeWidth={3} dot={{ r: 4, fill: 'hsl(var(--primary))' }} name="Temp" />
                                        </LineChart>
                                    </ResponsiveContainer>
                                </div>
                            </CardContent>
                        </Card>
                        
                        <Card>
                            <CardHeader>
                                <CardTitle>7-Day Forecast</CardTitle>
                            </CardHeader>
                             <CardContent className="grid grid-cols-4 md:grid-cols-7 gap-2 text-center">
                                {weeklyForecast.map((day) => (
                                    <div key={day.day} className="flex flex-col items-center p-3 rounded-lg hover:bg-muted/50 transition-colors">
                                        <p className="text-lg font-bold">{day.day}</p>
                                        <day.icon className="h-10 w-10 my-3 text-primary" />
                                        <p className="text-base font-semibold">{day.high}°</p>
                                        <p className="text-sm text-muted-foreground">{day.low}°</p>
                                    </div>
                                ))}
                            </CardContent>
                        </Card>
                    </>
                ) : (
                    <Card>
                        <CardContent className="h-96 flex items-center justify-center text-muted-foreground">
                            Could not load weather data. Please ensure your location is set in your profile or allow location access in your browser.
                        </CardContent>
                    </Card>
                )}
            </div>
        </div>
    );
}
