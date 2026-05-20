'use client';

import Link from 'next/link';
import { CheckCircle, ArrowLeft, Clock } from 'lucide-react';
import { useEffect, useState } from 'react';

export default function SuccessPage() {
  const [ts, setTs] = useState('');

  useEffect(() => {
    setTs(new Date().toLocaleString());
  }, []);

  return (
    <div className="min-h-screen bg-void flex items-center justify-center relative overflow-hidden">
      {/* Ambient glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-emerald-500/10 blur-[150px] rounded-full animate-pulse" />
      </div>

      <div className="relative z-10 text-center px-6 max-w-lg">
        {/* Animated check */}
        <div className="mb-8 flex justify-center">
          <div className="relative w-28 h-28">
            <div className="absolute inset-0 rounded-full border-2 border-emerald-500/30 animate-ping" />
            <div className="absolute inset-0 rounded-full border-2 border-emerald-500/50" style={{ animationDelay: '0.3s' }} />
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-24 h-24 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center">
                <CheckCircle size={48} className="text-emerald-400" strokeWidth={1.5} />
              </div>
            </div>
          </div>
        </div>

        <h1 className="font-display text-4xl font-bold text-emerald-400 mb-3 tracking-widest uppercase">Submission Confirmed</h1>
        <p className="text-text-muted text-sm font-mono mb-6 leading-relaxed">
          Your entry has been securely recorded and logged in our system.<br />
          The judging panel will review your submission before results are announced.
        </p>

        {ts && (
          <div className="bg-panel border border-emerald-500/20 rounded-lg px-5 py-3 mb-8 inline-flex items-center gap-3">
            <Clock size={14} className="text-emerald-400/60" />
            <span className="font-mono text-xs text-emerald-400/80 uppercase tracking-widest">{ts}</span>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link href="/contingent-portal" className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold uppercase tracking-widest text-sm px-6 py-3 rounded-md transition-all">
            Back to Dashboard
          </Link>
          <Link href="/submission" className="bg-panel border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10 font-bold uppercase tracking-widest text-sm px-6 py-3 rounded-md transition-all">
            View Submissions
          </Link>
        </div>
      </div>
    </div>
  );
}
