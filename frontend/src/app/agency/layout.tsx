'use client';

import {
  LayoutDashboard,
  Building2,
  FileText,
  MessageSquare,
  BarChart3,
  Bell,
} from 'lucide-react';
import { RoleSidebar, SidebarNavItem } from '@/components/layout/RoleSidebar';

// Strictly NO AI menu or routes for Agencies
const AGENCY_NAV: SidebarNavItem[] = [
  { href: '/agency/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/agency/profile', label: 'Profile & Services', icon: Building2 },
  { href: '/agency/applications', label: 'Applications', icon: FileText },
  { href: '/agency/reviews', label: 'Student Reviews', icon: MessageSquare },
  { href: '/agency/statistics', label: 'Visa Statistics', icon: BarChart3 },
  { href: '/agency/notifications', label: 'Notifications', icon: Bell },
];

export default function AgencyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RoleSidebar title="Agency Portal" items={AGENCY_NAV}>
      {children}
    </RoleSidebar>
  );
}
