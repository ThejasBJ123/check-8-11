'use client';

import { useState } from 'react';
import { DashboardLayout, type NavItem } from '@/components/layout/DashboardLayout';
import { Home, ShoppingCart, ShoppingBag, BarChart3, Lightbulb, User, Camera, Bot, CloudSun } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Chatbot } from '@/components/common/Chatbot';
import Link from 'next/link';

const navItems: NavItem[] = [
  { href: '/farmer/dashboard', label: 'Home', icon: Home },
  { href: '/farmer/dashboard/selling', label: 'Selling', icon: ShoppingCart },
  { href: '/farmer/dashboard/buying', label: 'Buying', icon: ShoppingBag },
  { href: '/farmer/dashboard/crop-data', label: 'Crop Data', icon: BarChart3 },
  { href: '/farmer/dashboard/weather', label: 'Weather', icon: CloudSun },
  { href: '/farmer/dashboard/ai-tools', label: 'AI Tools', icon: Lightbulb },
  { href: '/farmer/dashboard/detect-disease', label: 'Detect Disease', icon: Camera },
  { href: '/farmer/dashboard/profile', label: 'Profile', icon: User },
];

export default function FarmerDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { toast } = useToast();
  const [isChatOpen, setChatOpen] = useState(false);

  const handleChatClick = () => {
    setChatOpen((prev) => !prev);
  };
  
  return (
    <DashboardLayout navItems={navItems} userRole="Farmer">
      {children}
       <div className="fixed bottom-6 right-6 flex flex-col gap-4 z-50">
        <Chatbot isOpen={isChatOpen} onOpenChange={setChatOpen} />
        <Button
          onClick={handleChatClick}
          className="h-16 w-16 rounded-full shadow-lg"
          size="icon"
          variant="outline"
        >
          <Bot className="h-8 w-8" />
          <span className="sr-only">AI Chat Support</span>
        </Button>
        <Button
          asChild
          className="h-16 w-16 rounded-full shadow-lg"
          size="icon"
        >
          <Link href="/farmer/dashboard/detect-disease">
            <Camera className="h-8 w-8" />
            <span className="sr-only">Detect Disease</span>
          </Link>
        </Button>
      </div>
    </DashboardLayout>
  );
}
