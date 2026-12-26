'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuthStore } from '@/store/auth.store';
import { getRoleNavConfig } from '@/config/roleNav';
import { cn } from '@/lib/utils';

export function PublicShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, hasHydrated } = useAuthStore();

  if (!hasHydrated || !user) {
    return <main className="flex-1">{children}</main>;
  }

  const { title, items } = getRoleNavConfig(user.role);

  return (
    <div className="flex flex-1">
      <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white lg:flex lg:flex-col">
        <div className="sticky top-16 flex h-[calc(100vh-4rem)] flex-col overflow-y-auto px-4 py-5">
          <p className="px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
            {title}
          </p>
          <nav className="mt-2 flex flex-col gap-1">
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
      </aside>
      <main className="min-w-0 flex-1">{children}</main>
    </div>
  );
}
