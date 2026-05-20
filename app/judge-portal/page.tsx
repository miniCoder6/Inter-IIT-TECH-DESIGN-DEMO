'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { LayoutDashboard, FileText, AlertCircle, Edit, CheckCircle, Shield, Link as LinkIcon, LogOut, Code, Presentation, Users as UsersIcon, ChevronRight, BarChart3, Star } from 'lucide-react';
import Link from 'next/link';

export default function JudgePortal() {
  const router = useRouter();
  const [tab, setTab] = useState<'registrations' | 'submissions' | 'contentions' | 'mideval'>('submissions');
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [contentions, setContentions] = useState<any[]>([]);
  const [registrations, setRegistrations] = useState<any[]>([]);
  const [midEvals, setMidEvals] = useState<any[]>([]);
  const [ps, setPs] = useState<any>(null);
  const [me, setMe] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  
  // Modals state
  const [showScoreModal, setShowScoreModal] = useState(false);
  const [selectedSub, setSelectedSub] = useState<any>(null);
  const [scoreForm, setScoreForm] = useState({ score: '', feedback: '' });
  
  const [showContentionModal, setShowContentionModal] = useState(false);
  const [selectedContention, setSelectedContention] = useState<any>(null);
  const [contentionForm, setContentionForm] = useState({ action: 'ACCEPT', newScore: '', feedback: '' });
  
  const [submitLoading, setSubmitLoading] = useState(false);
  const [msg, setMsg] = useState('');

  // Mid-eval scoring modal
  const [showMidEvalModal, setShowMidEvalModal] = useState(false);
  const [selectedMidEval, setSelectedMidEval] = useState<any>(null);
  const [midEvalScoreForm, setMidEvalScoreForm] = useState({ midScore: '', midFeedback: '' });

  const fetchData = useCallback(async () => {
    try {
      const meRes = await fetch('/api/auth/me', { credentials: 'include' });
      if (!meRes.ok) { window.location.href = '/login'; return; }
      const meData = await meRes.json();
      if (meData.role !== 'JUDGE') { window.location.href = '/login'; return; }
      setMe(meData);

      const [psRes, subRes, contRes, regRes] = await Promise.all([
        fetch(`/api/problem-statements`, { credentials: 'include' }),
        fetch('/api/judge/submissions', { credentials: 'include' }),
        fetch('/api/contentions', { credentials: 'include' }),
        fetch('/api/judge/registrations', { credentials: 'include' })
      ]);

      if (psRes.ok) {
        const psList = await psRes.json();
        setPs(psList.find((p: any) => p.id === meData.psId));
      }
      
      if (subRes.ok) setSubmissions(await subRes.json());
      
      if (contRes.ok) {
        const allCont = await contRes.json();
        setContentions(allCont.filter((c: any) => c.psId === meData.psId && (c.status === 'ACCEPTED' || c.status === 'UNDER_REVIEW')));
      }

      if (regRes.ok) setRegistrations(await regRes.json());

      // Fetch mid-eval submissions
      const midEvalRes = await fetch('/api/mid-eval', { credentials: 'include' });
      if (midEvalRes.ok) setMidEvals(await midEvalRes.json());

    } catch {
      setMsg('Failed to load dashboard data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleScoreSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitLoading(true);
    setMsg('');

    try {
      const res = await fetch('/api/judge/submissions', {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ submissionId: selectedSub.id, score: parseInt(scoreForm.score), feedback: scoreForm.feedback })
      });

      if (res.ok) {
        setMsg('Score saved successfully! Leaderboard updated.');
        setShowScoreModal(false);
        fetchData();
      } else {
        setMsg('Failed to save score.');
      }
    } catch { setMsg('Network error.'); }
    finally { setSubmitLoading(false); }
  };

  const handleContentionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitLoading(true);
    setMsg('');

    try {
      const res = await fetch(`/api/judge/contentions/${selectedContention.id}`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(contentionForm)
      });

      if (res.ok) {
        setMsg('Contention graded successfully!');
        setShowContentionModal(false);
        fetchData();
      } else {
        setMsg('Failed to process contention.');
      }
    } catch { setMsg('Network error.'); }
    finally { setSubmitLoading(false); }
  };

  const logout = async () => {
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
    window.location.href = '/login';
  };

  if (loading) return <div className="min-h-screen bg-void flex items-center justify-center text-accent font-mono text-sm tracking-widest uppercase">Initializing Secure Link...</div>;

  const tabs: Array<{ id: 'submissions' | 'registrations' | 'mideval' | 'contentions'; label: string; icon: any }> = [
    { id: 'submissions', label: 'Evaluation Queue', icon: FileText },
    { id: 'registrations', label: 'Registered Teams', icon: UsersIcon },
    ...(ps?.domain === 'high-prep' ? [{ id: 'mideval' as const, label: 'Mid Evaluations', icon: BarChart3 }] : []),
    { id: 'contentions', label: 'Admin Alerts', icon: AlertCircle },
  ];

  return (
    <div className="min-h-screen bg-void flex text-text-primary">
      {/* Sidebar */}
      <aside className="w-64 bg-panel border-r border-border flex flex-col fixed left-0 top-0 bottom-0 z-40">
        <div className="p-6 border-b border-border bg-void">
          <div className="flex items-center gap-3">
            <Shield size={20} className="text-emerald-500" />
            <div>
              <div className="font-display text-base font-bold tracking-wide">EVALUATION DECK</div>
              <div className="font-mono text-[10px] text-emerald-500 tracking-widest uppercase mt-0.5">Judge Terminal</div>
            </div>
          </div>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          {tabs.map(t => (
            <button key={t.id} onClick={() => { setTab(t.id); setMsg(''); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-md text-sm font-medium transition-all ${tab === t.id ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30' : 'text-text-muted hover:text-text-primary hover:bg-surface border border-transparent'}`}>
              <t.icon size={16} className={t.id === 'contentions' && contentions.length > 0 ? 'text-red-400' : ''} /> 
              {t.label}
              {t.id === 'contentions' && contentions.length > 0 && (
                <span className="ml-auto bg-red-500 text-white text-[10px] px-2 py-0.5 rounded-full font-bold">{contentions.length}</span>
              )}
            </button>
          ))}
        </nav>
        <div className="p-4 border-t border-border bg-surface/30">
          <button onClick={logout} className="w-full flex items-center gap-3 px-4 py-3 rounded-md text-sm font-medium text-text-muted hover:text-red-400 hover:bg-red-500/10 transition-all">
            <LogOut size={16} /> Secure Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 ml-64 min-h-screen flex flex-col">
        {/* Prominent Header Header */}
        <header className="bg-panel border-b border-border px-10 py-8 relative overflow-hidden">
          <div className="absolute right-0 top-0 w-[400px] h-full bg-emerald-500/5 blur-[100px] pointer-events-none" />
          
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div>
              <div className="text-[10px] font-mono text-emerald-500 tracking-widest uppercase mb-3 flex items-center gap-2">
                <Shield size={12} /> Currently Assigned Problem Statement
              </div>
              <h1 className="font-display text-3xl md:text-4xl font-bold text-white tracking-wide leading-tight max-w-4xl">
                {ps?.title || 'No Assignment Found'}
              </h1>
              {ps && (
                <div className="flex items-center gap-4 mt-4 text-xs font-mono text-text-muted uppercase tracking-widest">
                  <span className="bg-surface px-2 py-1 rounded border border-border">{ps.domain}</span>
                  {ps.company && <span className="bg-emerald-950/30 text-emerald-400 border border-emerald-500/20 px-2 py-1 rounded">{ps.company}</span>}
                </div>
              )}
            </div>
          </div>
          <div className="flex items-center gap-4 mt-4">
            <span className="bg-emerald-600/20 text-emerald-400 border border-emerald-500/30 px-3 py-1 rounded text-[10px] font-bold uppercase tracking-widest inline-flex items-center gap-2">
              <Shield size={12} /> Encrypted Session
            </span>
          </div>
        </header>

        {/* Content Area */}
        <div className="p-10 flex-1">
          {msg && (
            <div className="mb-8 bg-emerald-950/40 border border-emerald-500/40 text-emerald-400 px-5 py-4 rounded-md font-mono text-sm flex items-center justify-between transition-all shadow-lg">
              <div className="flex items-center gap-3"><CheckCircle size={16} /> {msg}</div>
              <button onClick={() => setMsg('')} className="text-emerald-500/50 hover:text-emerald-400">✕</button>
            </div>
          )}

          {/* Submissions Tab */}
          {tab === 'submissions' && (
            <div>
              <div className="mb-8">
                <h2 className="font-display text-2xl font-bold mb-2">Evaluation Queue</h2>
                <p className="text-text-muted text-sm">Review final submissions, download assets, and provide structured scoring for your Problem Statement.</p>
              </div>

              {submissions.length === 0 ? (
                <div className="bg-panel border border-border rounded-lg p-16 text-center text-text-muted font-mono text-sm border-dashed">
                  <FileText size={32} className="mx-auto mb-4 opacity-20" />
                  No submissions have been finalized for this Problem Statement yet.
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-6">
                  {submissions.map(sub => (
                    <div key={sub.id} className="bg-panel border border-border rounded-xl p-6 flex flex-col xl:flex-row gap-8 hover:border-emerald-500/30 transition-all shadow-sm">
                      <div className="flex-1">
                        <div className="flex items-center gap-4 mb-4">
                          <span className="font-display font-bold text-2xl text-text-primary">{sub.iit}</span>
                          {sub.score !== null ? (
                            <span className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-3 py-1 rounded text-[10px] uppercase font-mono font-bold flex items-center gap-1.5">
                              <CheckCircle size={12} /> Evaluated
                            </span>
                          ) : (
                            <span className="bg-orange-500/10 border border-orange-500/20 text-orange-400 px-3 py-1 rounded text-[10px] uppercase font-mono font-bold flex items-center gap-1.5">
                              Pending Review
                            </span>
                          )}
                        </div>
                        
                        <div className="flex flex-wrap gap-3 mb-6">
                          {sub.repoUrl && (
                            <a href={sub.repoUrl} target="_blank" rel="noopener noreferrer" className="bg-void border border-border px-4 py-2 rounded-md flex items-center gap-2 text-xs font-mono text-text-muted hover:text-white hover:border-white/30 transition-colors">
                              <Code size={14} /> Repository Link
                            </a>
                          )}
                          {sub.presentationUrl && (
                            <a href={sub.presentationUrl} target="_blank" rel="noopener noreferrer" className="bg-void border border-border px-4 py-2 rounded-md flex items-center gap-2 text-xs font-mono text-text-muted hover:text-white hover:border-white/30 transition-colors">
                              <Presentation size={14} /> Presentation Deck
                            </a>
                          )}
                          {(sub.fileUrl || sub.fileHash) && (
                            <a href={`/api/download/${sub.id}`} target="_blank" rel="noopener noreferrer" className="bg-emerald-950/20 border border-emerald-500/30 px-4 py-2 rounded-md flex items-center gap-2 text-xs font-mono text-emerald-400 hover:text-emerald-300 hover:bg-emerald-500/10 transition-colors">
                              <LinkIcon size={14} /> Download Final Zip
                            </a>
                          )}
                        </div>

                        {sub.notes && (
                          <div className="bg-void border border-border/50 p-4 rounded-md text-sm font-mono text-text-secondary leading-relaxed mb-4">
                            <span className="text-[10px] text-text-muted uppercase tracking-widest block mb-2 font-bold">Team Release Notes:</span>
                            {sub.notes}
                          </div>
                        )}

                        <div className="text-[10px] text-text-muted font-mono uppercase tracking-widest flex items-center gap-2">
                          <CheckCircle size={10} /> Submitted: {new Date(sub.createdAt).toLocaleString()}
                        </div>
                      </div>
                      
                      <div className="w-full xl:w-72 bg-void border border-border rounded-xl p-6 flex flex-col justify-center items-center text-center shrink-0 shadow-inner">
                        {sub.score !== null ? (
                          <>
                            <div className="text-[10px] text-emerald-400 uppercase tracking-widest font-mono font-bold mb-2">Assigned Grade</div>
                            <div className="font-display text-5xl font-bold text-white mb-6 drop-shadow-lg">{sub.score} <span className="text-xl text-text-muted/50 font-medium">/ 100</span></div>
                            <button onClick={() => { setSelectedSub(sub); setScoreForm({ score: sub.score, feedback: sub.feedback || '' }); setShowScoreModal(true); }} className="btn-outline w-full text-xs py-2.5 flex items-center justify-center gap-2">
                              <Edit size={14} /> Modify Evaluation
                            </button>
                          </>
                        ) : (
                          <>
                            <div className="text-text-muted/30 mb-6"><AlertCircle size={48} className="mx-auto" /></div>
                            <button onClick={() => { setSelectedSub(sub); setScoreForm({ score: '', feedback: '' }); setShowScoreModal(true); }} className="w-full bg-emerald-600 hover:bg-emerald-500 text-white shadow-[0_0_15px_rgba(16,185,129,0.3)] px-5 py-3 rounded-md text-xs font-bold uppercase tracking-widest transition-all flex justify-center items-center gap-2">
                              <Edit size={16} /> Evaluate Team
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Registrations Tab */}
          {tab === 'registrations' && (
            <div>
              <div className="mb-8">
                <h2 className="font-display text-2xl font-bold mb-2">Registered Teams</h2>
                <p className="text-text-muted text-sm">View all contingents that have officially registered for your Problem Statement.</p>
              </div>

              {registrations.length === 0 ? (
                <div className="bg-panel border border-border rounded-lg p-16 text-center text-text-muted font-mono text-sm border-dashed">
                  <UsersIcon size={32} className="mx-auto mb-4 opacity-20" />
                  No teams have registered yet.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {registrations.map(reg => {
                    let members = [];
                    try { members = JSON.parse(reg.members); } catch {}
                    return (
                      <div key={reg.id} className="bg-panel border border-border rounded-xl p-6 hover:border-accent/30 transition-all">
                        <div className="flex items-center justify-between mb-4 pb-4 border-b border-border/50">
                          <h3 className="font-display text-xl font-bold text-text-primary">{reg.iit}</h3>
                          <span className="text-[10px] font-mono uppercase tracking-widest text-accent bg-accent/10 px-2 py-1 rounded">
                            {members.length} Members
                          </span>
                        </div>
                        <ul className="space-y-3">
                          {members.map((m: any, i: number) => (
                            <li key={i} className="flex items-start gap-3">
                              <div className="w-6 h-6 rounded-full bg-surface border border-border flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">
                                {m.name?.charAt(0) || '?'}
                              </div>
                              <div>
                                <div className="text-sm font-medium text-text-secondary">{m.name}</div>
                                <div className="text-[10px] text-text-muted font-mono truncate w-40">{m.email}</div>
                              </div>
                            </li>
                          ))}
                        </ul>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Contentions Tab */}
          {tab === 'contentions' && (
            <div>
               <div className="mb-8">
                <h2 className="font-display text-2xl font-bold mb-2 text-red-400 flex items-center gap-3">Admin Alerts / Contentions</h2>
                <p className="text-text-muted text-sm">Grade disputes or rule contentions that have been vetted and forwarded by the Admin Council for your final verdict.</p>
              </div>

              {contentions.length === 0 ? (
                <div className="bg-panel border border-border rounded-lg p-16 text-center text-text-muted font-mono text-sm border-dashed">
                  <AlertCircle size={32} className="mx-auto mb-4 opacity-20" />
                  No active admin alerts or contentions requiring your attention.
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-6">
                  {contentions.map(c => (
                    <div key={c.id} className="bg-panel border border-red-500/30 rounded-xl p-6 flex flex-col lg:flex-row gap-6 shadow-[0_0_15px_rgba(239,68,68,0.05)]">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-4">
                          <span className="font-bold text-2xl text-text-primary font-display">{c.iit}</span>
                          <span className="bg-red-500/10 border border-red-500/20 text-red-400 px-3 py-1 rounded text-[10px] uppercase font-mono font-bold flex items-center gap-1.5">
                            <Shield size={12} /> Priority Alert
                          </span>
                        </div>
                        <div className="bg-void border border-red-500/20 p-5 rounded-md text-sm font-mono text-red-100 leading-relaxed mb-4 shadow-inner">
                          <div className="text-[10px] text-red-400/70 font-bold uppercase tracking-widest mb-2 border-b border-red-500/20 pb-2">Contention Reason:</div>
                          {c.reason}
                        </div>
                        {c.evidenceUrl && (
                          <div className="bg-blue-900/10 border border-blue-500/20 px-4 py-2.5 rounded-md text-xs font-mono inline-flex items-center gap-3 mb-4">
                            <span className="text-blue-400 font-bold uppercase tracking-widest flex items-center gap-1.5"><LinkIcon size={12}/> Evidence Link:</span>
                            <a href={c.evidenceUrl} target="_blank" rel="noopener noreferrer" className="text-text-muted hover:text-white truncate max-w-md transition-colors">{c.evidenceUrl}</a>
                          </div>
                        )}
                        <div className="text-[10px] text-text-muted font-mono uppercase tracking-widest">
                          Filed: {new Date(c.createdAt).toLocaleString()}
                        </div>
                      </div>
                      
                      <div className="w-full lg:w-72 bg-void border border-border rounded-xl p-6 flex flex-col justify-center items-center shrink-0">
                        <AlertCircle size={32} className="text-red-500/30 mb-4" />
                        <h3 className="font-bold text-sm text-text-primary mb-2">Final Verdict Required</h3>
                        <p className="text-[10px] font-mono text-text-muted text-center mb-6">Review the contention details and provide a final grading adjustment if necessary.</p>
                        
                        <button onClick={() => { 
                          setSelectedContention(c); 
                          // Find existing sub score if available to prefill
                          const existingSub = submissions.find(s => s.iit === c.iit);
                          setContentionForm({ action: 'ACCEPT', newScore: existingSub?.score?.toString() || '', feedback: '' }); 
                          setShowContentionModal(true); 
                        }} className="w-full bg-red-600/20 hover:bg-red-600/30 text-red-400 border border-red-500/40 px-5 py-3 rounded-md text-xs font-bold uppercase tracking-widest transition-all flex justify-center items-center gap-2">
                          <CheckCircle size={16} /> Grade Contention
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Mid Evaluations Tab */}
          {tab === 'mideval' && (
            <div>
              <div className="mb-8">
                <h2 className="font-display text-2xl font-bold mb-2 flex items-center gap-3">
                  <BarChart3 size={22} className="text-blue-400" /> Mid Evaluation Queue
                  <span className="text-[10px] bg-blue-500/20 text-blue-400 border border-blue-500/30 px-2 py-0.5 rounded uppercase font-mono">High Prep Only</span>
                </h2>
                <p className="text-text-muted text-sm">Review and score mid-evaluation progress reports from participating teams.</p>
              </div>

              {midEvals.length === 0 ? (
                <div className="bg-panel border border-border rounded-lg p-16 text-center text-text-muted font-mono text-sm border-dashed">
                  <BarChart3 size={32} className="mx-auto mb-4 opacity-20" />
                  No mid-evaluation submissions received yet.
                </div>
              ) : (
                <div className="space-y-4">
                  {midEvals.map(m => (
                    <div key={m.id} className="bg-panel border border-border rounded-lg p-6 hover:border-blue-500/30 transition-colors">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <div className="font-bold text-lg">{m.iit}</div>
                          <span className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded border mt-1 inline-block ${m.status === 'SCORED' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-orange-500/10 text-orange-400 border-orange-500/20'}`}>{m.status}</span>
                        </div>
                        <div className="flex items-center gap-3">
                          {m.midScore !== null && m.midScore !== undefined && (
                            <div className="text-center bg-yellow-500/10 border border-yellow-500/30 rounded-md px-4 py-2">
                              <div className="text-[10px] font-mono text-yellow-400/70 uppercase tracking-widest">Score</div>
                              <div className="text-yellow-400 font-bold text-xl">{m.midScore}<span className="text-sm text-yellow-400/60">/100</span></div>
                            </div>
                          )}
                          <button onClick={() => { setSelectedMidEval(m); setMidEvalScoreForm({ midScore: m.midScore?.toString() || '', midFeedback: m.midFeedback || '' }); setShowMidEvalModal(true); }} className="bg-blue-600/20 hover:bg-blue-600/30 text-blue-400 border border-blue-500/30 px-5 py-2 rounded-md text-xs font-bold uppercase tracking-widest transition-all flex items-center gap-2">
                            <Star size={14} /> {m.midScore !== null ? 'Update Score' : 'Score Now'}
                          </button>
                        </div>
                      </div>

                      <div className="bg-void border border-border/50 p-4 rounded-md mb-3">
                        <div className="text-[10px] font-mono text-text-muted uppercase tracking-widest mb-2">Approach Outline</div>
                        <p className="text-sm text-text-secondary leading-relaxed">{m.approachOutline}</p>
                      </div>

                      <div className="grid grid-cols-2 gap-3 text-xs font-mono">
                        {m.progressDemo && <a href={m.progressDemo} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-blue-400 hover:underline bg-blue-950/20 border border-blue-500/20 rounded px-3 py-2"><LinkIcon size={12} /> Progress Demo</a>}
                        {m.repoUrl && <a href={m.repoUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-emerald-400 hover:underline bg-emerald-950/20 border border-emerald-500/20 rounded px-3 py-2"><Code size={12} /> Repository</a>}
                        {m.presentationUrl && <a href={m.presentationUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-purple-400 hover:underline bg-purple-950/20 border border-purple-500/20 rounded px-3 py-2"><Presentation size={12} /> Slides</a>}
                      </div>

                      {m.challenges && (
                        <div className="mt-3 bg-orange-950/10 border border-orange-500/20 rounded p-3 text-xs font-mono text-orange-300">
                          <span className="text-orange-400 font-bold">Challenges: </span>{m.challenges}
                        </div>
                      )}
                      {m.nextSteps && (
                        <div className="mt-2 bg-emerald-950/10 border border-emerald-500/20 rounded p-3 text-xs font-mono text-emerald-300">
                          <span className="text-emerald-400 font-bold">Next Steps: </span>{m.nextSteps}
                        </div>
                      )}

                      <div className="text-[10px] text-text-muted font-mono uppercase tracking-widest mt-3">
                        Submitted: {new Date(m.createdAt).toLocaleString()}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Mid-Eval Score Modal */}
      {showMidEvalModal && selectedMidEval && (
        <div className="fixed inset-0 bg-void/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-panel border border-border rounded-xl w-full max-w-md shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b border-border bg-void/50">
              <h2 className="font-display text-xl font-bold flex items-center gap-3"><Star size={20} className="text-blue-400" /> Score Mid-Eval: {selectedMidEval.iit}</h2>
              <button onClick={() => setShowMidEvalModal(false)} className="text-text-muted hover:text-white bg-surface p-1.5 rounded-md">✕</button>
            </div>
            <form onSubmit={async (e) => {
              e.preventDefault();
              setSubmitLoading(true);
              try {
                const res = await fetch(`/api/mid-eval/${selectedMidEval.id}`, {
                  method: 'PATCH', headers: { 'Content-Type': 'application/json' }, credentials: 'include',
                  body: JSON.stringify({ midScore: parseInt(midEvalScoreForm.midScore), midFeedback: midEvalScoreForm.midFeedback })
                });
                if (res.ok) {
                  setShowMidEvalModal(false);
                  setMsg(`Mid-eval scored for ${selectedMidEval.iit}: ${midEvalScoreForm.midScore}/100`);
                  fetchData();
                } else {
                  const d = await res.json();
                  setMsg(d.message || 'Failed to score mid-eval');
                }
              } catch { setMsg('Network error.'); }
              finally { setSubmitLoading(false); }
            }} className="p-6 space-y-5">
              <div>
                <label className="block font-mono text-[10px] text-blue-400 uppercase tracking-widest mb-1.5">Mid-Evaluation Score (0 – 100)</label>
                <input required type="number" min="0" max="100" value={midEvalScoreForm.midScore} onChange={e => setMidEvalScoreForm({...midEvalScoreForm, midScore: e.target.value})} className="w-full bg-void border border-blue-500/30 rounded-md px-4 py-3 text-5xl font-bold text-blue-400 text-center focus:outline-none focus:border-blue-500" />
              </div>
              <div>
                <label className="block font-mono text-[10px] text-text-muted uppercase tracking-widest mb-1.5">Judge Feedback</label>
                <textarea rows={4} placeholder="Technical feedback for this team's mid-eval..." value={midEvalScoreForm.midFeedback} onChange={e => setMidEvalScoreForm({...midEvalScoreForm, midFeedback: e.target.value})} className="w-full bg-void border border-blue-500/30 rounded-md px-4 py-2.5 text-sm focus:outline-none focus:border-blue-500 text-text-primary resize-none" />
              </div>
              <div className="flex gap-3">
                <button type="button" onClick={() => setShowMidEvalModal(false)} className="btn-outline flex-1 py-3 text-xs">Cancel</button>
                <button type="submit" disabled={submitLoading} className="flex-1 bg-blue-600 hover:bg-blue-500 text-white font-bold uppercase tracking-widest text-xs px-6 py-3 rounded-md transition-all disabled:opacity-50">
                  {submitLoading ? 'Saving...' : 'Publish Mid Score'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Evaluate Submission Modal */}
      {showScoreModal && selectedSub && (
        <div className="fixed inset-0 bg-void/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-panel border border-border rounded-xl w-full max-w-lg shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b border-border bg-void/50">
              <h2 className="font-display text-xl font-bold flex items-center gap-3"><Edit size={20} className="text-emerald-400" /> Evaluate {selectedSub.iit}</h2>
              <button onClick={() => setShowScoreModal(false)} className="text-text-muted hover:text-white transition-colors bg-surface p-1.5 rounded-md">✕</button>
            </div>
            <form onSubmit={handleScoreSubmit} className="p-6 space-y-6">
              
              <div className="bg-emerald-950/10 border border-emerald-500/30 p-5 rounded-xl flex items-center justify-between shadow-inner">
                <div>
                  <label className="block font-mono text-[10px] text-emerald-400 uppercase tracking-widest mb-1.5 font-bold">Total Score Limit (0-100)</label>
                  <div className="text-xs text-text-muted font-mono">Consolidated final metric</div>
                </div>
                <input required type="number" min="0" max="100" value={scoreForm.score} onChange={e => setScoreForm({ ...scoreForm, score: e.target.value })} className="bg-void border-2 border-emerald-500/50 rounded-lg px-4 py-3 text-2xl font-bold focus:outline-none focus:border-emerald-400 text-white w-28 text-center shadow-[0_0_15px_rgba(16,185,129,0.1)] transition-all" />
              </div>

              <div>
                <label className="block font-mono text-[10px] text-text-muted uppercase tracking-widest mb-2 font-bold">Qualitative Feedback</label>
                <textarea required rows={5} placeholder="Provide structured feedback detailing the strengths and weaknesses..." value={scoreForm.feedback} onChange={e => setScoreForm({ ...scoreForm, feedback: e.target.value })} className="w-full bg-void border border-border rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-emerald-500 text-text-primary resize-none font-mono transition-all"></textarea>
              </div>

              <div className="text-[10px] font-mono text-emerald-400/80 flex items-center gap-2 bg-emerald-500/10 p-3 rounded border border-emerald-500/20">
                <CheckCircle size={14} /> Saving this evaluation will instantly update the public leaderboard.
              </div>

              <div className="flex gap-4 pt-2">
                <button type="button" onClick={() => setShowScoreModal(false)} className="btn-outline flex-1 py-3 text-xs">Cancel</button>
                <button type="submit" disabled={submitLoading} className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white shadow-[0_0_15px_rgba(16,185,129,0.3)] font-bold uppercase tracking-widest text-xs px-6 py-3 rounded-md transition-all disabled:opacity-50">
                  {submitLoading ? 'Transmitting...' : 'Publish Score'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Grade Contention Modal */}
      {showContentionModal && selectedContention && (
        <div className="fixed inset-0 bg-void/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-panel border border-border rounded-xl w-full max-w-lg shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b border-border bg-void/50">
              <h2 className="font-display text-xl font-bold flex items-center gap-3"><AlertCircle size={20} className="text-red-400" /> Grade Contention</h2>
              <button onClick={() => setShowContentionModal(false)} className="text-text-muted hover:text-white transition-colors bg-surface p-1.5 rounded-md">✕</button>
            </div>
            <form onSubmit={handleContentionSubmit} className="p-6 space-y-6">
              
              <div className="bg-void border border-border/50 p-4 rounded-lg">
                <div className="text-sm font-bold text-text-primary mb-1">Team: {selectedContention.iit}</div>
                <div className="text-xs text-text-muted font-mono truncate">{selectedContention.reason}</div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <button type="button" onClick={() => setContentionForm({...contentionForm, action: 'ACCEPT'})} className={`py-4 rounded-lg font-mono text-xs uppercase tracking-widest font-bold border flex flex-col items-center gap-2 transition-all ${contentionForm.action === 'ACCEPT' ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400' : 'bg-void border-border text-text-muted hover:border-emerald-500/50'}`}>
                  <CheckCircle size={20} /> Allow Grade Change
                </button>
                <button type="button" onClick={() => setContentionForm({...contentionForm, action: 'REJECT'})} className={`py-4 rounded-lg font-mono text-xs uppercase tracking-widest font-bold border flex flex-col items-center gap-2 transition-all ${contentionForm.action === 'REJECT' ? 'bg-red-500/20 border-red-500 text-red-400' : 'bg-void border-border text-text-muted hover:border-red-500/50'}`}>
                  <Shield size={20} /> Reject Contention
                </button>
              </div>

              {contentionForm.action === 'ACCEPT' && (
                <div className="bg-emerald-950/10 border border-emerald-500/30 p-5 rounded-xl flex items-center justify-between shadow-inner animate-in fade-in zoom-in-95 duration-200">
                  <div>
                    <label className="block font-mono text-[10px] text-emerald-400 uppercase tracking-widest mb-1.5 font-bold">New Updated Score</label>
                    <div className="text-[10px] text-text-muted font-mono">Previous score will be overwritten</div>
                  </div>
                  <input required type="number" min="0" max="100" value={contentionForm.newScore} onChange={e => setContentionForm({ ...contentionForm, newScore: e.target.value })} className="bg-void border-2 border-emerald-500/50 rounded-lg px-4 py-3 text-2xl font-bold focus:outline-none focus:border-emerald-400 text-white w-28 text-center" />
                </div>
              )}

              <div>
                <label className="block font-mono text-[10px] text-text-muted uppercase tracking-widest mb-2 font-bold">Final Verdict Feedback (Optional)</label>
                <textarea rows={3} placeholder="Explain the reasoning for this verdict..." value={contentionForm.feedback} onChange={e => setContentionForm({ ...contentionForm, feedback: e.target.value })} className="w-full bg-void border border-border rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-accent text-text-primary resize-none font-mono transition-all"></textarea>
              </div>

              <div className="flex gap-4 pt-2">
                <button type="button" onClick={() => setShowContentionModal(false)} className="btn-outline flex-1 py-3 text-xs">Cancel</button>
                <button type="submit" disabled={submitLoading} className="flex-1 bg-accent hover:bg-accent/80 text-white font-bold uppercase tracking-widest text-xs px-6 py-3 rounded-md transition-all disabled:opacity-50">
                  {submitLoading ? 'Processing...' : 'Submit Verdict'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
