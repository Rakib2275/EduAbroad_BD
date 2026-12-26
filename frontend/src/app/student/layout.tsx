'use client';

import {
  LayoutDashboard,
  User,
  GraduationCap,
  Sparkles,
  History,
  FileText,
  Bookmark,
  Bell,
} from 'lucide-react';
import { RoleSidebar, SidebarNavItem } from '@/components/layout/RoleSidebar';

const STUDENT_NAV: SidebarNavItem[] = [
  { href: '/student/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/student/profile', label: 'My Profile', icon: User },
  { href: '/student/academics', label: 'Academics & Docs', icon: GraduationCap },
  { href: '/student/ai-eligibility', label: 'AI Eligibility', icon: Sparkles },
  { href: '/student/recommendations', label: 'AI History', icon: History },
  { href: '/student/applications', label: 'Applications', icon: FileText },
  { href: '/student/saved-universities', label: 'Saved Universities', icon: Bookmark },
  { href: '/student/notifications', label: 'Notifications', icon: Bell },
];

export default function StudentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RoleSidebar title="Student Portal" items={STUDENT_NAV}>
      {children}
    </RoleSidebar>
  );
}
