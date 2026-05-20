'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Layers, Zap, Clock, Box, ArrowRight, ShieldCheck } from 'lucide-react';

const psLevels = [
  {
    id: 'High Prep',
    title: 'High Prep',
    description: 'Complex problem statements requiring extensive research, development, and prolonged preparation.',
    icon: Layers,
    color: 'text-rose-400',
    bg: 'bg-rose-400/10',
    border: 'border-rose-400/20'
  },
  {
    id: 'Mid Prep',
    title: 'Mid Prep',
    description: 'Balanced challenges with moderate difficulty, expected to be solved with dedicated team effort over a few weeks.',
    icon: Clock,
    color: 'text-amber-400',
    bg: 'bg-amber-400/10',
    border: 'border-amber-400/20'
  },
  {
    id: 'Low Prep',
    title: 'Low Prep',
    description: 'Quick ideation and execution focused tasks, designed to test rapid prototyping and problem-solving skills.',
    icon: Zap,
    color: 'text-emerald-400',
    bg: 'bg-emerald-400/10',
    border: 'border-emerald-400/20'
  },
  {
    id: 'No Prep',
    title: 'No Prep',
    description: 'On-the-spot challenges revealed at the event. Tests adaptability, teamwork, and spontaneous execution.',
    icon: Box,
    color: 'text-blue-400',
    bg: 'bg-blue-400/10',
    border: 'border-blue-400/20'
  }
];

export default function PSRegistrationsPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    fetch('/api/auth/me', { credentials: 'include' })
      .then(r => { if (!r.ok) { window.location.href = '/login'; throw new Error(); } return r.json(); })
      .then(d => {
        if (d.role === 'JUDGE') { window.location.href = '/judge-portal'; return; }
        if (d.role !== 'CL' && d.role !== 'DCL') { window.location.href = '/login'; return; }
        setUser(d);
      })
      .catch(() => {});
  }, []);

  if (!user) return (
    <div className="min-h-screen bg-void flex items-center justify-center">
      <div className="w-6 h-6 border-2 border-accent/30 border-t-accent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="min-h-screen bg-void pt-20 relative overflow-hidden">
      {/* Background decorations */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(232,197,71,0.05)_0%,transparent_50%)]" />
      <div className="absolute -top-40 -right-40 w-96 h-96 bg-accent/5 rounded-full blur-3xl" />
      <div className="absolute top-40 -left-40 w-96 h-96 bg-accent/5 rounded-full blur-3xl" />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 relative z-10">
        <div className="mb-16">
          <div className="inline-flex items-center justify-center px-3 py-1 bg-accent/10 border border-accent/20 rounded-full mb-4">
            <ShieldCheck size={14} className="text-accent mr-2" />
            <span className="font-mono text-[10px] text-accent uppercase tracking-widest">
              Secure Portal
            </span>
          </div>
          <h1 className="font-display text-4xl md:text-5xl font-bold text-text-primary mb-4 tracking-wide">
            Problem Statement Registration
          </h1>
          <p className="text-text-muted max-w-2xl text-lg leading-relaxed">
            Select a problem statement category to begin registering your contingent members. Ensure all details are accurate as modifications are strictly monitored.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {psLevels.map((level, idx) => {
            const Icon = level.icon;
            return (
              <Link
                key={level.id}
                href={`/ps-registrations/${encodeURIComponent(level.id)}`}
                className="group relative bg-panel border border-border rounded-sm p-8 hover:border-accent/40 transition-all duration-300 overflow-hidden"
                style={{ animationDelay: `${idx * 100}ms` }}
              >
                {/* Hover gradient effect */}
                <div className="absolute inset-0 bg-gradient-to-br from-accent/0 to-accent/0 group-hover:from-accent/5 group-hover:to-transparent transition-all duration-500" />
                
                <div className="relative z-10 flex items-start gap-6">
                  <div className={`w-14 h-14 ${level.bg} border ${level.border} rounded-sm flex items-center justify-center flex-shrink-0 transition-transform duration-300 group-hover:scale-110`}>
                    <Icon size={24} className={level.color} />
                  </div>
                  
                  <div className="flex-1">
                    <h3 className="font-display text-xl font-bold text-text-primary mb-2 group-hover:text-accent transition-colors">
                      {level.title}
                    </h3>
                    <p className="text-text-muted text-sm leading-relaxed mb-6">
                      {level.description}
                    </p>
                    
                    <div className="flex items-center text-xs font-medium text-accent tracking-wider uppercase group-hover:translate-x-1 transition-transform">
                      View Statements <ArrowRight size={14} className="ml-1.5" />
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
        
        <div className="mt-16 pt-8 border-t border-border/50 text-center">
          <Link href="/contingent-portal" className="text-muted hover:text-accent text-sm transition-colors inline-flex items-center">
            ← Back to Contingent Portal
          </Link>
        </div>
      </div>
    </div>
  );
}
