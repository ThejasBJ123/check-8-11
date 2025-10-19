
'use client';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export default function AIToolsPage() {
  return (
    <div>
      <h1 className="font-headline text-3xl font-bold tracking-tight">
        AI Tools
      </h1>
      <p className="text-muted-foreground">Get AI-powered insights and recommendations for your farm.</p>

      <div className="mt-8 grid gap-8 md:grid-cols-1 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Crop Recommendation</CardTitle>
            <CardDescription>Get suggestions for the best crops to plant based on your location.</CardDescription>
          </CardHeader>
          <CardContent>
            <form className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="location">Location</Label>
                <Input id="location" placeholder="e.g., Belgaum, Karnataka" />
              </div>
              <Button>Get Recommendations</Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Smart Farming Suggestions</CardTitle>
            <CardDescription>Receive AI-driven advice on irrigation, fertilization, and pest control.</CardDescription>
          </CardHeader>
          <CardContent>
            <form className="space-y-4">
               <div className="space-y-2">
                <Label htmlFor="crop-type">Crop Type</Label>
                <Input id="crop-type" placeholder="e.g., Tomato" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="query">Your Question</Label>
                <Textarea id="query" placeholder="e.g., What's the best irrigation schedule for tomatoes in summer?" />
              </div>
              <Button>Get Advice</Button>
            </form>
          </CardContent>
        </Card>
        
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Soil Health Advice</CardTitle>
            <CardDescription>Get fertilizer recommendations based on your soil test results.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">Coming soon...</p>
          </CardContent>
        </Card>

      </div>
    </div>
  );
}
