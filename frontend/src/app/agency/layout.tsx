'use client';

import { RoleSidebar } from '@/components/layout/RoleSidebar';
import { AGENCY_NAV } from '@/config/roleNav';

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
