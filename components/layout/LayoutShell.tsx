'use client';

import { usePathname } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';

const PORTAL_PATHS = ['/admin', '/contingent-portal', '/judge-portal', '/contention', '/submission', '/ps-registrations', '/login'];

export default function LayoutShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isPortalPage = PORTAL_PATHS.some(p => pathname.startsWith(p));

  return (
    <>
      {!isPortalPage && <Navbar />}
      <main>{children}</main>
      {!isPortalPage && <Footer />}
    </>
  );
}
