'use client';

import { RoleSidebar } from '@/components/layout/RoleSidebar';
import { STUDENT_NAV } from '@/config/roleNav';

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
