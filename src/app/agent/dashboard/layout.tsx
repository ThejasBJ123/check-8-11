'use client';

import { DashboardLayout, type NavItem } from '@/components/layout/DashboardLayout';
import { LanguageProvider } from '@/contexts/LanguageContext';
import { LayoutDashboard, Users, TestTube2, Coins, Download, Settings, MessageSquare } from 'lucide-react';

const navItems: NavItem[] = [
  { href: '/agent/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/agent/dashboard/farmers-support', label: 'Farmers Support', icon: Users },
  { href: '/agent/dashboard/soil-testing', label: 'Soil Testing Reports', icon: TestTube2 },
  { href: '/agent/dashboard/chat-support', label: 'Chat Support', icon: MessageSquare },
  { href: '/agent/dashboard/selling-buying', label: 'Selling & Buying', icon: Coins },
  { href: '/agent/dashboard/download-data', label: 'Download Data', icon: Download },
  { href: '/agent/dashboard/profile', label: 'Profile', icon: Settings },
];

function AgentDashboardLayoutContent({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <DashboardLayout navItems={navItems} userRole="Agent">
      {children}
    </DashboardLayout>
  );
}

export default function AgentDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <LanguageProvider>
      <AgentDashboardLayoutContent>{children}</AgentDashboardLayoutContent>
    </LanguageProvider>
  );
}
