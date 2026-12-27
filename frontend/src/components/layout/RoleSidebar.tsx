'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  LucideIcon,
  GraduationCap,
  LogOut,
  Bell,
  ExternalLink,
  ChevronDown,
  User,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Footer } from '@/components/layout/Footer';
import { useAuthStore } from '@/store/auth.store';
import { authService } from '@/services/auth.service';
import { notificationService } from '@/services/notification.service';

export interface SidebarNavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

export function RoleSidebar({
  title,
  items,
  children,
}: {
  title: string;
  items: SidebarNavItem[];
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, refreshToken, logout } = useAuthStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const { data: notifData } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => notificationService.list(),
    enabled: Boolean(user),
    refetchInterval: 30000,
  });
  const unreadCount = notifData?.unreadCount ?? 0;

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    setMenuOpen(false);
    await authService.logout(refreshToken).catch(() => undefined);
    logout();
    router.push('/login');
  };

  const notificationsHref =
    user?.role === 'ADMIN'
      ? '/admin/notifications'
      : user?.role === 'AGENCY'
      ? '/agency/notifications'
      : '/student/notifications';

  const profileHref =
    user?.role === 'ADMIN'
      ? '/admin/dashboard'
      : user?.role === 'AGENCY'
      ? '/agency/profile'
      : '/student/profile';

  const currentNavLabel =
    items.find((i) => pathname === i.href || pathname.startsWith(`${i.href}/`))
      ?.label ?? title;

  return (
    <div className="min-h-screen bg-slate-50 lg:flex">
      {/* Fixed Left Sidebar */}
      <aside className="w-full border-b border-slate-200 bg-white lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-64 lg:shrink-0 lg:flex-col lg:border-b-0 lg:border-r">
        {/* Top Brand */}
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-slate-100 px-5">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1E3A5F] text-white">
              <GraduationCap className="h-4 w-4" />
            </div>
            <span className="font-bold text-[#1E3A5F]">EduAbroad BD</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50 lg:hidden"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign out
          </button>
        </div>

        {/* Scrollable Navigation */}
        <div className="flex-1 overflow-y-auto px-4 py-4">
          <p className="px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
            {title}
          </p>
          <nav className="mt-2 flex flex-wrap gap-1 lg:flex-col">
            {items.map((item) => {
              const Icon = item.icon;
              const active =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                    active
                      ? 'bg-[#EBF3FA] text-[#1E3A5F] font-semibold'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Fixed Bottom User Info & Sign Out */}
        <div className="mt-auto hidden shrink-0 border-t border-slate-100 bg-white p-4 lg:block">
          <div className="mb-3 px-2">
            <p className="truncate text-sm font-semibold text-slate-900">
              {user?.fullName || 'User'}
            </p>
            <p className="truncate text-xs text-slate-500">{user?.email}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-rose-600 transition-colors hover:bg-rose-50"
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </button>
        </div>
      </aside>

      {/* Main Column with Fixed Top Navbar */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-400">{title}</span>
            <span className="text-slate-300">/</span>
            <span className="text-sm font-semibold text-[#1E3A5F]">
              {currentNavLabel}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="hidden items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-[#1E3A5F] sm:inline-flex"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Public Site
            </Link>

            <Link
              href={notificationsHref}
              className="relative rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-[#1E3A5F]"
              aria-label="Notifications"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-[#2E75B6] px-1 text-[10px] font-bold text-white">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </Link>

            {/* Clickable User Dropdown */}
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((v) => !v)}
                className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 py-1 pl-1.5 pr-2.5 transition-colors hover:border-slate-300 hover:bg-slate-100"
              >
                {user?.avatarUrl ? (
                  <img
                    src={user.avatarUrl}
                    alt={user.fullName}
                    className="h-6 w-6 rounded-full object-cover"
                  />
                ) : (
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#1E3A5F] text-[11px] font-bold text-white">
                    {(user?.fullName || 'U').slice(0, 1).toUpperCase()}
                  </div>
                )}
                <span className="hidden text-xs font-medium text-slate-700 sm:inline">
                  {user?.fullName || 'User'}
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-2 w-52 rounded-xl border border-slate-200 bg-white py-1.5 shadow-lg">
                  <div className="border-b border-slate-100 px-3.5 py-2">
                    <p className="truncate text-xs font-semibold text-slate-900">
                      {user?.fullName || 'User'}
                    </p>
                    <p className="truncate text-[11px] text-slate-500">
                      {user?.email}
                    </p>
                  </div>

                  <Link
                    href={profileHref}
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2.5 px-3.5 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-[#1E3A5F]"
                  >
                    <User className="h-4 w-4 text-slate-400" />
                    Profile
                  </Link>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2.5 px-3.5 py-2 text-sm text-rose-600 hover:bg-rose-50"
                  >
                    <LogOut className="h-4 w-4" />
                    Log out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-6xl">{children}</div>
        </main>
        <Footer />
      </div>
    </div>
  );
}
