'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Users, Calendar, AlertCircle, ArrowRight, ShieldCheck, ChevronRight } from 'lucide-react';

const domainMap: Record<string, string> = {
  'High Prep': 'high-prep', 'Mid Prep': 'mid-prep', 'Low Prep': 'low-prep', 'No Prep': 'no-prep'
};

export default function PSLevelPage({ params }: { params: { psLevel: string } }) {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [statements, setStatements] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const psLevel = decodeURIComponent(params.psLevel);
  const domain = domainMap[psLevel] || psLevel;

  useEffect(() => {
    fetch('/api/auth/me', { credentials: 'include' })
      .then(r => { if (!r.ok) { window.location.href = '/login'; throw new Error(); } return r.json(); })
      .then(d => {
        if (d.role === 'JUDGE') { window.location.href = '/judge-portal'; return; }
        if (d.role !== 'CL' && d.role !== 'DCL') { window.location.href = '/login'; return; }
        setUser(d);
      })
      .catch(() => {});

    fetch(`/api/problem-statements?domain=${domain}`)
      .then(r => r.json())
      .then(d => { setStatements(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, [domain, router]);

  if (!user || loading) return (
    <div className="min-h-screen bg-void flex items-center justify-center">
      <div className="w-6 h-6 border-2 border-accent/30 border-t-accent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="min-h-screen bg-void pt-20 relative overflow-hidden">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 relative z-10">
        <div className="flex items-center gap-2 text-xs font-mono text-muted uppercase tracking-widest mb-8">
          <Link href="/contingent-portal" className="hover:text-accent transition-colors">Portal</Link>
          <ChevronRight size={12} />
          <Link href="/ps-registrations" className="hover:text-accent transition-colors">Categories</Link>
          <ChevronRight size={12} />
          <span className="text-accent">{psLevel}</span>
        </div>
        <div className="mb-12">
          <h1 className="font-display text-4xl font-bold text-text-primary mb-4 tracking-wide">{psLevel} Statements</h1>
          <p className="text-text-muted text-lg max-w-2xl">Review available problem statements and register your contingent members.</p>
        </div>
        {statements.length === 0 ? (
          <div className="bg-panel border border-border rounded-sm p-12 text-center">
            <AlertCircle size={32} className="text-muted mx-auto mb-4" />
            <h3 className="text-text-primary font-medium text-lg mb-2">No Statements Available</h3>
            <p className="text-text-muted">Problem statements for this category have not been released yet. The admin must deploy them first.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {statements.map(ps => (
              <div key={ps.id} className="bg-panel border border-border rounded-sm p-6 hover:border-accent/30 transition-all flex flex-col md:flex-row md:items-center justify-between gap-6 group">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-[10px] font-mono uppercase tracking-widest bg-surface px-2 py-1 rounded-sm text-muted">{ps.domain}</span>
                    {ps.company && <span className="text-[10px] font-mono uppercase tracking-widest bg-accent/10 text-accent border border-accent/20 px-2 py-1 rounded-sm">{ps.company}</span>}
                  </div>
                  <h3 className="font-display text-xl font-bold text-text-primary mb-2">{ps.title}</h3>
                  <p className="text-text-muted text-sm mb-3">{ps.description}</p>
                  <div className="flex items-center gap-6 text-sm text-text-muted">
                    <div className="flex items-center gap-1.5"><Users size={14} className="text-muted" /> Max Team: {ps.maxTeamSize}</div>
                    <div className="flex items-center gap-1.5"><Calendar size={14} className="text-muted" /> Reg Deadline: {new Date(ps.regDeadline).toLocaleDateString()}</div>
                  </div>
                </div>
                <div>
                  <Link href={`/ps-registrations/register/${ps.id}`} className="btn-primary flex items-center justify-center gap-2 whitespace-nowrap">
                    Register Team <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
