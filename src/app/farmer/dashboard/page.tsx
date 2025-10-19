import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Bot, Cloud, TrendingUp, Sun, Wind, Droplets } from "lucide-react";
import Link from "next/link";

const overviewCards = [
  { title: "AI Tools", description: "Get crop & farming suggestions", icon: Bot, href: "/farmer/dashboard/ai-tools" },
  { title: "Market Prices", description: "Check live crop prices", icon: TrendingUp, href: "#" },
  { title: "My Crops", description: "Manage your crop data", icon: Cloud, href: "#" },
];

export default function FarmerDashboardPage() {
  return (
    <div>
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
      
      <div className="mt-8">
        <Card>
          <CardHeader>
            <CardTitle>Today&apos;s Weather Forecast</CardTitle>
            <CardDescription>Weather for your location</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-2 md:grid-cols-4 gap-4">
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
      </div>
    </div>
  );
}
