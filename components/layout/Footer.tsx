import Link from 'next/link';
import { Mail, Linkedin, Instagram, Twitter } from 'lucide-react';

const quickLinks = [
  { name: 'Home', href: '/' },
  { name: 'Problem Statements', href: '/problem-statement' },
  { name: 'Leaderboard', href: '/leaderboard' },
  { name: 'FAQs', href: '/faqs' },
  { name: 'Contact Us', href: '/contact-us' },
  { name: 'Team', href: '/team' },
];

const portals = [
  { name: 'PS Registration', href: '#' },
  { name: 'Submission Portal', href: '#' },
  { name: 'Contention Portal', href: '#' },
  { name: 'Accommodation', href: '#' },
];

export default function Footer() {
  return (
    <footer className="relative bg-deep border-t border-border overflow-hidden">
      {/* Background grid */}
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'linear-gradient(rgba(232,197,71,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(232,197,71,0.04) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
        }}
      />

      {/* Top glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-px bg-gradient-to-r from-transparent via-accent to-transparent" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          {/* Brand */}
          <div className="md:col-span-1">
            <div className="font-display text-2xl font-bold text-text-primary tracking-wider mb-1">
              INTER IIT
            </div>
            <div className="font-display text-accent text-sm tracking-[0.25em] mb-4">
              TECH MEET
            </div>
            <p className="text-text-muted text-sm leading-relaxed mb-6">
              The most prestigious inter-collegiate technical competition in India,
              bringing together the brightest minds across all IITs.
            </p>
            <div className="flex gap-3">
              <a href="mailto:outreach@interiit.com" className="w-8 h-8 bg-surface border border-border rounded-sm flex items-center justify-center text-muted hover:text-accent hover:border-accent transition-all">
                <Mail size={14} />
              </a>
              <a href="#" className="w-8 h-8 bg-surface border border-border rounded-sm flex items-center justify-center text-muted hover:text-accent hover:border-accent transition-all">
                <Linkedin size={14} />
              </a>
              <a href="#" className="w-8 h-8 bg-surface border border-border rounded-sm flex items-center justify-center text-muted hover:text-accent hover:border-accent transition-all">
                <Instagram size={14} />
              </a>
              <a href="#" className="w-8 h-8 bg-surface border border-border rounded-sm flex items-center justify-center text-muted hover:text-accent hover:border-accent transition-all">
                <Twitter size={14} />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-mono text-[10px] text-muted uppercase tracking-widest mb-4">
              Quick Links
            </h4>
            <ul className="space-y-2">
              {quickLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-text-secondary hover:text-accent text-sm transition-colors animated-link"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Portals */}
          <div>
            <h4 className="font-mono text-[10px] text-muted uppercase tracking-widest mb-4">
              Portals
            </h4>
            <ul className="space-y-2">
              {portals.map((p) => (
                <li key={p.name}>
                  <Link
                    href={p.href}
                    className="text-text-secondary hover:text-accent text-sm transition-colors animated-link flex items-center gap-2"
                  >
                    {p.name}
                    <span className="text-[9px] text-accent/60 font-mono">[SOON]</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-mono text-[10px] text-muted uppercase tracking-widest mb-4">
              Contact
            </h4>
            <div className="space-y-3 text-sm text-text-secondary">
              <div>
                <div className="text-muted text-xs mb-1">General Inquiries</div>
                <a href="mailto:outreach@interiit.com" className="hover:text-accent transition-colors">
                  outreach@interiit.com
                </a>
              </div>
              <div>
                <div className="text-muted text-xs mb-1">Technical Support</div>
                <a href="mailto:tech@interiit.com" className="hover:text-accent transition-colors">
                  tech@interiit.com
                </a>
              </div>
              <div>
                <div className="text-muted text-xs mb-1">Hosted By</div>
                <span className="text-text-primary font-medium">IIT [Host] — 2025</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 pt-6 border-t border-border/50 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-muted text-xs font-mono">
            © 2025 Inter IIT Tech Meet. All rights reserved.
          </div>
          <div className="flex gap-6">
            <Link href="/privacy" className="text-muted hover:text-accent text-xs transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="text-muted hover:text-accent text-xs transition-colors">
              Terms of Use
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
