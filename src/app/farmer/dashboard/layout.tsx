'use client';

import { DashboardLayout, type NavItem } from '@/components/layout/DashboardLayout';
import { Home, Bot, ShoppingCart, ShoppingBag, BarChart3 } from 'lucide-react';

const navItems: NavItem[] = [
  { href: '/farmer/dashboard', label: 'Home', icon: Home },
  { href: '/farmer/dashboard/ai-tools', label: 'AI Tools', icon: Bot },
  { href: '#', label: 'Selling', icon: ShoppingCart },
  { href: '#', label: 'Buying', icon: ShoppingBag },
  { href: '#', label: 'Crop Data', icon: BarChart3 },
];

export default function FarmerDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <DashboardLayout navItems={navItems} userRole="Farmer">
      {children}
    </DashboardLayout>
  );
}
