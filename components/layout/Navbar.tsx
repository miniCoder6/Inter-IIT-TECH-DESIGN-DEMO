'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Menu, X, ChevronDown, ExternalLink, LogIn, LogOut, LayoutDashboard } from 'lucide-react';

const portals = [
  { name: 'Contingent Portal', href: '/contingent-portal', desc: 'Dashboard for CL/DCL', soon: false },
  { name: 'PS Registration', href: '/ps-registrations', desc: 'Register your team', soon: false },
  { name: 'Submission Portal', href: '/submission', desc: 'Upload your solutions', soon: false },
  { name: 'Contention Portal', href: '/contention', desc: 'Raise disputes', soon: false },
  { name: 'Judge Portal', href: '/judge-portal', desc: 'Evaluation deck', soon: false },
];

const navLinks = [
  { name: 'Home', href: '/' },
  { name: 'Problem Statements', href: '/problem-statement' },
  { name: 'Leaderboard', href: '/leaderboard' },
  { name: 'FAQs', href: '/faqs' },
  { name: 'Contact', href: '/contact-us' },
];

export default function Navbar() {
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [portalOpen, setPortalOpen] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [authChecked, setAuthChecked] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', handleScroll);

    // Check auth state
    fetch('/api/auth/me', { credentials: 'include' })
      .then(r => { if (!r.ok) throw new Error(); return r.json(); })
      .then(d => { setUser(d); setAuthChecked(true); })
      .catch(() => { setUser(null); setAuthChecked(true); });

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
    setUser(null);
    window.location.href = '/';
  };

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled
          ? 'bg-deep/95 backdrop-blur-md border-b border-border/50 shadow-deep'
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 md:h-20">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="relative w-9 h-9">
              <div className="absolute inset-0 bg-accent rounded-sm rotate-45 group-hover:rotate-90 transition-transform duration-500" />
              <div className="absolute inset-1 bg-void rounded-sm rotate-45" />
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="font-display text-accent text-xs font-bold">IIT</span>
              </div>
            </div>
            <div>
              <div className="font-display text-text-primary text-sm font-bold tracking-wider leading-none">
                INTER IIT
              </div>
              <div className="font-display text-accent text-xs tracking-[0.2em] leading-none mt-0.5">
                TECH MEET
              </div>
            </div>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                className="animated-link text-text-secondary hover:text-text-primary text-xs font-medium tracking-wider uppercase px-4 py-2 transition-colors duration-200"
              >
                {link.name}
              </Link>
            ))}

            {/* Portals Dropdown */}
            <div className="relative" onMouseLeave={() => setPortalOpen(false)}>
              <button
                onMouseEnter={() => setPortalOpen(true)}
                onClick={() => setPortalOpen(!portalOpen)}
                className="flex items-center gap-1.5 text-text-secondary hover:text-text-primary text-xs font-medium tracking-wider uppercase px-4 py-2 transition-colors duration-200"
              >
                Portals
                <ChevronDown
                  size={12}
                  className={`transition-transform duration-200 ${portalOpen ? 'rotate-180' : ''}`}
                />
              </button>

              {/* Dropdown */}
              <div
                className={`absolute top-full right-0 mt-2 w-72 bg-panel border border-border rounded-sm shadow-deep transition-all duration-200 origin-top-right ${
                  portalOpen ? 'opacity-100 scale-100 pointer-events-auto' : 'opacity-0 scale-95 pointer-events-none'
                }`}
              >
                <div className="p-2">
                  <div className="px-3 py-2 text-[10px] font-mono text-muted uppercase tracking-widest border-b border-border mb-2">
                    {user ? 'Portal Links' : 'Login Required'}
                  </div>
                  {portals.map((portal) => (
                    <Link
                      key={portal.name}
                      href={portal.soon ? '#' : (user ? portal.href : '/login')}
                      className="flex items-center justify-between px-3 py-2.5 rounded-sm hover:bg-surface group transition-colors"
                      onClick={() => setPortalOpen(false)}
                    >
                      <div>
                        <div className="text-text-secondary group-hover:text-text-primary text-sm font-medium transition-colors">
                          {portal.name}
                        </div>
                        <div className="text-muted text-xs">{portal.desc}</div>
                      </div>
                      {portal.soon ? (
                        <span className="text-[9px] bg-accent/10 text-accent border border-accent/20 px-2 py-0.5 rounded-sm font-mono">
                          SOON
                        </span>
                      ) : (
                        <ExternalLink size={12} className="text-muted group-hover:text-accent transition-colors" />
                      )}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Auth Buttons */}
          <div className="hidden md:flex items-center gap-3">
            {authChecked && (
              user ? (
                <div className="flex items-center gap-3">
                  <Link
                    href={user.role === 'ADMIN' ? '/admin' : user.role === 'JUDGE' ? '/judge-portal' : '/contingent-portal'}
                    className="btn-outline flex items-center gap-2 py-2 px-5 text-xs"
                  >
                    <LayoutDashboard size={14} />
                    {user.role === 'ADMIN' ? 'Admin Panel' : user.role === 'JUDGE' ? 'Judge Terminal' : 'Dashboard'}
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-1.5 text-text-muted hover:text-red-400 text-xs font-medium tracking-wider uppercase px-2 py-2 transition-colors"
                  >
                    <LogOut size={14} />
                  </button>
                </div>
              ) : (
                <Link href="/login" className="btn-outline flex items-center gap-2 py-2 px-5 text-xs">
                  <LogIn size={14} />
                  Login
                </Link>
              )
            )}
          </div>

          {/* Mobile Toggle */}
          <button
            className="md:hidden text-text-secondary hover:text-accent transition-colors p-2"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <div
        className={`md:hidden transition-all duration-300 overflow-hidden ${
          mobileOpen ? 'max-h-screen' : 'max-h-0'
        }`}
      >
        <div className="bg-deep/98 backdrop-blur-md border-t border-border px-4 py-6 space-y-4">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              className="block text-text-secondary hover:text-accent text-sm font-medium tracking-wider uppercase py-2 border-b border-border/30 transition-colors"
              onClick={() => setMobileOpen(false)}
            >
              {link.name}
            </Link>
          ))}

          <div className="pt-2">
            <div className="text-[10px] font-mono text-muted uppercase tracking-widest mb-3">Portals</div>
            {portals.map((portal) => (
              <Link
                key={portal.name}
                href={portal.soon ? '#' : (user ? portal.href : '/login')}
                className="py-2 border-b border-border/30 block"
                onClick={() => setMobileOpen(false)}
              >
                <div className="flex items-center justify-between">
                  <span className="text-text-secondary text-sm">{portal.name}</span>
                  {portal.soon && (
                    <span className="text-[9px] bg-accent/10 text-accent border border-accent/20 px-2 py-0.5 rounded-sm font-mono">
                      SOON
                    </span>
                  )}
                </div>
              </Link>
            ))}
          </div>

          {user ? (
            <div className="flex flex-col gap-2 mt-4">
              <Link
                href={user.role === 'ADMIN' ? '/admin' : user.role === 'JUDGE' ? '/judge-portal' : '/contingent-portal'}
                className="btn-primary flex items-center justify-center gap-2 w-full"
                onClick={() => setMobileOpen(false)}
              >
                <LayoutDashboard size={14} />
                {user.role === 'ADMIN' ? 'Admin Panel' : user.role === 'JUDGE' ? 'Judge Terminal' : 'Dashboard'}
              </Link>
              <button
                onClick={() => { handleLogout(); setMobileOpen(false); }}
                className="btn-outline flex items-center justify-center gap-2 w-full text-red-400 border-red-500/30 hover:bg-red-500/10"
              >
                <LogOut size={14} /> Logout
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="btn-primary flex items-center justify-center gap-2 w-full mt-4"
              onClick={() => setMobileOpen(false)}
            >
              <LogIn size={14} />
              Login to Portal
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
