'use client';

import Link from 'next/link';
import { Home, ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-void flex items-center justify-center relative overflow-hidden">
      {/* Glitch background effect */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute inset-0 opacity-5"
          style={{
            backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(16,185,129,0.3) 2px, rgba(16,185,129,0.3) 4px)',
          }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-red-500/5 blur-[200px] rounded-full animate-pulse" />
      </div>

      <style>{`
        @keyframes glitch1 {
          0%, 100% { clip-path: inset(0 0 90% 0); transform: translateX(-4px); }
          20% { clip-path: inset(80% 0 0 0); transform: translateX(4px); }
          40% { clip-path: inset(40% 0 50% 0); transform: translateX(-2px); }
          60% { clip-path: inset(60% 0 30% 0); transform: translateX(2px); }
          80% { clip-path: inset(20% 0 70% 0); transform: translateX(-3px); }
        }
        @keyframes glitch2 {
          0%, 100% { clip-path: inset(80% 0 0 0); transform: translateX(4px); }
          20% { clip-path: inset(0 0 90% 0); transform: translateX(-4px); }
          40% { clip-path: inset(50% 0 40% 0); transform: translateX(3px); }
          60% { clip-path: inset(20% 0 70% 0); transform: translateX(-2px); }
          80% { clip-path: inset(60% 0 30% 0); transform: translateX(2px); }
        }
        .glitch-container { position: relative; display: inline-block; }
        .glitch-container::before {
          content: attr(data-text);
          position: absolute; left: 0; top: 0;
          color: #ef4444;
          animation: glitch1 3s infinite;
        }
        .glitch-container::after {
          content: attr(data-text);
          position: absolute; left: 0; top: 0;
          color: #10b981;
          animation: glitch2 3s infinite;
        }
      `}</style>

      <div className="relative z-10 text-center px-6">
        <div className="glitch-container mb-4" data-text="404">
          <div className="text-[12rem] font-mono font-black text-white leading-none select-none">404</div>
        </div>

        <div className="font-mono text-xs uppercase tracking-[0.5em] text-red-400 mb-2 animate-pulse">
          PAGE_NOT_FOUND
        </div>
        <div className="font-mono text-[10px] uppercase tracking-widest text-text-muted mb-10">
          ERROR_CODE: 0x404 · ROUTE_RESOLUTION_FAILED
        </div>

        <p className="text-text-muted text-sm font-mono max-w-md mx-auto mb-10 leading-relaxed">
          The page you&apos;re looking for does not exist or has been moved. If you believe this is an error, contact your administrator.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link href="/" className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold uppercase tracking-widest text-sm px-6 py-3 rounded-md transition-all flex items-center justify-center gap-2">
            <Home size={14} /> Main Site
          </Link>
          <Link href="/login" className="bg-panel border border-border hover:border-accent/50 text-text-muted hover:text-accent font-bold uppercase tracking-widest text-sm px-6 py-3 rounded-md transition-all flex items-center justify-center gap-2">
            <ArrowLeft size={14} /> Login Portal
          </Link>
        </div>

        <div className="mt-16 text-[10px] font-mono text-text-muted/30 uppercase tracking-widest">
          Inter IIT Tech Meet · Admin System
        </div>
      </div>
    </div>
  );
}
