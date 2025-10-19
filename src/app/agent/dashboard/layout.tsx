'use client';

import { DashboardLayout, type NavItem } from '@/components/layout/DashboardLayout';
import { LayoutDashboard, Users, TestTube2, Coins, Download, Settings } from 'lucide-react';

const navItems: NavItem[] = [
  { href: '/agent/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/agent/dashboard/farmers-support', label: 'Farmers Support', icon: Users },
  { href: '/agent/dashboard/soil-testing', label: 'Soil Testing Reports', icon: TestTube2 },
  { href: '/agent/dashboard/selling-buying', label: 'Selling & Buying', icon: Coins },
  { href: '/agent/dashboard/download-data', label: 'Download Data', icon: Download },
  { href: '/agent/dashboard/more-options', label: 'More Options', icon: Settings },
];

export default function AgentDashboardLayout({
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
