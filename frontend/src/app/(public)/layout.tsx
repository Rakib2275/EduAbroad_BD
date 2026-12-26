import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { PublicShell } from '@/components/layout/PublicShell';

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <PublicShell>{children}</PublicShell>
      <Footer />
    </div>
  );
}
