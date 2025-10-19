'use client';

import { DashboardLayout, type NavItem } from '@/components/layout/DashboardLayout';
import { Home, ShoppingCart, ShoppingBag, BarChart3, Lightbulb, User } from 'lucide-react';

const navItems: NavItem[] = [
  { href: '/farmer/dashboard', label: 'Home', icon: Home },
  { href: '/farmer/dashboard/selling', label: 'Selling', icon: ShoppingCart },
  { href: '/farmer/dashboard/buying', label: 'Buying', icon: ShoppingBag },
  { href: '/farmer/dashboard/crop-data', label: 'Crop Data', icon: BarChart3 },
  { href: '/farmer/dashboard/ai-tools', label: 'AI Tools', icon: Lightbulb },
  { href: '/farmer/dashboard/profile', label: 'Profile', icon: User },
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
