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
  User,
  Sparkles,
  History,
  Bookmark,
  LucideIcon,
} from 'lucide-react';
import { Role } from '@/types';

export interface RoleNavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

export const ADMIN_NAV: RoleNavItem[] = [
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

export const AGENCY_NAV: RoleNavItem[] = [
  { href: '/agency/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/agency/profile', label: 'Profile & Services', icon: Building2 },
  { href: '/agency/applications', label: 'Applications', icon: FileText },
  { href: '/agency/reviews', label: 'Student Reviews', icon: MessageSquare },
  { href: '/agency/statistics', label: 'Visa Statistics', icon: BarChart3 },
  { href: '/destinations', label: 'Study Destinations', icon: Globe },
  { href: '/universities', label: 'Universities', icon: GraduationCap },
  { href: '/agency/notifications', label: 'Notifications', icon: Bell },
];

export const STUDENT_NAV: RoleNavItem[] = [
  { href: '/student/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/student/profile', label: 'My Profile', icon: User },
  { href: '/student/academics', label: 'Academics & Docs', icon: GraduationCap },
  { href: '/student/ai-eligibility', label: 'AI Eligibility', icon: Sparkles },
  { href: '/student/recommendations', label: 'AI History', icon: History },
  { href: '/student/applications', label: 'Applications', icon: FileText },
  { href: '/student/saved-universities', label: 'Saved Universities', icon: Bookmark },
  { href: '/destinations', label: 'Study Destinations', icon: Globe },
  { href: '/universities', label: 'Universities', icon: GraduationCap },
  { href: '/agencies', label: 'Verified Agencies', icon: Building2 },
  { href: '/student/notifications', label: 'Notifications', icon: Bell },
];

export function getRoleNavConfig(role?: Role | null): {
  title: string;
  items: RoleNavItem[];
  profileHref: string;
} {
  switch (role) {
    case 'ADMIN':
      return {
        title: 'Admin Console',
        items: ADMIN_NAV,
        profileHref: '/admin/dashboard',
      };
    case 'AGENCY':
      return {
        title: 'Agency Portal',
        items: AGENCY_NAV,
        profileHref: '/agency/profile',
      };
    default:
      return {
        title: 'Student Portal',
        items: STUDENT_NAV,
        profileHref: '/student/profile',
      };
  }
}
