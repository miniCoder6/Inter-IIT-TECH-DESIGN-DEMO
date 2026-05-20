'use client';

import { useState, useEffect, useCallback } from 'react';
import { AlertCircle, FileText, Send, Clock, CheckCircle, XCircle, Shield, Home, Link as LinkIcon, Trophy, BarChart3, ChevronRight, Medal, RefreshCw } from 'lucide-react';
import Link from 'next/link';

export default function ContentionPortal() {
  const [user, setUser] = useState<any>(null);
  const [psList, setPsList] = useState<any[]>([]);
  const [contentions, setContentions] = useState<any[]>([]);
  const [leaderboard, setLeaderboard] = useState<{problemStatements: any[], leaderboard: any[]}>({ problemStatements: [], leaderboard: [] });
  const [loading, setLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [error, setError] = useState('');
  const [tab, setTab] = useState<'contention' | 'leaderboard'>('leaderboard');
  const [lbMode, setLbMode] = useState<'OVERALL' | 'MATRIX' | 'PS'>('OVERALL');
  const [selectedPsId, setSelectedPsId] = useState<string>('');
  const [form, setForm] = useState({ psId: '', reason: '', evidenceUrl: '' });

  const fetchData = useCallback(async () => {
    try {
      const [meRes, psRes, contRes, lbRes] = await Promise.all([
        fetch('/api/auth/me', { credentials: 'include' }),
        fetch('/api/problem-statements', { credentials: 'include' }),
        fetch('/api/contentions', { credentials: 'include' }),
        fetch('/api/leaderboard', { credentials: 'include' }),
      ]);

      if (!meRes.ok) { window.location.href = '/login'; return; }
      const me = await meRes.json();
      if (me.role === 'JUDGE') { window.location.href = '/judge-portal'; return; }
      if (me.role !== 'CL' && me.role !== 'DCL') { window.location.href = '/login'; return; }
      setUser(me);

      if (psRes.ok) setPsList(await psRes.json());
      if (contRes.ok) setContentions(await contRes.json());
      if (lbRes.ok) {
        const lbData = await lbRes.json();
        setLeaderboard(lbData);
        if (lbData.problemStatements?.length > 0) setSelectedPsId(lbData.problemStatements[0].id);
      }
    } catch {
      setError('Failed to load data. Please refresh.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
    const interval = setInterval(() => {
      Promise.all([
        fetch('/api/contentions', { credentials: 'include' }).then(r => r.ok && r.json()),
        fetch('/api/leaderboard', { credentials: 'include' }).then(r => r.ok && r.json()),
      ]).then(([contData, lbData]) => {
        if (contData) setContentions(contData);
        if (lbData) setLeaderboard(lbData);
      });
    }, 15000);
    return () => clearInterval(interval);
  }, [fetchData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitLoading(true);
    try {
      const res = await fetch('/api/contentions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });
      const data = await res.json();
      if (res.ok) {
        setForm({ psId: '', reason: '', evidenceUrl: '' });
        fetchData();
      } else {
        setError(data.message || 'Failed to submit contention');
      }
    } catch {
      setError('Network error submitting contention');
    } finally {
      setSubmitLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'PENDING': return <span className="bg-orange-500/10 border border-orange-500/20 text-orange-400 px-2 py-0.5 rounded text-[10px] uppercase flex items-center gap-1"><Clock size={12} /> Pending</span>;
      case 'UNDER_REVIEW': return <span className="bg-blue-500/10 border border-blue-500/20 text-blue-400 px-2 py-0.5 rounded text-[10px] uppercase flex items-center gap-1"><Shield size={12} /> Under Review</span>;
      case 'ACCEPTED': return <span className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded text-[10px] uppercase flex items-center gap-1"><CheckCircle size={12} /> Accepted</span>;
      case 'REJECTED': return <span className="bg-red-500/10 border border-red-500/20 text-red-400 px-2 py-0.5 rounded text-[10px] uppercase flex items-center gap-1"><XCircle size={12} /> Rejected</span>;
      default: return <span className="bg-gray-500/10 border border-gray-500/20 text-gray-400 px-2 py-0.5 rounded text-[10px] uppercase">{status}</span>;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-void flex flex-col items-center justify-center text-accent">
        <div className="w-8 h-8 border-2 border-accent/30 border-t-accent rounded-full animate-spin mb-4" />
        <div className="font-mono text-xs uppercase tracking-widest">Initializing Secure Link...</div>
      </div>
    );
  }

  const selectedPS = psList.find(p => p.id === form.psId);
  const isDeadlinePassed = selectedPS && selectedPS.contentionDeadline && new Date() > new Date(selectedPS.contentionDeadline);

  // Derive leaderboard display
  let displayedRows = [...leaderboard.leaderboard];
  if (lbMode === 'PS' && selectedPsId) {
    displayedRows = displayedRows.sort((a, b) => (b.scores[selectedPsId] || 0) - (a.scores[selectedPsId] || 0));
  } else {
    displayedRows = displayedRows.sort((a, b) => b.total - a.total);
  }

  const userIIT = user?.username?.replace('_CL', '').replace('_DCL', '');

  return (
    <div className="min-h-screen bg-void text-text-primary relative overflow-hidden">
      <div className="absolute top-0 right-0 w-[700px] h-[700px] bg-red-600/5 rounded-full blur-[120px] pointer-events-none -translate-y-1/2 translate-x-1/3"></div>

      {/* Header */}
      <div className="bg-panel border-b border-border px-6 py-4 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-4">
          <Link href="/contingent-portal" className="text-text-muted hover:text-accent transition-colors font-mono text-xs uppercase tracking-widest flex items-center gap-2">
            <Home size={14} /> Dashboard
          </Link>
          <span className="text-border">|</span>
          <div className="font-display text-sm font-bold">Contention &amp; Leaderboard Portal</div>
          <span className="bg-red-500/10 text-red-400 border border-red-500/20 text-[9px] font-mono uppercase tracking-widest px-2 py-0.5 rounded">Live Ops</span>
        </div>
        <div className="flex items-center gap-2 font-mono text-xs text-text-muted">
          <Shield size={12} className="text-emerald-500" /> {user?.username}
        </div>
      </div>

      {/* Tab Switch */}
      <div className="border-b border-border bg-void/60 sticky top-[61px] z-40">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex">
            <button onClick={() => setTab('leaderboard')} className={`flex items-center gap-2 px-5 py-3 text-sm font-bold font-display transition-all border-b-2 ${tab === 'leaderboard' ? 'border-yellow-500 text-yellow-400' : 'border-transparent text-text-muted hover:text-text-primary'}`}>
              <Trophy size={16} /> Live Leaderboard
            </button>
            <button onClick={() => setTab('contention')} className={`flex items-center gap-2 px-5 py-3 text-sm font-bold font-display transition-all border-b-2 relative ${tab === 'contention' ? 'border-red-500 text-red-400' : 'border-transparent text-text-muted hover:text-text-primary'}`}>
              <AlertCircle size={16} /> File Contention
              {contentions.filter(c => c.status === 'PENDING' || c.status === 'UNDER_REVIEW').length > 0 && (
                <span className="bg-red-500 text-white text-[9px] px-1.5 py-0.5 rounded-full">
                  {contentions.filter(c => c.status === 'PENDING' || c.status === 'UNDER_REVIEW').length}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8 relative z-10">

        {/* =================== LEADERBOARD TAB =================== */}
        {tab === 'leaderboard' && (
          <div>
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
              <div>
                <h1 className="font-display text-3xl font-bold flex items-center gap-3 mb-1">
                  <Trophy className="text-yellow-500" size={28} /> Inter IIT Tech Meet — Live Standings
                </h1>
                <p className="text-text-muted text-sm font-mono">Real-time scores. All rankings reflect finalized evaluations.</p>
              </div>
              <button onClick={fetchData} className="btn-outline text-xs flex items-center gap-2 px-4 py-2">
                <RefreshCw size={12} /> Refresh
              </button>
            </div>

            {/* View Controls */}
            <div className="bg-panel border border-border rounded-lg p-4 flex flex-col md:flex-row md:items-center gap-4 mb-6">
              <div className="flex bg-void border border-border rounded p-1">
                <button onClick={() => setLbMode('OVERALL')} className={`px-4 py-2 text-xs font-mono uppercase tracking-widest rounded transition-all ${lbMode === 'OVERALL' ? 'bg-emerald-600/20 text-emerald-400 font-bold' : 'text-text-muted hover:text-text-primary'}`}>Overall</button>
                <button onClick={() => setLbMode('MATRIX')} className={`px-4 py-2 text-xs font-mono uppercase tracking-widest rounded transition-all ${lbMode === 'MATRIX' ? 'bg-blue-600/20 text-blue-400 font-bold' : 'text-text-muted hover:text-text-primary'}`}>Matrix View</button>
                <button onClick={() => setLbMode('PS')} className={`px-4 py-2 text-xs font-mono uppercase tracking-widest rounded transition-all ${lbMode === 'PS' ? 'bg-orange-600/20 text-orange-400 font-bold' : 'text-text-muted hover:text-text-primary'}`}>PS-Wise</button>
              </div>

              {lbMode === 'PS' && (
                <select value={selectedPsId} onChange={e => setSelectedPsId(e.target.value)} className="bg-void border border-border rounded px-4 py-2 text-sm focus:outline-none focus:border-accent font-mono text-text-primary min-w-[280px]">
                  {leaderboard.problemStatements.map(ps => (
                    <option key={ps.id} value={ps.id}>{ps.title} ({ps.domain})</option>
                  ))}
                </select>
              )}
            </div>

            <div className="bg-panel border border-border rounded-lg overflow-hidden shadow-2xl">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-void border-b border-border">
                    <tr>
                      <th className="px-6 py-4 text-left font-mono text-[10px] uppercase tracking-widest text-text-muted w-24">Rank</th>
                      <th className="px-6 py-4 text-left font-mono text-[10px] uppercase tracking-widest text-text-muted">Contingent</th>

                      {lbMode === 'OVERALL' && (
                        <th className="px-6 py-4 text-right font-mono text-[10px] uppercase tracking-widest text-emerald-400">Total Points</th>
                      )}
                      {lbMode === 'PS' && (
                        <>
                          <th className="px-6 py-4 text-right font-mono text-[10px] uppercase tracking-widest text-orange-400">PS Score</th>
                          <th className="px-6 py-4 text-right font-mono text-[10px] uppercase tracking-widest text-text-muted">Total Pts</th>
                        </>
                      )}
                      {lbMode === 'MATRIX' && leaderboard.problemStatements.map(ps => (
                        <th key={ps.id} className="px-4 py-4 text-right font-mono text-[9px] uppercase tracking-widest text-text-muted min-w-[120px]">
                          <div className="truncate max-w-[110px]" title={ps.title}>{ps.title}</div>
                          <div className="text-[8px] text-accent/60">{ps.domain}</div>
                        </th>
                      ))}
                      {lbMode === 'MATRIX' && (
                        <th className="px-6 py-4 text-right font-mono text-[10px] uppercase tracking-widest text-emerald-400 bg-emerald-950/20">Total</th>
                      )}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/40">
                    {displayedRows.length === 0 ? (
                      <tr>
                        <td colSpan={10} className="px-6 py-16 text-center font-mono text-sm text-text-muted">
                          No scores finalized yet. Check back after the judging period.
                        </td>
                      </tr>
                    ) : displayedRows.map((row, idx) => {
                      const rank = idx + 1;
                      const isMe = row.iit === userIIT;
                      const rankColor = rank === 1 ? 'text-yellow-400' : rank === 2 ? 'text-gray-300' : rank === 3 ? 'text-amber-600' : 'text-text-muted';
                      return (
                        <tr key={row.iit} className={`hover:bg-surface/40 transition-colors ${isMe ? 'bg-accent/5 border-l-2 border-l-accent' : ''}`}>
                          <td className="px-6 py-4 font-mono font-bold text-lg">
                            <span className={rankColor}>#{rank}</span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="font-bold text-base flex items-center gap-2">
                              {row.iit}
                              {isMe && <span className="text-[9px] font-mono bg-accent/20 text-accent px-1.5 py-0.5 rounded uppercase tracking-widest">You</span>}
                              {rank === 1 && <Trophy size={14} className="text-yellow-500" />}
                              {rank === 2 && <Medal size={14} className="text-gray-300" />}
                              {rank === 3 && <Medal size={14} className="text-amber-600" />}
                            </div>
                          </td>
                          {lbMode === 'OVERALL' && (
                            <td className="px-6 py-4 text-right font-bold text-emerald-400 text-xl">{row.total}</td>
                          )}
                          {lbMode === 'PS' && (
                            <>
                              <td className="px-6 py-4 text-right font-bold text-orange-400 text-xl bg-orange-950/10">{row.scores[selectedPsId] || 0}</td>
                              <td className="px-6 py-4 text-right text-text-muted font-mono">{row.total}</td>
                            </>
                          )}
                          {lbMode === 'MATRIX' && leaderboard.problemStatements.map(ps => (
                            <td key={ps.id} className="px-4 py-4 text-right font-mono text-text-secondary">
                              {row.scores[ps.id] !== undefined ? (
                                <span className={row.scores[ps.id] > 0 ? 'text-blue-400 font-bold' : 'text-text-muted'}>{row.scores[ps.id]}</span>
                              ) : (
                                <span className="text-text-muted/30">—</span>
                              )}
                            </td>
                          ))}
                          {lbMode === 'MATRIX' && (
                            <td className="px-6 py-4 text-right font-bold text-emerald-400 bg-emerald-950/20">{row.total}</td>
                          )}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="mt-4 text-center text-[10px] font-mono text-text-muted flex items-center justify-center gap-2">
              <Shield size={11} className="text-emerald-500" /> Auto-refreshes every 15 seconds. Scores are locked once Judge finalizes evaluation.
            </div>
          </div>
        )}

        {/* =================== CONTENTION TAB =================== */}
        {tab === 'contention' && (
          <div>
            <header className="mb-10">
              <h1 className="font-display text-3xl font-bold mb-2 flex items-center gap-3">
                <AlertCircle size={26} className="text-red-400" /> File a Contention
                <span className="text-[10px] font-mono uppercase tracking-widest bg-red-500/10 text-red-400 border border-red-500/20 px-2 py-1 rounded">Formal Dispute</span>
              </h1>
              <p className="text-text-muted text-sm font-mono max-w-2xl">
                Submit formal disputes regarding scoring or rule violations. All contentions are logged, reviewed by Judges, and final verdicts are binding. Unjustified contentions may result in score penalties.
              </p>
            </header>

            <div className="grid md:grid-cols-5 gap-8">
              {/* Submission Form */}
              <div className="md:col-span-2">
                <div className="bg-panel border border-border rounded-lg p-6 relative overflow-hidden group hover:border-red-500/30 transition-colors">
                  <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-red-500 to-orange-500 opacity-50 group-hover:opacity-100 transition-opacity"></div>
                  <h2 className="font-display text-lg font-bold mb-6 flex items-center gap-2"><AlertCircle size={18} className="text-red-400" /> New Contention</h2>

                  <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                      <label className="block text-text-muted text-[10px] font-mono uppercase tracking-widest mb-1.5">Problem Statement</label>
                      <select
                        required
                        value={form.psId}
                        onChange={e => setForm({ ...form, psId: e.target.value })}
                        className="w-full bg-void border border-border rounded-md px-3 py-2 text-sm focus:outline-none focus:border-accent text-text-primary"
                      >
                        <option value="" disabled>Select a Problem Statement...</option>
                        {psList.map(ps => (
                          <option key={ps.id} value={ps.id}>
                            {ps.title} {ps.contentionDeadline ? `(Due: ${new Date(ps.contentionDeadline).toLocaleString()})` : ''}
                          </option>
                        ))}
                      </select>
                    </div>

                    {isDeadlinePassed ? (
                      <div className="bg-red-950/30 border border-red-500/30 p-4 rounded text-center">
                        <XCircle className="mx-auto text-red-400 mb-2" size={24} />
                        <div className="text-red-400 text-sm font-bold uppercase tracking-widest">Deadline Passed</div>
                        <div className="text-red-400/70 text-xs font-mono mt-1">Contentions for this PS are no longer accepted.</div>
                      </div>
                    ) : (
                      <>
                        <div>
                          <label className="block text-text-muted text-[10px] font-mono uppercase tracking-widest mb-1.5 flex items-center gap-1"><LinkIcon size={12} /> Evidence URL (Optional)</label>
                          <input
                            type="url"
                            placeholder="https://drive.google.com/..."
                            value={form.evidenceUrl}
                            onChange={e => setForm({ ...form, evidenceUrl: e.target.value })}
                            className="w-full bg-void border border-border rounded-md px-3 py-2 text-sm focus:outline-none focus:border-accent text-text-primary"
                          />
                        </div>
                        <div>
                          <label className="block text-text-muted text-[10px] font-mono uppercase tracking-widest mb-1.5">Detailed Reason</label>
                          <textarea
                            required
                            rows={6}
                            placeholder="Provide detailed justification and rulebook references..."
                            value={form.reason}
                            onChange={e => setForm({ ...form, reason: e.target.value })}
                            className="w-full bg-void border border-border rounded-md px-3 py-2 text-sm focus:outline-none focus:border-accent text-text-primary resize-none"
                          ></textarea>
                        </div>

                        {error && (
                          <div className="text-red-400 text-xs font-mono bg-red-950/30 border border-red-500/30 p-2 rounded">{error}</div>
                        )}

                        <button
                          type="submit"
                          disabled={submitLoading || !form.psId}
                          className="w-full bg-red-600 hover:bg-red-500 text-white font-bold uppercase tracking-widest text-xs px-6 py-3 rounded-md transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                        >
                          {submitLoading ? 'Transmitting...' : <><Send size={14} /> Submit Contention</>}
                        </button>
                      </>
                    )}
                  </form>
                </div>
              </div>

              {/* Live Queue */}
              <div className="md:col-span-3">
                <h2 className="font-display text-xl font-bold mb-4 flex items-center gap-2"><FileText size={18} className="text-accent" /> Your Live Queue</h2>

                {contentions.length === 0 ? (
                  <div className="bg-panel border border-dashed border-border rounded-lg p-12 text-center text-text-muted font-mono text-sm">
                    No active contentions filed.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {contentions.map(c => {
                      const ps = psList.find(p => p.id === c.psId);
                      return (
                        <div key={c.id} className="bg-panel border border-border rounded-lg p-5 hover:border-accent/30 transition-colors">
                          <div className="flex items-start justify-between mb-2">
                            <div className="font-bold text-sm text-text-primary flex items-center gap-2">
                              <FileText size={14} className="text-accent" />
                              {ps?.title || 'Unknown PS'}
                            </div>
                            {getStatusBadge(c.status)}
                          </div>
                          <p className="text-sm text-text-muted font-mono leading-relaxed bg-void border border-border/50 p-3 rounded mt-3">{c.reason}</p>
                          {c.evidenceUrl && (
                            <div className="mt-3 bg-blue-900/10 border border-blue-500/20 px-3 py-2 rounded text-xs font-mono inline-flex items-center gap-2">
                              <span className="text-blue-400 font-bold uppercase tracking-widest">Evidence:</span>
                              <a href={c.evidenceUrl} target="_blank" rel="noopener noreferrer" className="text-text-muted hover:text-white truncate max-w-[200px] sm:max-w-xs">{c.evidenceUrl}</a>
                            </div>
                          )}
                          <div className="text-[10px] text-text-muted font-mono uppercase tracking-widest mt-4">
                            Filed: {new Date(c.createdAt).toLocaleString()}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
