'use client';

import { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import { UploadCloud, CheckCircle, FileArchive, X, Server, HardDrive, Play, Pause, ArrowLeft, AlertTriangle, BarChart3, Send, Clock, Layers, Zap } from 'lucide-react';
import { useChunkedUpload } from '@/hooks/useChunkedUpload';

export default function SubmissionPortalPage() {
  const [user, setUser] = useState<any>(null);
  const [psList, setPsList] = useState<any[]>([]);
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [registrations, setRegistrations] = useState<any[]>([]);
  const [regLoading, setRegLoading] = useState(false);
  const [selectedPS, setSelectedPS] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [repoUrl, setRepoUrl] = useState('');
  const [presentationUrl, setPresentationUrl] = useState('');
  const [extraNotes, setExtraNotes] = useState('');
  const [submitInitTime, setSubmitInitTime] = useState<Date | null>(null);
  const [commitDone, setCommitDone] = useState(false);
  const [committing, setCommitting] = useState(false);

  // Real parallel chunked uploader
  const { state: upload, start: startUpload, pause: pauseUpload, resume: resumeUpload, cancel: cancelUpload } = useChunkedUpload();
  const uploadIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Mid-Eval state
  const [activeTab, setActiveTab] = useState<'final' | 'mideval'>('final');
  const [midEvals, setMidEvals] = useState<any[]>([]);
  const [midEvalLoading, setMidEvalLoading] = useState(false);
  const [midEvalMsg, setMidEvalMsg] = useState('');
  const [midEvalForm, setMidEvalForm] = useState({
    psId: '', approachOutline: '', progressDemo: '', challenges: '', nextSteps: '', repoUrl: '', presentationUrl: ''
  });

  // Helper to log UI interaction
  const logInteraction = (action: string, details?: string) => {
    fetch('/api/logs/client', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, details }),
      credentials: 'include'
    }).catch(() => {});
  };

  useEffect(() => {
    fetch('/api/auth/me', { credentials: 'include' })
      .then(r => { if (!r.ok) { window.location.href = '/login'; throw new Error(); } return r.json(); })
      .then(d => {
        if (d.role === 'JUDGE') { window.location.href = '/judge-portal'; return; }
        if (d.role !== 'CL' && d.role !== 'DCL') { window.location.href = '/login'; return; }
        setUser(d);
      })
      .catch(() => {});

    fetch('/api/problem-statements')
      .then(r => r.json())
      .then(d => setPsList(d))
      .catch(() => {});

    // Fetch existing submissions for this user
    fetch('/api/submissions', { credentials: 'include' })
      .then(r => r.json())
      .then(d => setSubmissions(d))
      .catch(() => {});

    // Fetch mid-eval submissions
    fetch('/api/mid-eval', { credentials: 'include' })
      .then(r => r.ok ? r.json() : [])
      .then(d => setMidEvals(d))
      .catch(() => {});
  }, []);

  useEffect(() => {
    // Restore any in-progress session from localStorage
    const session = localStorage.getItem('chunked_upload_session');
    if (session) {
      try {
        const { psId } = JSON.parse(session);
        if (psId) setSelectedPS(psId);
      } catch {}
    }
    return () => { if (uploadIntervalRef.current) clearInterval(uploadIntervalRef.current); };
  }, []);

  // Fetch team registrations when PS changes
  useEffect(() => {
    if (!selectedPS) { setRegistrations([]); return; }
    setRegLoading(true);
    fetch(`/api/registrations?psId=${selectedPS}`, { credentials: 'include' })
      .then(r => r.ok ? r.json() : [])
      .then(d => setRegistrations(d))
      .catch(() => setRegistrations([]))
      .finally(() => setRegLoading(false));
  }, [selectedPS]);

  const alreadySubmitted = submissions.some(sub => sub.psId === selectedPS);

  const isUploading = upload.status === 'uploading';
  const isPaused    = upload.status === 'paused';
  const isActive    = isUploading || isPaused || upload.status === 'finalizing';
  const uploadDone  = upload.status === 'done';

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      const selectedFile = e.target.files[0];
      setFile(selectedFile);
      setCommitDone(false);
      cancelUpload();
      logInteraction('FILE_SELECTED', `Selected ${selectedFile.name} (${(selectedFile.size / 1024 / 1024).toFixed(1)} MB)`);
    }
  };

  const handleStartUpload = () => {
    if (!file || !selectedPS) return;
    setSubmitInitTime(new Date());
    setCommitDone(false);
    logInteraction('UPLOAD_STARTED', `Chunked parallel upload started for PS: ${selectedPS}`);
    startUpload(file, selectedPS);
  };

  const handleCancel = () => {
    cancelUpload();
    setFile(null);
    setSubmitInitTime(null);
    setCommitDone(false);
  };

  const finalizeSubmission = async () => {
    if (!upload.fileUrl) return;
    setCommitting(true);
    logInteraction('FINAL_SUBMIT', `Committing submission for PS: ${selectedPS}`);
    try {
      const res = await fetch('/api/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          psId: selectedPS,
          fileUrl: upload.fileUrl,
          initTime: submitInitTime?.toISOString(),
          completeTime: new Date().toISOString(),
          repoUrl,
          presentationUrl,
          notes: extraNotes,
        }),
      });
      if (!res.ok) {
        const d = await res.json();
        alert(d.message || 'Submission failed');
        return;
      }
      setSubmissions(prev => [...prev, { psId: selectedPS }]);
      setCommitDone(true);
    } catch {
      alert('Network error during submission.');
    } finally {
      setCommitting(false);
    }
  };



  if (!user) return (<div className="min-h-screen bg-void flex items-center justify-center"><div className="w-6 h-6 border-2 border-accent/30 border-t-accent rounded-full animate-spin" /></div>);

  const inputCls = 'w-full bg-emerald-950/20 border border-emerald-500/30 rounded-md px-4 py-2.5 text-text-primary font-mono text-sm focus:outline-none focus:border-emerald-500 disabled:opacity-50';
  const inputBlue = 'w-full bg-blue-950/20 border border-blue-500/30 rounded-md px-4 py-2.5 text-text-primary font-mono text-sm focus:outline-none focus:border-blue-500';

  const handleMidEvalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMidEvalLoading(true);
    setMidEvalMsg('');
    try {
      const res = await fetch('/api/mid-eval', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        credentials: 'include', body: JSON.stringify(midEvalForm)
      });
      const data = await res.json();
      if (res.ok) {
        setMidEvalMsg('Mid-evaluation submitted successfully!');
        setMidEvals(prev => [...prev.filter(m => m.psId !== midEvalForm.psId), data]);
      } else {
        setMidEvalMsg(data.message || 'Submission failed.');
      }
    } catch {
      setMidEvalMsg('Network error. Please try again.');
    } finally {
      setMidEvalLoading(false);
    }
  };

  const highPrepPSes = psList.filter(ps => ps.domain === 'high-prep');
  const selectedMidEvalPS = highPrepPSes.find(ps => ps.id === midEvalForm.psId);
  const midEvalDeadlinePassed = selectedMidEvalPS?.midEvalDeadline && new Date() > new Date(selectedMidEvalPS.midEvalDeadline);
  const existingMidEval = midEvals.find(m => m.psId === midEvalForm.psId);

  return (
    <div className="min-h-screen bg-void pt-10 pb-20 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(16,185,129,0.05)_0%,transparent_60%)] pointer-events-none" />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 relative z-10">
        
        {/* Back Button */}
        <div className="mb-8">
          <Link href="/contingent-portal" onClick={() => logInteraction('NAVIGATED_BACK', 'Clicked Back to Dashboard')} className="inline-flex items-center gap-2 text-text-muted hover:text-accent font-mono text-xs uppercase tracking-widest transition-colors">
            <ArrowLeft size={14} /> Back to Dashboard
          </Link>
        </div>

        <div className="text-center mb-8">
          <h1 className="font-display text-4xl md:text-5xl font-bold text-emerald-400 mb-4 tracking-widest uppercase">Submit Your Entries</h1>
          <p className="text-text-muted text-sm max-w-2xl mx-auto uppercase tracking-wider font-mono">
            Parallel Chunked Upload · 5 MB chunks · 4 concurrent streams · Logged in as {user.username}
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex border-b border-emerald-500/20 mb-6">
          <button onClick={() => setActiveTab('final')} className={`flex items-center gap-2 px-6 py-3 text-sm font-bold font-display transition-all border-b-2 ${activeTab === 'final' ? 'border-emerald-500 text-emerald-400' : 'border-transparent text-text-muted hover:text-text-primary'}`}>
            <UploadCloud size={16} /> Final Submission
          </button>
          {highPrepPSes.length > 0 && (
            <button onClick={() => setActiveTab('mideval')} className={`flex items-center gap-2 px-6 py-3 text-sm font-bold font-display transition-all border-b-2 ${activeTab === 'mideval' ? 'border-blue-500 text-blue-400' : 'border-transparent text-text-muted hover:text-text-primary'}`}>
              <BarChart3 size={16} /> Mid Evaluation
              <span className="text-[9px] bg-blue-500/20 text-blue-400 border border-blue-500/30 px-1.5 py-0.5 rounded uppercase tracking-widest">High Prep</span>
            </button>
          )}
        </div>

        {/* Mid Evaluation Form */}
        {activeTab === 'mideval' && (
          <div className="bg-panel/50 backdrop-blur-md border border-blue-500/20 rounded-xl p-8 shadow-2xl shadow-blue-900/10 mb-8">
            <h2 className="font-display text-2xl font-bold text-blue-400 mb-2 tracking-wide">Mid Evaluation Submission</h2>
            <p className="text-text-muted text-sm font-mono mb-6">Submit your progress report, demo link, and approach for the mid-evaluation checkpoint. Judges will score this independently of the final submission.</p>

            {existingMidEval && (
              <div className="mb-6 bg-emerald-950/30 border border-emerald-500/30 rounded-md p-4 flex items-start gap-3">
                <CheckCircle size={16} className="text-emerald-400 flex-shrink-0 mt-0.5" />
                <div>
                  <div className="text-emerald-400 font-bold text-sm">Mid-Eval Already Submitted</div>
                  <div className="text-text-muted text-xs font-mono mt-1">
                    Status: <span className={`font-bold uppercase ${existingMidEval.status === 'SCORED' ? 'text-yellow-400' : 'text-orange-400'}`}>{existingMidEval.status}</span>
                    {existingMidEval.midScore !== null && existingMidEval.midScore !== undefined && (
                      <> · Score: <span className="text-yellow-400 font-bold">{existingMidEval.midScore}/100</span></>
                    )}
                    {existingMidEval.midFeedback && <div className="mt-1 text-text-muted">Feedback: {existingMidEval.midFeedback}</div>}
                  </div>
                  <div className="text-[10px] text-text-muted font-mono mt-1">You may resubmit before the deadline to update your progress report.</div>
                </div>
              </div>
            )}

            <form onSubmit={handleMidEvalSubmit} className="space-y-5">
              <div>
                <label className="block text-text-muted text-[10px] font-mono uppercase tracking-widest mb-1.5">Problem Statement (High Prep Only)</label>
                <select required value={midEvalForm.psId} onChange={e => setMidEvalForm({...midEvalForm, psId: e.target.value})} className={inputBlue}>
                  <option value="" disabled>Select your High Prep PS...</option>
                  {highPrepPSes.map(ps => (
                    <option key={ps.id} value={ps.id}>
                      {ps.title} {ps.midEvalDeadline ? `(Due: ${new Date(ps.midEvalDeadline).toLocaleString()})` : '(No deadline set)'}
                    </option>
                  ))}
                </select>
              </div>

              {midEvalDeadlinePassed ? (
                <div className="bg-red-950/30 border border-red-500/30 p-4 rounded text-center">
                  <Clock className="mx-auto text-red-400 mb-2" size={24} />
                  <div className="text-red-400 text-sm font-bold uppercase tracking-widest">Deadline Passed</div>
                  <div className="text-red-400/70 text-xs font-mono mt-1">Mid-evaluation for this PS is no longer open.</div>
                </div>
              ) : (
                <>
                  <div>
                    <label className="block text-text-muted text-[10px] font-mono uppercase tracking-widest mb-1.5">Approach Outline *</label>
                    <textarea required rows={4} placeholder="Describe your technical approach, methodology, and how you understand the problem..." value={midEvalForm.approachOutline} onChange={e => setMidEvalForm({...midEvalForm, approachOutline: e.target.value})} className={inputBlue + ' resize-none'} />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-text-muted text-[10px] font-mono uppercase tracking-widest mb-1.5">Progress Demo URL</label>
                      <input type="url" placeholder="https://youtube.com/... or demo link" value={midEvalForm.progressDemo} onChange={e => setMidEvalForm({...midEvalForm, progressDemo: e.target.value})} className={inputBlue} />
                    </div>
                    <div>
                      <label className="block text-text-muted text-[10px] font-mono uppercase tracking-widest mb-1.5">Repository URL (Current State)</label>
                      <input type="url" placeholder="https://github.com/..." value={midEvalForm.repoUrl} onChange={e => setMidEvalForm({...midEvalForm, repoUrl: e.target.value})} className={inputBlue} />
                    </div>
                    <div>
                      <label className="block text-text-muted text-[10px] font-mono uppercase tracking-widest mb-1.5">Slide Deck / Presentation URL</label>
                      <input type="url" placeholder="https://slides.google.com/..." value={midEvalForm.presentationUrl} onChange={e => setMidEvalForm({...midEvalForm, presentationUrl: e.target.value})} className={inputBlue} />
                    </div>
                  </div>
                  <div>
                    <label className="block text-text-muted text-[10px] font-mono uppercase tracking-widest mb-1.5">Challenges Faced</label>
                    <textarea rows={3} placeholder="What blockers, technical limitations, or knowledge gaps have you encountered?" value={midEvalForm.challenges} onChange={e => setMidEvalForm({...midEvalForm, challenges: e.target.value})} className={inputBlue + ' resize-none'} />
                  </div>
                  <div>
                    <label className="block text-text-muted text-[10px] font-mono uppercase tracking-widest mb-1.5">Next Steps / Roadmap</label>
                    <textarea rows={3} placeholder="What are your concrete next steps to complete the solution before final submission?" value={midEvalForm.nextSteps} onChange={e => setMidEvalForm({...midEvalForm, nextSteps: e.target.value})} className={inputBlue + ' resize-none'} />
                  </div>

                  {midEvalMsg && (
                    <div className={`p-3 rounded-md text-sm font-mono border ${midEvalMsg.includes('success') ? 'bg-emerald-950/30 border-emerald-500/30 text-emerald-400' : 'bg-red-950/30 border-red-500/30 text-red-400'}`}>
                      {midEvalMsg}
                    </div>
                  )}

                  <button type="submit" disabled={midEvalLoading || !midEvalForm.psId} className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold uppercase tracking-widest text-sm px-6 py-4 rounded-md transition-all flex items-center justify-center gap-2 disabled:opacity-50">
                    {midEvalLoading ? 'Submitting...' : <><Send size={16} /> {existingMidEval ? 'Update Mid Evaluation' : 'Submit Mid Evaluation'}</>}
                  </button>
                </>
              )}
            </form>
          </div>
        )}

        {activeTab === 'final' && (
        <div className="bg-panel/50 backdrop-blur-md border border-emerald-500/20 rounded-xl p-8 shadow-2xl shadow-emerald-900/10">
          {/* PS Selection */}
          <div className="mb-8">
            <label className="block text-text-muted text-[10px] font-mono uppercase tracking-widest mb-2">Select Problem Statement</label>
            <select disabled={upload.status !== 'idle'} value={selectedPS} onChange={e => setSelectedPS(e.target.value)}
              className="w-full bg-void border border-emerald-500/30 rounded-md px-4 py-3 text-text-primary font-mono text-sm focus:outline-none focus:border-emerald-500 disabled:opacity-50">
              <option value="" disabled>Choose a problem statement...</option>
              {psList.map(ps => <option key={ps.id} value={ps.id}>{ps.title} ({ps.domain})</option>)}
            </select>
            {psList.length === 0 && <p className="text-amber-400/70 text-xs font-mono mt-2">No problem statements available. Admin must deploy them first.</p>}
          </div>

          {/* Team Members Preview */}
          {selectedPS && (
            <div className="mb-8">
              <div className="flex items-center gap-2 mb-3">
                <div className="h-px flex-1 bg-emerald-500/20" />
                <span className="text-[10px] font-mono text-emerald-400/70 uppercase tracking-widest">Registered Team Members</span>
                <div className="h-px flex-1 bg-emerald-500/20" />
              </div>
              {regLoading ? (
                <div className="flex justify-center py-4"><div className="w-5 h-5 border-2 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin" /></div>
              ) : registrations.length > 0 ? (
                <div className="bg-void border border-emerald-500/20 rounded-lg overflow-hidden">
                  <div className="px-4 py-2 border-b border-emerald-500/10 flex items-center justify-between">
                    <span className="text-xs font-mono text-emerald-400/80">{registrations[0]?.iit || user?.username?.replace('_CL','').replace('_DCL','')}</span>
                    <span className="text-[10px] font-mono text-text-muted">{registrations.reduce((acc, r) => acc + (Array.isArray(r.members) ? r.members.length : 0), 0)} members registered</span>
                  </div>
                  <div className="divide-y divide-emerald-500/10">
                    {registrations.map((reg: any, ri: number) => {
                      const members = Array.isArray(reg.members) ? reg.members : (typeof reg.members === 'string' ? JSON.parse(reg.members || '[]') : []);
                      return members.map((m: any, mi: number) => (
                        <div key={`${ri}-${mi}`} className="flex items-center gap-4 px-4 py-2.5">
                          <div className="w-7 h-7 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center flex-shrink-0">
                            <span className="text-[10px] font-bold text-emerald-400">{(m.name || m.fullName || '?').charAt(0).toUpperCase()}</span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="font-bold text-sm truncate">{m.name || m.fullName || 'Unknown'}</div>
                            <div className="text-[10px] font-mono text-text-muted truncate">{m.email || '—'} {m.phone ? `· ${m.phone}` : ''}</div>
                          </div>
                          {m.role && <span className="text-[9px] font-mono uppercase px-2 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded flex-shrink-0">{m.role}</span>}
                        </div>
                      ));
                    })}
                  </div>
                </div>
              ) : (
                <div className="bg-amber-950/20 border border-amber-500/20 rounded-lg px-4 py-3 flex items-center gap-3">
                  <AlertTriangle size={14} className="text-amber-400 flex-shrink-0" />
                  <span className="text-amber-400/80 text-xs font-mono">No team registered for this PS yet. Please register your team via the PS Registration portal before submitting.</span>
                </div>
              )}
            </div>
          )}

          {/* Already Submitted Warning */}
          {alreadySubmitted && selectedPS && upload.status === 'idle' && (
            <div className="mb-8 flex items-start gap-3 p-4 bg-amber-950/30 border border-amber-500/40 rounded-md">
              <AlertTriangle className="text-amber-500 flex-shrink-0 mt-0.5" size={18} />
              <div>
                <h4 className="text-amber-500 font-bold text-sm mb-1">Submission Locked</h4>
                <p className="text-amber-500/80 text-xs font-mono leading-relaxed">Your contingent has already submitted a file for this Problem Statement. Only one submission is permitted. Please contact the Admin if you need to revoke and resubmit.</p>
              </div>
            </div>
          )}

          {/* Metadata */}
          <div className={`grid grid-cols-1 md:grid-cols-2 gap-4 mb-8 bg-void border border-emerald-900/30 rounded-md p-5 transition-opacity ${alreadySubmitted ? 'opacity-50 pointer-events-none' : ''}`}>
            <div className="md:col-span-2"><h3 className="text-emerald-400 font-mono text-xs uppercase tracking-widest mb-3">Submission Metadata</h3></div>
            <div>
              <label className="block text-text-muted text-[10px] font-mono uppercase tracking-widest mb-1.5">GitHub Repository URL</label>
              <input disabled={upload.status !== 'idle' || alreadySubmitted} type="url" value={repoUrl} onChange={e => setRepoUrl(e.target.value)} placeholder="https://github.com/..." className={inputCls} />
            </div>
            <div>
              <label className="block text-text-muted text-[10px] font-mono uppercase tracking-widest mb-1.5">Presentation URL</label>
              <input disabled={upload.status !== 'idle' || alreadySubmitted} type="url" value={presentationUrl} onChange={e => setPresentationUrl(e.target.value)} placeholder="https://..." className={inputCls} />
            </div>
            <div className="md:col-span-2">
              <label className="block text-text-muted text-[10px] font-mono uppercase tracking-widest mb-1.5">Notes / Setup Instructions</label>
              <textarea disabled={upload.status !== 'idle' || alreadySubmitted} value={extraNotes} onChange={e => setExtraNotes(e.target.value)} placeholder="Instructions for judges..." rows={2} className={inputCls + ' resize-none'} />
            </div>
          </div>

          {/* ── UPLOAD BOX ── */}
          {!alreadySubmitted && (
            <div className="border border-dashed border-emerald-500/30 bg-emerald-950/10 rounded-xl p-8">

              {/* File picker */}
              {upload.status === 'idle' && !file && (
                <div className="text-center py-10">
                  <div className="w-20 h-20 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mx-auto mb-5">
                    <UploadCloud size={36} className="text-emerald-500/60" />
                  </div>
                  <h3 className="text-text-primary font-bold text-xl mb-2">Drop Your Submission File</h3>
                  <p className="text-text-muted text-sm mb-2 max-w-md mx-auto font-mono">
                    Any format · up to 100 GB · split into 5 MB chunks · 4 parallel streams
                  </p>
                  <div className="flex items-center justify-center gap-3 mb-8 text-[10px] font-mono text-emerald-500/60">
                    <span className="flex items-center gap-1"><Layers size={9} /> 5 MB chunks</span>
                    <span>·</span>
                    <span className="flex items-center gap-1"><Zap size={9} /> 4 parallel streams</span>
                    <span>·</span>
                    <span>Auto-retry on failure</span>
                  </div>
                  <label className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold uppercase tracking-widest text-sm px-7 py-3.5 rounded-xl cursor-pointer transition-all">
                    <UploadCloud size={16} /> Browse Files
                    <input type="file" className="hidden" onChange={handleFileChange} />
                  </label>
                </div>
              )}

              {/* File selected, not yet uploading */}
              {file && upload.status === 'idle' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between px-4 py-3 bg-void border border-emerald-900/40 rounded-xl">
                    <div className="flex items-center gap-3 overflow-hidden">
                      <FileArchive size={16} className="text-emerald-500 flex-shrink-0" />
                      <div className="min-w-0">
                        <div className="text-sm font-bold truncate">{file.name}</div>
                        <div className="text-[10px] font-mono text-text-muted">
                          {(file.size / 1024 / 1024 / 1024 >= 1)
                            ? `${(file.size / 1024 / 1024 / 1024).toFixed(2)} GB`
                            : `${(file.size / 1024 / 1024).toFixed(1)} MB`
                          } · {Math.ceil(file.size / (5 * 1024 * 1024))} chunks @ 5 MB
                        </div>
                      </div>
                    </div>
                    <button onClick={handleCancel} className="text-text-muted hover:text-red-400 transition-colors p-1">
                      <X size={14} />
                    </button>
                  </div>
                  <button onClick={handleStartUpload} disabled={!selectedPS}
                    className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold uppercase tracking-widest py-4 rounded-xl transition-all flex items-center justify-center gap-2 text-sm">
                    <Server size={16} /> Begin Parallel Upload
                  </button>
                  {!selectedPS && <p className="text-amber-400/70 text-xs font-mono text-center">Select a Problem Statement above first</p>}
                </div>
              )}

              {/* Uploading / paused / finalizing */}
              {(isActive || uploadDone) && (
                <div className="space-y-5">
                  {/* File name bar */}
                  <div className="flex items-center gap-3 px-4 py-3 bg-void border border-emerald-900/40 rounded-xl overflow-hidden">
                    <FileArchive size={14} className="text-emerald-500 flex-shrink-0" />
                    <span className="text-sm font-mono text-text-secondary truncate flex-1">{file?.name}</span>
                    <span className="text-[10px] font-mono text-emerald-400/60 flex-shrink-0">
                      {upload.chunksDone}/{upload.chunksTotal} chunks
                    </span>
                  </div>

                  {/* Big progress number */}
                  <div className="flex items-end justify-between font-mono">
                    <div className="text-emerald-400 text-4xl font-black">{upload.progress.toFixed(1)}%</div>
                    <div className="text-right">
                      <div className="text-text-muted text-xs">
                        {upload.status === 'finalizing' ? 'Assembling…' :
                         upload.status === 'paused'     ? '⏸ Paused' :
                         upload.status === 'done'       ? '✓ Complete' :
                         upload.etaSeconds > 60
                           ? `${Math.floor(upload.etaSeconds / 60)}m ${Math.floor(upload.etaSeconds % 60)}s remaining`
                           : `${Math.ceil(upload.etaSeconds)}s remaining`}
                      </div>
                      <div className="text-emerald-400/60 text-[10px]">
                        {upload.chunksActive > 0 ? `${upload.chunksActive} streams active` : ''}
                      </div>
                    </div>
                  </div>

                  {/* Progress bar */}
                  <div className="w-full h-2.5 bg-void rounded-full overflow-hidden border border-emerald-900/30">
                    <div
                      className="h-full rounded-full transition-all duration-200 relative"
                      style={{ width: `${upload.progress}%`, background: 'linear-gradient(90deg, #059669, #34d399)' }}
                    >
                      {isUploading && <div className="absolute inset-0 bg-white/10 animate-pulse rounded-full" />}
                    </div>
                  </div>

                  {/* Stats grid */}
                  <div className="grid grid-cols-4 gap-3 font-mono">
                    {[
                      { label: 'Uploaded', val: upload.uploadedBytes >= 1024*1024*1024 ? `${(upload.uploadedBytes/1024/1024/1024).toFixed(2)} GB` : `${(upload.uploadedBytes/1024/1024).toFixed(1)} MB` },
                      { label: 'Speed',    val: upload.speedMBps > 0 ? `${upload.speedMBps.toFixed(1)} MB/s` : '—' },
                      { label: 'Total',    val: file ? (file.size>=1073741824 ? `${(file.size/1024/1024/1024).toFixed(2)} GB` : `${(file.size/1024/1024).toFixed(1)} MB`) : '—' },
                      { label: 'Chunks',   val: `${upload.chunksDone}/${upload.chunksTotal}` },
                    ].map((s, i) => (
                      <div key={s.label} className={`text-center py-3 px-2 bg-void/60 rounded-xl border border-emerald-900/20 ${i > 0 ? '' : ''}`}>
                        <div className="text-[9px] text-text-muted uppercase tracking-widest mb-1">{s.label}</div>
                        <div className="text-emerald-400 font-bold text-sm tabular-nums">{s.val}</div>
                      </div>
                    ))}
                  </div>

                  {/* Action buttons */}
                  <div className="flex gap-3">
                    {isUploading && (
                      <>
                        <button onClick={pauseUpload}
                          className="flex-1 bg-emerald-600/80 hover:bg-emerald-500/80 text-white font-bold uppercase tracking-widest py-3.5 rounded-xl transition-all flex items-center justify-center gap-2 border border-emerald-500/40">
                          <Pause size={15} /> Pause
                        </button>
                        <button onClick={handleCancel}
                          className="border border-red-500/40 hover:bg-red-500/10 text-red-400 font-bold uppercase tracking-widest py-3.5 px-5 rounded-xl transition-all">
                          Cancel
                        </button>
                      </>
                    )}
                    {isPaused && (
                      <>
                        <button onClick={resumeUpload}
                          className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold uppercase tracking-widest py-3.5 rounded-xl transition-all flex items-center justify-center gap-2">
                          <Play size={15} /> Resume
                        </button>
                        <button onClick={handleCancel}
                          className="border border-red-500/40 hover:bg-red-500/10 text-red-400 font-bold uppercase tracking-widest py-3.5 px-5 rounded-xl transition-all">
                          Cancel
                        </button>
                      </>
                    )}
                    {upload.status === 'finalizing' && (
                      <button disabled className="flex-1 bg-emerald-700/40 text-white font-bold uppercase tracking-widest py-3.5 rounded-xl flex items-center justify-center gap-3 border border-emerald-500/30 cursor-wait">
                        <div className="w-4 h-4 border-2 border-emerald-400/30 border-t-emerald-400 rounded-full animate-spin" />
                        Assembling file on server…
                      </button>
                    )}
                    {uploadDone && !commitDone && (
                      <div className="flex flex-col gap-3 w-full">
                        <div className="flex items-center gap-3 p-3.5 bg-emerald-950/40 border border-emerald-500/40 rounded-xl text-emerald-400">
                          <CheckCircle size={18} />
                          <span className="text-sm font-bold">Upload complete — confirm your submission below</span>
                        </div>
                        <button onClick={finalizeSubmission} disabled={committing}
                          className="w-full bg-accent hover:bg-accent/80 text-void font-bold uppercase tracking-widest py-4 rounded-xl transition-all flex items-center justify-center gap-2 shadow-[0_0_24px_rgba(232,197,71,0.25)] disabled:opacity-60">
                          {committing ? <><div className="w-4 h-4 border-2 border-void/30 border-t-void rounded-full animate-spin" /> Committing…</> : 'Confirm Final Submission'}
                        </button>
                      </div>
                    )}
                    {uploadDone && commitDone && (
                      <div className="flex-1 flex flex-col gap-3">
                        <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-bold uppercase tracking-widest py-4 rounded-xl flex items-center justify-center gap-2">
                          <CheckCircle size={18} /> Submission Confirmed
                        </div>
                        <div className="bg-void border border-emerald-900/40 p-4 rounded-xl font-mono text-xs space-y-2">
                          <div className="text-emerald-500 font-bold uppercase tracking-widest border-b border-emerald-900/30 pb-2 flex items-center gap-2"><HardDrive size={11} /> Audit Log</div>
                          <div className="flex justify-between text-text-secondary"><span>Upload started:</span><span className="text-white">{submitInitTime?.toISOString()}</span></div>
                          <div className="flex justify-between text-text-secondary"><span>Committed at:</span><span className="text-white">{new Date().toISOString()}</span></div>
                          {upload.fileUrl && <div className="flex justify-between text-text-secondary"><span>File path:</span><span className="text-emerald-400 truncate max-w-[200px]">{upload.fileUrl}</span></div>}
                        </div>
                        <button onClick={handleCancel} className="w-full border border-emerald-500/30 hover:bg-emerald-500/10 text-emerald-400 font-bold uppercase tracking-widest py-3 rounded-xl transition-all text-xs">Submit Another PS</button>
                      </div>
                    )}
                  </div>

                  {/* Error display */}
                  {upload.status === 'error' && (
                    <div className="flex items-start gap-3 p-4 bg-red-950/30 border border-red-500/30 rounded-xl">
                      <AlertTriangle size={16} className="text-red-400 flex-shrink-0 mt-0.5" />
                      <div>
                        <div className="text-red-400 font-bold text-sm">Upload Failed</div>
                        <div className="text-red-400/70 text-xs font-mono mt-1">{upload.error}</div>
                        <button onClick={handleCancel} className="mt-2 text-red-400 text-xs font-mono underline">Reset and try again</button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          <div className="mt-5 flex items-start gap-3 bg-emerald-950/20 border border-emerald-900/30 p-4 rounded-xl">
            <Zap size={14} className="text-emerald-500 mt-0.5 flex-shrink-0" />
            <div className="text-[10px] font-mono text-emerald-500/60 leading-relaxed">
              Files split into 5 MB chunks · 4 parallel upload streams · automatic retry on failure · penalty timestamp recorded at initiation
            </div>
          </div>
        </div>
        )}
      </div>
    </div>
  );
}
