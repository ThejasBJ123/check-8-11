'use client';

import { useState } from 'react';
import { DashboardLayout, type NavItem } from '@/components/layout/DashboardLayout';
import { Home, ShoppingCart, ShoppingBag, BarChart3, Lightbulb, User, Camera, Bot, CloudSun } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Chatbot } from '@/components/common/Chatbot';
import Link from 'next/link';
import { LanguageProvider } from '@/contexts/LanguageContext';
import { useLanguage } from '@/hooks/useLanguage';

const navItems: NavItem[] = [
  { href: '/farmer/dashboard', label: 'nav.home', icon: Home },
  { href: '/farmer/dashboard/selling', label: 'nav.selling', icon: ShoppingCart },
  { href: '/farmer/dashboard/buying', label: 'nav.buying', icon: ShoppingBag },
  { href: '/farmer/dashboard/crop-data', label: 'nav.cropData', icon: BarChart3 },
  { href: '/farmer/dashboard/weather', label: 'nav.weather', icon: CloudSun },
  { href: '/farmer/dashboard/ai-tools', label: 'nav.aiTools', icon: Lightbulb },
  { href: '/farmer/dashboard/detect-disease', label: 'nav.detectDisease', icon: Camera },
  { href: '/farmer/dashboard/profile', label: 'nav.profile', icon: User },
];

function FarmerDashboardLayoutContent({ children }: { children: React.ReactNode }) {
  const { t } = useLanguage();
  const [isChatOpen, setChatOpen] = useState(false);

  const translatedNavItems = navItems.map(item => ({...item, label: t(item.label)}));

  const handleChatClick = () => {
    setChatOpen((prev) => !prev);
  };
  
  return (
    <DashboardLayout navItems={translatedNavItems} userRole="Farmer">
      {children}
       <div className="fixed bottom-6 right-6 flex flex-col gap-4 z-50">
        <Chatbot isOpen={isChatOpen} onOpenChange={setChatOpen} />
        <Button
          onClick={handleChatClick}
          className="h-16 w-16 rounded-full shadow-lg"
          size="icon"
          aria-label={t('nav.aiChatSupport')}
        >
          <Bot className="h-8 w-8" />
          <span className="sr-only">{t('nav.aiChatSupport')}</span>
        </Button>
        <Button
          asChild
          className="h-16 w-16 rounded-full shadow-lg"
          size="icon"
          aria-label={t('nav.detectDisease')}
        >
          <Link href="/farmer/dashboard/detect-disease">
            <Camera className="h-8 w-8" />
            <span className="sr-only">{t('nav.detectDisease')}</span>
          </Link>
        </Button>
      </div>
    </DashboardLayout>
  );
}


export default function FarmerDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <LanguageProvider>
      <FarmerDashboardLayoutContent>{children}</FarmerDashboardLayoutContent>
    </LanguageProvider>
  )
}
