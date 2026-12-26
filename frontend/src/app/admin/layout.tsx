'use client';

import { RoleSidebar } from '@/components/layout/RoleSidebar';
import { ADMIN_NAV } from '@/config/roleNav';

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
