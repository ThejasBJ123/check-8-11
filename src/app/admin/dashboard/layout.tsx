'use client';

import { DashboardLayout, type NavItem } from '@/components/layout/DashboardLayout';
import { LanguageProvider } from '@/contexts/LanguageContext';
import { Home, Users, UserCog, MessageSquare, CreditCard, ShoppingCart, Settings } from 'lucide-react';

const navItems: NavItem[] = [
  { href: '/admin/dashboard', label: 'Home', icon: Home },
  { href: '/admin/dashboard/farmers', label: 'Farmers', icon: Users },
  { href: '/admin/dashboard/agents', label: 'Agents', icon: UserCog },
  { href: '/admin/dashboard/chat-support', label: 'Chat Support', icon: MessageSquare },
  { href: '/admin/dashboard/payments', label: 'Payments', icon: CreditCard },
  { href: '/admin/dashboard/selling', label: 'Selling', icon: ShoppingCart },
  { href: '/admin/dashboard/profile', label: 'Profile', icon: Settings },
];

function AdminDashboardLayoutContent({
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

export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <LanguageProvider>
      <AdminDashboardLayoutContent>{children}</AdminDashboardLayoutContent>
    </LanguageProvider>
  );
}
