'use client';

import { useState, useEffect, useRef } from 'react';

import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, AlertCircle, Clock, CheckCircle, XCircle, MessageSquare, Upload, Send, Shield, Zap, Eye } from 'lucide-react';

export default function PSContentionPage({ params }: { params: { psId: string } }) {
  const { psId } = params;

  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [ps, setPs] = useState<any>(null);
  const [contentions, setContentions] = useState<any[]>([]);
  const [myContention, setMyContention] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ reason: '', evidenceUrl: '' });
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const init = async () => {
      try {
        const meRes = await fetch('/api/auth/me', { credentials: 'include' });
        if (!meRes.ok) { router.push('/login'); return; }
        const meData = await meRes.json();
        if (!['CL', 'DCL', 'ADMIN', 'JUDGE'].includes(meData.role)) { router.push('/login'); return; }
        setUser(meData);

        const [psRes, contRes] = await Promise.all([
          fetch(`/api/problem-statements/${psId}`),
          fetch('/api/contentions', { credentials: 'include' })
        ]);

        if (psRes.ok) setPs(await psRes.json());
        if (contRes.ok) {
          const all = await contRes.json();
          const psConts = all.filter((c: any) => c.psId === psId);
          setContentions(psConts);
          const iit = meData.username.replace('_CL', '').replace('_DCL', '');
          setMyContention(psConts.find((c: any) => c.iit === iit) || null);
        }
      } catch {
        setMsg({ type: 'error', text: 'Failed to load data.' });
      } finally {
        setLoading(false);
      }
    };
    init();

    // WebSocket for real-time updates
    const connectWS = () => {
      try {
        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        const ws = new WebSocket(`${protocol}//${window.location.host}/api/ws/contention`);
        wsRef.current = ws;
        ws.onmessage = (e) => {
          try {
            const data = JSON.parse(e.data);
            if (data.type === 'CONTENTION_UPDATE' && data.psId === psId) {
              setContentions(prev => {
                const idx = prev.findIndex(c => c.id === data.contention.id);
                if (idx >= 0) { const next = [...prev]; next[idx] = data.contention; return next; }
                return [...prev, data.contention];
              });
            }
          } catch {}
        };
        ws.onclose = () => {
          reconnectRef.current = setTimeout(connectWS, 3000);
        };
      } catch {}
    };
    connectWS();

    return () => {
      wsRef.current?.close();
      if (reconnectRef.current) clearTimeout(reconnectRef.current);
    };
  }, [psId, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.reason.trim()) return;
    setSubmitting(true);
    setMsg(null);
    try {
      const res = await fetch('/api/contentions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ psId, reason: form.reason, evidenceUrl: form.evidenceUrl }),
      });
      const data = await res.json();
      if (res.ok) {
        setMyContention(data);
        setContentions(prev => [...prev.filter(c => c.id !== data.id), data]);
        setMsg({ type: 'success', text: 'Contention submitted. Judges have been notified.' });
        setForm({ reason: '', evidenceUrl: '' });
      } else {
        setMsg({ type: 'error', text: data.message || 'Submission failed.' });
      }
    } catch {
      setMsg({ type: 'error', text: 'Network error. Please try again.' });
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const map: Record<string, { bg: string; text: string; label: string }> = {
      PENDING: { bg: 'bg-yellow-500/10', text: 'text-yellow-400', label: 'Pending Review' },
      UNDER_REVIEW: { bg: 'bg-blue-500/10', text: 'text-blue-400', label: 'Under Review' },
      ACCEPTED: { bg: 'bg-emerald-500/10', text: 'text-emerald-400', label: 'Accepted' },
      REJECTED: { bg: 'bg-red-500/10', text: 'text-red-400', label: 'Rejected' },
    };
    const s = map[status] || map.PENDING;
    return <span className={`inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-widest px-2.5 py-1 rounded border border-current/20 ${s.bg} ${s.text}`}>{s.label}</span>;
  };

  if (loading) return (
    <div className="min-h-screen bg-void flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin" />
    </div>
  );

  const isCL = user?.role === 'CL' || user?.role === 'DCL';

  return (
    <div className="min-h-screen bg-void text-text-primary">
      {/* Ambient */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-red-500/5 blur-[120px] rounded-full" />
      </div>

      <div className="max-w-4xl mx-auto px-6 py-12 relative z-10">
        {/* Back */}
        <Link href="/contention" className="inline-flex items-center gap-2 text-text-muted hover:text-accent font-mono text-xs uppercase tracking-widest transition-colors mb-8">
          <ArrowLeft size={14} /> All Contentions
        </Link>

        {/* PS Header */}
        <div className="bg-panel border border-red-500/20 rounded-xl p-6 mb-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="text-[10px] font-mono text-red-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                <Zap size={10} /> Live Contention Room · {psId.slice(0, 8)}...
              </div>
              <h1 className="font-display text-2xl font-bold mb-1">{ps?.title || 'Problem Statement'}</h1>
              {ps?.company && <div className="text-text-muted text-sm">{ps.company}</div>}
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-emerald-400 font-mono text-[10px] uppercase tracking-widest">Live</span>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-4 text-center">
            <div className="bg-void border border-border rounded-md p-3">
              <div className="text-2xl font-bold font-mono text-red-400">{contentions.length}</div>
              <div className="text-[10px] font-mono text-text-muted uppercase tracking-widest">Total Raised</div>
            </div>
            <div className="bg-void border border-border rounded-md p-3">
              <div className="text-2xl font-bold font-mono text-yellow-400">{contentions.filter(c => c.status === 'PENDING' || c.status === 'UNDER_REVIEW').length}</div>
              <div className="text-[10px] font-mono text-text-muted uppercase tracking-widest">Pending</div>
            </div>
            <div className="bg-void border border-border rounded-md p-3">
              <div className="text-2xl font-bold font-mono text-emerald-400">{contentions.filter(c => c.status === 'ACCEPTED').length}</div>
              <div className="text-[10px] font-mono text-text-muted uppercase tracking-widest">Accepted</div>
            </div>
          </div>
        </div>

        {/* My Contention Status */}
        {myContention && (
          <div className={`mb-8 rounded-xl p-6 border ${myContention.status === 'ACCEPTED' ? 'bg-emerald-950/30 border-emerald-500/30' : myContention.status === 'REJECTED' ? 'bg-red-950/30 border-red-500/30' : 'bg-blue-950/20 border-blue-500/20'}`}>
            <div className="flex items-center justify-between mb-3">
              <div className="font-bold text-sm flex items-center gap-2">
                <Shield size={14} /> Your Contention
              </div>
              {getStatusBadge(myContention.status)}
            </div>
            <p className="text-sm text-text-muted font-mono leading-relaxed">{myContention.reason}</p>
            {myContention.status === 'REJECTED' && (
              <div className="mt-3 bg-red-950/30 border border-red-500/20 rounded p-3 text-xs text-red-400 font-mono">
                Your contention was reviewed and rejected by the judging panel.
              </div>
            )}
            {myContention.status === 'ACCEPTED' && (
              <div className="mt-3 bg-emerald-950/30 border border-emerald-500/20 rounded p-3 text-xs text-emerald-400 font-mono">
                ✓ Your contention was accepted. Score may be updated by the admin.
              </div>
            )}
          </div>
        )}

        {/* Submit Form — only for CL/DCL who haven't submitted yet, before deadline */}
        {isCL && !myContention && ps?.contentionDeadline && new Date() <= new Date(ps.contentionDeadline) && (
          <div className="bg-panel border border-border rounded-xl p-6 mb-8">
            <h2 className="font-display text-lg font-bold mb-4 flex items-center gap-3">
              <AlertCircle size={18} className="text-red-400" /> Raise a Contention
            </h2>
            <p className="text-text-muted text-sm font-mono mb-5 leading-relaxed">
              If you believe your team&apos;s score is incorrect, provide a detailed justification with evidence. All contentions are reviewed by the judging panel and admin.
            </p>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-[10px] font-mono text-text-muted uppercase tracking-widest mb-1.5">Reason & Justification *</label>
                <textarea
                  required rows={5}
                  value={form.reason}
                  onChange={e => setForm({ ...form, reason: e.target.value })}
                  placeholder="Clearly state why you believe the score is incorrect. Reference specific criteria from the rulebook..."
                  className="w-full bg-void border border-border rounded-md px-4 py-3 text-sm font-mono text-text-primary focus:outline-none focus:border-red-500/50 resize-none transition-colors"
                />
              </div>
              <div>
                <label className="block text-[10px] font-mono text-text-muted uppercase tracking-widest mb-1.5">Evidence URL (Optional)</label>
                <input
                  type="url"
                  value={form.evidenceUrl}
                  onChange={e => setForm({ ...form, evidenceUrl: e.target.value })}
                  placeholder="https://drive.google.com/... or any public link"
                  className="w-full bg-void border border-border rounded-md px-4 py-2.5 text-sm font-mono text-text-primary focus:outline-none focus:border-red-500/50 transition-colors"
                />
              </div>

              {msg && (
                <div className={`p-3 rounded-md text-sm font-mono border ${msg.type === 'success' ? 'bg-emerald-950/30 border-emerald-500/30 text-emerald-400' : 'bg-red-950/30 border-red-500/30 text-red-400'}`}>
                  {msg.text}
                </div>
              )}

              <button type="submit" disabled={submitting} className="w-full bg-red-600 hover:bg-red-500 text-white font-bold uppercase tracking-widest text-sm px-6 py-4 rounded-md transition-all flex items-center justify-center gap-2 disabled:opacity-50">
                {submitting ? 'Submitting...' : <><Send size={16} /> Submit Contention</>}
              </button>
            </form>
          </div>
        )}

        {/* Contention Deadline Passed */}
        {isCL && !myContention && ps?.contentionDeadline && new Date() > new Date(ps.contentionDeadline) && (
          <div className="bg-red-950/20 border border-red-500/20 rounded-xl p-6 mb-8 text-center">
            <Clock size={24} className="mx-auto text-red-400 mb-2" />
            <div className="text-red-400 font-bold text-sm uppercase tracking-widest">Contention Deadline Passed</div>
            <div className="text-text-muted text-xs font-mono mt-1">The window for raising contentions for this PS has closed.</div>
          </div>
        )}

        {/* All Contentions List — shown to admin/judge */}
        {(user?.role === 'ADMIN' || user?.role === 'JUDGE') && (
          <div>
            <h2 className="font-display text-lg font-bold mb-4 flex items-center gap-2">
              <Eye size={18} className="text-emerald-400" /> All Contentions for this PS
            </h2>
            {contentions.length === 0 ? (
              <div className="bg-panel border border-dashed border-border rounded-lg p-12 text-center text-text-muted font-mono text-sm">
                No contentions raised for this problem statement.
              </div>
            ) : (
              <div className="space-y-4">
                {contentions.map(c => (
                  <div key={c.id} className="bg-panel border border-border rounded-lg p-5 hover:border-red-500/30 transition-colors">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <div className="font-bold">{c.iit}</div>
                        <div className="text-[10px] font-mono text-text-muted uppercase tracking-widest mt-0.5">{new Date(c.createdAt).toLocaleString()}</div>
                      </div>
                      {getStatusBadge(c.status)}
                    </div>
                    <p className="text-sm text-text-muted font-mono leading-relaxed">{c.reason}</p>
                    {c.evidenceUrl && (
                      <a href={c.evidenceUrl} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-2 text-blue-400 text-xs hover:underline font-mono">
                        <Upload size={12} /> View Evidence
                      </a>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
