import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Users, TestTube2, BarChart } from "lucide-react";

const stats = [
  { title: "Managed Farmers", value: "42", icon: Users },
  { title: "Pending Soil Reports", value: "5", icon: TestTube2 },
  { title: "Recent Sales Activity", value: "+12%", icon: BarChart },
];

export default function AgentDashboardPage() {
  return (
    <div>
      <h1 className="font-headline text-3xl font-bold tracking-tight">
        Agent Dashboard
      </h1>
      <p className="text-muted-foreground">Summary of your activities.</p>

      <div className="mt-8 grid gap-4 md:grid-cols-3">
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
      
      <div className="mt-8 grid gap-8 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Farmers Support Queue</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">List of farmers requiring assistance will appear here.</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Recent Soil Test Uploads</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">Recently uploaded soil reports will be shown here.</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
