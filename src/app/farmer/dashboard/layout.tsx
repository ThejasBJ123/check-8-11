'use client';

import { DashboardLayout, type NavItem } from '@/components/layout/DashboardLayout';
import { Home, ShoppingCart, ShoppingBag, BarChart3 } from 'lucide-react';

const navItems: NavItem[] = [
  { href: '/farmer/dashboard', label: 'Home', icon: Home },
  { href: '/farmer/dashboard/selling', label: 'Selling', icon: ShoppingCart },
  { href: '/farmer/dashboard/buying', label: 'Buying', icon: ShoppingBag },
  { href: '/farmer/dashboard/crop-data', label: 'Crop Data', icon: BarChart3 },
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
