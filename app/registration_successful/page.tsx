'use client';

import Link from 'next/link';
import { Shield, ArrowRight, Users } from 'lucide-react';

export default function RegistrationSuccessfulPage() {
  return (
    <div className="min-h-screen bg-void flex items-center justify-center relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-blue-500/8 blur-[120px] rounded-full" />
      </div>

      <div className="relative z-10 text-center px-6 max-w-lg">
        <div className="mb-8 flex justify-center">
          <div className="relative w-24 h-24">
            <div className="absolute inset-0 rounded-full border-2 border-blue-500/30 animate-ping" />
            <div className="w-24 h-24 rounded-full bg-blue-500/10 border border-blue-500/30 flex items-center justify-center">
              <Shield size={44} className="text-blue-400" strokeWidth={1.5} />
            </div>
          </div>
        </div>

        <div className="text-[10px] font-mono text-blue-400 uppercase tracking-widest mb-3">Inter IIT Tech Meet · Registration System</div>
        <h1 className="font-display text-4xl font-bold text-blue-400 mb-3 tracking-widest uppercase">Registration Complete</h1>
        <p className="text-text-muted text-sm font-mono mb-2 leading-relaxed">
          Your team has been successfully registered for this Problem Statement.
        </p>
        <p className="text-text-muted/60 text-xs font-mono mb-8 leading-relaxed">
          Ensure all team members are registered via the contingent portal and their details are up to date for the verification process at the host IIT.
        </p>

        <div className="bg-panel border border-blue-500/20 rounded-lg p-4 mb-8 text-left">
          <div className="flex items-center gap-2 mb-2">
            <Users size={14} className="text-blue-400" />
            <span className="text-[10px] font-mono text-blue-400 uppercase tracking-widest">Next Steps</span>
          </div>
          <ul className="space-y-1.5">
            {[
              'Complete contingent details in the portal',
              'Ensure all member photos are uploaded',
              'Fill accommodation preferences',
              'Monitor announcements for deadlines',
            ].map(step => (
              <li key={step} className="flex items-start gap-2 text-xs font-mono text-text-muted">
                <span className="text-blue-400 mt-0.5">→</span> {step}
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link href="/contingent-portal" className="bg-blue-600 hover:bg-blue-500 text-white font-bold uppercase tracking-widest text-sm px-6 py-3 rounded-md transition-all flex items-center justify-center gap-2">
            Dashboard <ArrowRight size={14} />
          </Link>
          <Link href="/ps-registrations" className="bg-panel border border-blue-500/30 text-blue-400 hover:bg-blue-500/10 font-bold uppercase tracking-widest text-sm px-6 py-3 rounded-md transition-all">
            Browse More PS
          </Link>
        </div>
      </div>
    </div>
  );
}
