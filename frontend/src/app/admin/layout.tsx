'use client';

import {
  LayoutDashboard,
  Users,
  Building2,
  Globe,
  GraduationCap,
  FileText,
  MessageSquare,
  BarChart3,
  ShieldAlert,
  Bell,
} from 'lucide-react';
import { RoleSidebar, SidebarNavItem } from '@/components/layout/RoleSidebar';

const ADMIN_NAV: SidebarNavItem[] = [
  { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/users', label: 'Users', icon: Users },
  { href: '/admin/agencies', label: 'Agencies', icon: Building2 },
  { href: '/admin/countries', label: 'Countries', icon: Globe },
  { href: '/admin/universities', label: 'Universities', icon: GraduationCap },
  { href: '/admin/applications', label: 'Applications', icon: FileText },
  { href: '/admin/reviews', label: 'Reviews', icon: MessageSquare },
  { href: '/admin/visa-statistics', label: 'Visa Statistics', icon: BarChart3 },
  { href: '/admin/audit-logs', label: 'Audit Logs', icon: ShieldAlert },
  { href: '/admin/notifications', label: 'Notifications', icon: Bell },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RoleSidebar title="Admin Console" items={ADMIN_NAV}>
      {children}
    </RoleSidebar>
  );
}
