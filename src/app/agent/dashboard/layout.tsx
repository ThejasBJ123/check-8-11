'use client';

import { DashboardLayout, type NavItem } from '@/components/layout/DashboardLayout';
import { LayoutDashboard, Users, TestTube2, Coins, Download, Settings } from 'lucide-react';

const navItems: NavItem[] = [
  { href: '/agent/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '#', label: 'Farmers Support', icon: Users },
  { href: '#', label: 'Soil Testing Reports', icon: TestTube2 },
  { href: '#', label: 'Selling & Buying', icon: Coins },
  { href: '#', label: 'Download Data', icon: Download },
  { href: '#', label: 'More Options', icon: Settings },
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
