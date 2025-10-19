import Image from 'next/image';
import Link from 'next/link';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Header } from '@/components/common/Header';
import { Footer } from '@/components/common/Footer';
import { CheckCircle2, Bot, Cloud, TestTube2, TrendingUp, Lightbulb } from 'lucide-react';

const tools = [
  {
    icon: Bot,
    title: 'Crop Prediction',
    description: 'AI-driven predictions for optimal crop yield.',
  },
  {
    icon: Cloud,
    title: 'Weather Insights',
    description: 'Real-time weather forecasts for your location.',
  },
  {
    icon: TestTube2,
    title: 'Soil Testing',
    description: 'Register for soil analysis and get reports.',
  },
  {
    icon: TrendingUp,
    title: 'Live Crop Prices',
    description: 'Track current market prices for your crops.',
  },
  {
    icon: Lightbulb,
    title: 'Smart Suggestions',
    description: 'Get AI recommendations for farming practices.',
  },
];

const features = [
  'Real-time weather and crop data',
  'AI-based recommendations',
  'Marketplace for farmers and sellers',
  'Easy-to-use dashboard',
];

export default function Home() {
  const heroImage = PlaceHolderImages.find((img) => img.id === 'hero-background');

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <section id="hero" className="relative h-[60vh] md:h-[80vh]">
          {heroImage && (
            <Image
              src={heroImage.imageUrl}
              alt={heroImage.description}
              fill
              className="object-cover"
              quality={100}
              priority
              data-ai-hint={heroImage.imageHint}
            />
          )}
          <div className="absolute inset-0 bg-black/50" />
          <div className="relative z-10 flex h-full flex-col items-center justify-center text-center text-white p-4">
            <h1 className="font-headline text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight">
              Empowering Farmers with Artificial Intelligence.
            </h1>
            <p className="mt-4 max-w-2xl text-lg md:text-xl text-primary-foreground/90">
              Use AI tools to grow better crops, understand the weather, and sell smart.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <Button asChild size="lg" className="bg-accent text-accent-foreground hover:bg-accent/90">
                <Link href="/register">🚀 Get Started</Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="border-primary-foreground text-primary-foreground bg-transparent hover:bg-primary-foreground hover:text-background">
                <Link href="#tools">🧠 Explore Tools</Link>
              </Button>
            </div>
          </div>
        </section>

        <section id="tools" className="py-16 sm:py-24">
          <div className="container mx-auto px-4">
            <h2 className="text-center font-headline text-3xl md:text-4xl font-bold mb-12">
              Our Suite of Smart Farming Tools
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {tools.map((tool, index) => (
                <Card key={index} className="flex flex-col text-center items-center hover:shadow-lg transition-shadow duration-300">
                  <CardHeader className="items-center">
                    <div className="bg-primary/20 text-primary p-4 rounded-full">
                       <tool.icon className="h-8 w-8" />
                    </div>
                    <CardTitle className="font-headline mt-4">{tool.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground">{tool.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section id="features" className="py-16 sm:py-24 bg-secondary">
          <div className="container mx-auto px-4">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="font-headline text-3xl md:text-4xl font-bold">
                  All-in-One Agricultural Platform
                </h2>
                <p className="text-muted-foreground mt-4 text-lg">
                  We provide a comprehensive set of features to help you manage your farm efficiently and profitably.
                </p>
                <ul className="mt-8 space-y-4">
                  {features.map((feature, index) => (
                    <li key={index} className="flex items-center gap-3">
                      <CheckCircle2 className="h-6 w-6 text-primary" />
                      <span className="text-lg">{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="relative h-80 w-full">
                 <Image
                  src="https://picsum.photos/seed/features/600/400"
                  alt="Farmer using a tablet in a field"
                  fill
                  className="object-cover rounded-lg shadow-xl"
                  data-ai-hint="farmer tablet"
                 />
              </div>
            </div>
          </div>
        </section>

        <section id="about" className="py-16 sm:py-24">
          <div className="container mx-auto px-4 text-center max-w-3xl">
            <h2 className="font-headline text-3xl md:text-4xl font-bold">
              Connecting Farmers and Buyers
            </h2>
            <p className="mt-4 text-muted-foreground text-lg">
              AgriGenius AI helps farmers sell directly to buyers and make smart farming decisions using AI. We are building a community for a sustainable agricultural future.
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
