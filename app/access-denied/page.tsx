'use client';

import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ShieldX, Lock, Home, ArrowLeft } from 'lucide-react';
import { Suspense } from 'react';

const ROLE_LABELS: Record<string, string> = {
  CL: 'Contingent Leader',
  DCL: 'Deputy Contingent Leader',
  ADMIN: 'Administrator',
  JUDGE: 'Judge',
};

const ROLE_COLORS: Record<string, string> = {
  CL: 'emerald',
  DCL: 'emerald',
  ADMIN: 'red',
  JUDGE: 'blue',
};

function AccessDeniedContent() {
  const params = useSearchParams();
  const role = params.get('role') || 'USER';
  const required = (params.get('required') || '').split(',').filter(Boolean);
  const home = params.get('home') || '/contingent-portal';
  const color = ROLE_COLORS[role] || 'emerald';

  return (
    <div className="min-h-screen bg-void flex items-center justify-center relative overflow-hidden">
      {/* Ambient */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-red-500/5 blur-[180px] rounded-full" />
      </div>

      <style>{`
        @keyframes shake { 0%,100%{transform:translateX(0)} 10%,30%,50%,70%,90%{transform:translateX(-4px)} 20%,40%,60%,80%{transform:translateX(4px)} }
        .shake { animation: shake 0.5s ease-in-out; }
      `}</style>

      <div className="relative z-10 text-center px-6 max-w-md">
        {/* Icon */}
        <div className="flex justify-center mb-8">
          <div className="relative">
            <div className="absolute inset-0 rounded-full bg-red-500/10 blur-xl animate-pulse" />
            <div className="relative w-28 h-28 rounded-full bg-red-500/10 border border-red-500/30 flex items-center justify-center shake">
              <ShieldX size={52} className="text-red-400" strokeWidth={1.5} />
            </div>
          </div>
        </div>

        {/* Error code */}
        <div className="font-mono text-[10px] uppercase tracking-[0.4em] text-red-400/70 mb-3">
          ERROR_403 · ACCESS_DENIED
        </div>

        <h1 className="font-display text-4xl font-black text-white mb-3">
          Restricted Portal
        </h1>

        <p className="text-text-muted font-mono text-sm leading-relaxed mb-6">
          This portal is not accessible with your current role.
        </p>

        {/* Role chips */}
        <div className="bg-panel border border-border rounded-xl p-5 mb-8 text-left space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono text-text-muted uppercase tracking-widest">Your Role</span>
            <span className={`text-[10px] font-mono uppercase px-2.5 py-1 rounded border bg-${color}-500/10 text-${color}-400 border-${color}-500/30`}>
              {ROLE_LABELS[role] || role}
            </span>
          </div>
          {required.length > 0 && (
            <div className="flex items-start justify-between gap-3">
              <span className="text-[10px] font-mono text-text-muted uppercase tracking-widest mt-0.5">Required</span>
              <div className="flex flex-wrap gap-1.5 justify-end">
                {required.map(r => (
                  <span key={r} className="text-[10px] font-mono uppercase px-2.5 py-1 rounded border bg-surface text-text-muted border-border">
                    {ROLE_LABELS[r] || r}
                  </span>
                ))}
              </div>
            </div>
          )}
          <div className="flex items-center gap-2 pt-2 border-t border-border/50">
            <Lock size={11} className="text-text-muted/50" />
            <span className="text-[10px] font-mono text-text-muted/50">
              Access is role-enforced at the server edge. Contact your admin if you require elevated access.
            </span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link href={home} className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold uppercase tracking-widest text-sm px-6 py-3 rounded-md transition-all flex items-center justify-center gap-2">
            <Home size={14} /> My Dashboard
          </Link>
          <Link href="/login" className="bg-panel border border-border hover:border-red-500/40 text-text-muted hover:text-red-400 font-bold uppercase tracking-widest text-sm px-6 py-3 rounded-md transition-all flex items-center justify-center gap-2">
            <ArrowLeft size={14} /> Switch Account
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function AccessDeniedPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-void flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-red-500/30 border-t-red-500 rounded-full animate-spin" />
      </div>
    }>
      <AccessDeniedContent />
    </Suspense>
  );
}
