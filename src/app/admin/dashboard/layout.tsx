'use client';

import { DashboardLayout, type NavItem } from '@/components/layout/DashboardLayout';
import { Home, BarChart, Users, UserCog, CreditCard, ShoppingCart, Settings } from 'lucide-react';

const navItems: NavItem[] = [
  { href: '/admin/dashboard', label: 'Home', icon: Home },
  { href: '#', label: 'Dashboard', icon: BarChart },
  { href: '#', label: 'Farmers', icon: Users },
  { href: '#', label: 'Agents', icon: UserCog },
  { href: '#', label: 'Payments', icon: CreditCard },
  { href: '#', label: 'Selling', icon: ShoppingCart },
  { href: '#', label: 'More Options', icon: Settings },
];

export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <DashboardLayout navItems={navItems} userRole="Admin">
      {children}
    </DashboardLayout>
  );
}
