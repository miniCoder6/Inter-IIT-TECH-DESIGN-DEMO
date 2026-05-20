'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft, Play, Pause, Square, Eye, CheckCircle, XCircle,
  AlertCircle, Clock, BarChart2, Users, Shield, Zap, RefreshCw, Edit2
} from 'lucide-react';

export default function AdminPSPage({ params }: { params: { psId: string } }) {
  const { psId } = params;
  const router = useRouter();
  const [ps, setPs] = useState<any>(null);
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [registrations, setRegistrations] = useState<any[]>([]);
  const [contentions, setContentions] = useState<any[]>([]);
  const [midEvals, setMidEvals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');
  const [tab, setTab] = useState<'overview' | 'submissions' | 'contentions' | 'mideval'>('overview');
  const [actionLoading, setActionLoading] = useState('');

  const fetchData = useCallback(async () => {
    try {
      const [psRes, subRes, regRes, contRes, meRes] = await Promise.all([
        fetch(`/api/problem-statements/${psId}`),
        fetch(`/api/admin/submissions?psId=${psId}`, { credentials: 'include' }),
        fetch(`/api/admin/registrations?psId=${psId}`, { credentials: 'include' }),
        fetch('/api/contentions', { credentials: 'include' }),
        fetch('/api/mid-eval', { credentials: 'include' }),
      ]);
      if (psRes.ok) setPs(await psRes.json());
      if (subRes.ok) setSubmissions(await subRes.json());
      if (regRes.ok) setRegistrations(await regRes.json());
      if (contRes.ok) {
        const all = await contRes.json();
        setContentions(all.filter((c: any) => c.psId === psId));
      }
      if (meRes.ok) {
        const all = await meRes.json();
        setMidEvals(all.filter((m: any) => m.psId === psId));
      }
    } catch {
      setMsg('Failed to load PS data.');
    } finally {
      setLoading(false);
    }
  }, [psId]);

  useEffect(() => {
    const checkAuth = async () => {
      const r = await fetch('/api/auth/me', { credentials: 'include' });
      if (!r.ok) { router.push('/login'); return; }
      const d = await r.json();
      if (d.role !== 'ADMIN') { router.push('/login'); return; }
      fetchData();
    };
    checkAuth();
  }, [fetchData, router]);

  const handleContentionAction = async (contentionId: string, action: 'ACCEPT' | 'REJECT', newScore?: number, feedback?: string) => {
    setActionLoading(contentionId);
    try {
      const res = await fetch(`/api/contentions/${contentionId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ action, newScore, feedback }),
      });
      if (res.ok) {
        setMsg(`Contention ${action === 'ACCEPT' ? 'accepted' : 'rejected'}.`);
        fetchData();
      } else {
        const d = await res.json();
        setMsg(d.message || 'Action failed.');
      }
    } catch {
      setMsg('Network error.');
    } finally {
      setActionLoading('');
    }
  };

  const updatePSStatus = async (action: string) => {
    setActionLoading(action);
    try {
      const res = await fetch(`/api/admin/problem-statements/${psId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ action }),
      });
      if (res.ok) {
        setMsg(`PS status updated: ${action}`);
        fetchData();
      } else {
        setMsg('Failed to update status.');
      }
    } catch {
      setMsg('Network error.');
    } finally {
      setActionLoading('');
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-void flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-accent/30 border-t-accent rounded-full animate-spin" />
    </div>
  );

  const tabs = [
    { id: 'overview', label: 'Overview', icon: BarChart2 },
    { id: 'submissions', label: `Submissions (${submissions.length})`, icon: Eye },
    { id: 'contentions', label: `Contentions (${contentions.length})`, icon: AlertCircle },
    ...(ps?.domain === 'high-prep' ? [{ id: 'mideval', label: `Mid Evals (${midEvals.length})`, icon: Zap }] : []),
  ] as const;

  return (
    <div className="min-h-screen bg-void text-text-primary">
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-accent/5 blur-[120px] rounded-full" />
      </div>

      <div className="max-w-6xl mx-auto px-6 py-10 relative z-10">
        {/* Header */}
        <div className="mb-8">
          <Link href="/admin" className="inline-flex items-center gap-2 text-text-muted hover:text-accent font-mono text-xs uppercase tracking-widest transition-colors mb-6">
            <ArrowLeft size={14} /> Back to Admin
          </Link>

          <div className="bg-panel border border-border rounded-xl p-6">
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <div>
                <div className="text-[10px] font-mono text-accent uppercase tracking-widest mb-2 flex items-center gap-2">
                  <Shield size={10} /> Admin Control Panel · PS ID: {psId.slice(0, 8)}
                </div>
                <h1 className="font-display text-3xl font-bold mb-1">{ps?.title || 'Loading...'}</h1>
                <div className="flex items-center gap-3 mt-2 flex-wrap">
                  {ps?.company && <span className="text-text-muted text-sm">{ps.company}</span>}
                  <span className="bg-accent/10 text-accent border border-accent/20 text-[10px] px-2 py-0.5 rounded font-mono uppercase tracking-widest">{ps?.domain}</span>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="flex items-center gap-2 flex-wrap">
                <button onClick={() => fetchData()} className="flex items-center gap-2 bg-surface border border-border hover:border-accent/50 text-text-muted hover:text-accent px-3 py-2 rounded-md text-xs font-mono transition-all">
                  <RefreshCw size={13} /> Refresh
                </button>
                <Link href={`/admin`} className="flex items-center gap-2 bg-surface border border-border hover:border-accent/50 px-3 py-2 rounded-md text-xs font-mono text-text-muted hover:text-accent transition-all">
                  <Edit2 size={13} /> Edit PS
                </Link>
              </div>
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
              {[
                { label: 'Registered Teams', value: registrations.length, color: 'text-blue-400' },
                { label: 'Submissions', value: submissions.length, color: 'text-emerald-400' },
                { label: 'Contentions', value: contentions.length, color: 'text-red-400' },
                { label: 'Mid Evals', value: midEvals.length, color: 'text-yellow-400' },
              ].map(stat => (
                <div key={stat.label} className="bg-void border border-border rounded-lg p-4 text-center">
                  <div className={`text-3xl font-bold font-mono ${stat.color}`}>{stat.value}</div>
                  <div className="text-[10px] font-mono text-text-muted uppercase tracking-widest mt-1">{stat.label}</div>
                </div>
              ))}
            </div>

            {msg && (
              <div className="mt-4 bg-emerald-950/30 border border-emerald-500/30 text-emerald-400 rounded-md px-4 py-3 text-sm font-mono flex items-center justify-between">
                <span>{msg}</span>
                <button onClick={() => setMsg('')} className="text-emerald-500/50 hover:text-emerald-400 ml-4">✕</button>
              </div>
            )}
          </div>
        </div>

        {/* Deadline Info */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {[
            { label: 'Registration Deadline', date: ps?.regDeadline, color: 'border-blue-500/20 text-blue-400' },
            { label: 'Submission Deadline', date: ps?.subDeadline, color: 'border-emerald-500/20 text-emerald-400' },
            { label: 'Contention Deadline', date: ps?.contentionDeadline, color: 'border-red-500/20 text-red-400' },
          ].map(item => (
            <div key={item.label} className={`bg-panel border ${item.color} rounded-lg p-4`}>
              <div className="flex items-center gap-2 mb-1">
                <Clock size={12} className={item.color.split(' ')[1]} />
                <div className={`text-[10px] font-mono uppercase tracking-widest ${item.color.split(' ')[1]}`}>{item.label}</div>
              </div>
              <div className="text-sm font-mono text-text-primary">
                {item.date ? new Date(item.date).toLocaleString() : 'Not set'}
              </div>
              {item.date && (
                <div className={`text-[10px] font-mono mt-1 ${new Date() > new Date(item.date) ? 'text-red-400' : 'text-emerald-400'}`}>
                  {new Date() > new Date(item.date) ? '⏰ Passed' : '✓ Open'}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex border-b border-border mb-6 gap-1">
          {tabs.map((t: any) => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`flex items-center gap-2 px-5 py-3 text-sm font-mono transition-all border-b-2 ${tab === t.id ? 'border-accent text-accent' : 'border-transparent text-text-muted hover:text-text-primary'}`}>
              <t.icon size={14} /> {t.label}
            </button>
          ))}
        </div>

        {/* Overview Tab */}
        {tab === 'overview' && (
          <div className="space-y-6">
            <div className="bg-panel border border-border rounded-xl p-6">
              <h2 className="font-display text-lg font-bold mb-4">PS Description</h2>
              <p className="text-text-muted text-sm leading-relaxed font-mono whitespace-pre-wrap">{ps?.description}</p>
            </div>

            <div className="bg-panel border border-border rounded-xl p-6">
              <h2 className="font-display text-lg font-bold mb-4 flex items-center gap-2">
                <Users size={16} className="text-blue-400" /> Registered Teams ({registrations.length})
              </h2>
              {registrations.length === 0 ? (
                <div className="text-text-muted font-mono text-sm text-center py-8">No teams registered yet.</div>
              ) : (
                <div className="space-y-2">
                  {registrations.map((r: any, i: number) => (
                    <div key={r.id} className="flex items-center justify-between bg-void border border-border rounded-md px-4 py-3">
                      <div className="flex items-center gap-3">
                        <span className="text-[10px] font-mono text-text-muted w-5">{i + 1}</span>
                        <div className="font-bold text-sm">{r.iit}</div>
                      </div>
                      <div className="text-[10px] font-mono text-text-muted">{new Date(r.createdAt).toLocaleDateString()}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Submissions Tab */}
        {tab === 'submissions' && (
          <div className="bg-panel border border-border rounded-xl overflow-hidden">
            {submissions.length === 0 ? (
              <div className="text-text-muted font-mono text-sm text-center py-16">No submissions received for this PS yet.</div>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-void">
                    {['IIT', 'Status', 'Score', 'Submitted', 'Repo', 'Actions'].map(h => (
                      <th key={h} className="text-left font-mono text-[10px] text-text-muted uppercase tracking-widest px-5 py-3">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {submissions.map((s: any) => (
                    <tr key={s.id} className="border-b border-border/50 hover:bg-surface/30 transition-colors">
                      <td className="px-5 py-4 font-bold">{s.iit}</td>
                      <td className="px-5 py-4">
                        <span className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded border ${s.status === 'SCORED' ? 'text-emerald-400 border-emerald-500/20 bg-emerald-500/10' : 'text-yellow-400 border-yellow-500/20 bg-yellow-500/10'}`}>{s.status}</span>
                      </td>
                      <td className="px-5 py-4 font-mono">{s.score != null ? `${s.score}/100` : '—'}</td>
                      <td className="px-5 py-4 text-text-muted text-[11px] font-mono">{s.completeTime ? new Date(s.completeTime).toLocaleString() : '—'}</td>
                      <td className="px-5 py-4">
                        {s.repoUrl ? <a href={s.repoUrl} target="_blank" rel="noopener noreferrer" className="text-accent text-xs hover:underline">Link →</a> : '—'}
                      </td>
                      <td className="px-5 py-4">
                        <a href={`/admin`} className="text-[10px] font-mono text-text-muted hover:text-accent">View in Admin</a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* Contentions Tab */}
        {tab === 'contentions' && (
          <div className="space-y-4">
            {contentions.length === 0 ? (
              <div className="bg-panel border border-dashed border-border rounded-lg p-16 text-center text-text-muted font-mono text-sm">
                No contentions raised for this PS.
              </div>
            ) : (
              contentions.map((c: any) => (
                <div key={c.id} className="bg-panel border border-border rounded-xl p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <div className="font-bold text-lg">{c.iit}</div>
                      <div className="text-[10px] font-mono text-text-muted mt-0.5">{new Date(c.createdAt).toLocaleString()}</div>
                    </div>
                    <span className={`text-[10px] font-mono uppercase px-3 py-1 rounded border ${
                      c.status === 'ACCEPTED' ? 'text-emerald-400 border-emerald-500/20 bg-emerald-500/10' :
                      c.status === 'REJECTED' ? 'text-red-400 border-red-500/20 bg-red-500/10' :
                      c.status === 'UNDER_REVIEW' ? 'text-blue-400 border-blue-500/20 bg-blue-500/10' :
                      'text-yellow-400 border-yellow-500/20 bg-yellow-500/10'
                    }`}>{c.status}</span>
                  </div>

                  <div className="bg-void border border-border/50 rounded-md p-4 mb-4">
                    <p className="text-sm font-mono text-text-muted leading-relaxed">{c.reason}</p>
                  </div>

                  {c.status === 'PENDING' || c.status === 'UNDER_REVIEW' ? (
                    <div className="flex gap-3">
                      <button
                        disabled={!!actionLoading}
                        onClick={() => handleContentionAction(c.id, 'ACCEPT')}
                        className="flex items-center gap-2 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 border border-emerald-500/30 px-4 py-2 rounded-md text-xs font-bold uppercase tracking-widest transition-all disabled:opacity-50"
                      >
                        <CheckCircle size={14} /> Accept
                      </button>
                      <button
                        disabled={!!actionLoading}
                        onClick={() => handleContentionAction(c.id, 'REJECT')}
                        className="flex items-center gap-2 bg-red-600/20 hover:bg-red-600/30 text-red-400 border border-red-500/30 px-4 py-2 rounded-md text-xs font-bold uppercase tracking-widest transition-all disabled:opacity-50"
                      >
                        <XCircle size={14} /> Reject
                      </button>
                    </div>
                  ) : null}
                </div>
              ))
            )}
          </div>
        )}

        {/* Mid Evals Tab */}
        {tab === 'mideval' && (
          <div className="space-y-4">
            {midEvals.length === 0 ? (
              <div className="bg-panel border border-dashed border-border rounded-lg p-16 text-center text-text-muted font-mono text-sm">
                No mid-evaluation submissions for this PS.
              </div>
            ) : (
              midEvals.map((m: any) => (
                <div key={m.id} className="bg-panel border border-border rounded-xl p-6">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <div className="font-bold">{m.iit}</div>
                      <span className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded border mt-1 inline-block ${m.status === 'SCORED' ? 'text-emerald-400 border-emerald-500/20 bg-emerald-500/10' : 'text-yellow-400 border-yellow-500/20 bg-yellow-500/10'}`}>{m.status}</span>
                    </div>
                    {m.midScore != null && (
                      <div className="text-center bg-yellow-500/10 border border-yellow-500/30 rounded px-4 py-2">
                        <div className="text-[10px] text-yellow-400/60 font-mono">Score</div>
                        <div className="text-yellow-400 font-bold text-xl">{m.midScore}<span className="text-sm">/100</span></div>
                      </div>
                    )}
                  </div>
                  <div className="bg-void border border-border/50 rounded p-3 text-sm font-mono text-text-muted">{m.approachOutline}</div>
                  {m.midFeedback && <div className="mt-2 text-xs font-mono text-blue-400 bg-blue-950/20 border border-blue-500/20 rounded p-2">Feedback: {m.midFeedback}</div>}
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
