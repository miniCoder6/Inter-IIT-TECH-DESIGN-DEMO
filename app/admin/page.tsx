'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import {
  LayoutDashboard, FileText, Upload, BarChart2, AlertCircle,
  Download, Plus, LogOut, Shield, Trash2, Edit, Activity, Key, Search, Filter, Server, CheckCircle, Users as UsersIcon, File as FileIcon,
  XCircle, Clock, MapPin, Phone, Mail, Calendar, Home, Image as ImageIcon, X, Settings
} from 'lucide-react';

const DOMAINS = [
  { value: 'high-prep', label: 'High Prep' },
  { value: 'mid-prep', label: 'Mid Prep' },
  { value: 'low-prep', label: 'Low Prep' },
  { value: 'no-prep', label: 'No Prep' },
  { value: 'research', label: 'Research & Innovation' },
];

export default function AdminPage() {
  const router = useRouter();
  const [tab, setTab] = useState<'dashboard' | 'ps' | 'users' | 'contingents' | 'contentions' | 'logs' | 'mideval' | 'settings'>('dashboard');
  const [psList, setPsList] = useState<any[]>([]);
  const [usersList, setUsersList] = useState<any[]>([]);
  const [logsList, setLogsList] = useState<any[]>([]);
  const [contentions, setContentions] = useState<any[]>([]);
  const [contingentDetails, setContingentDetails] = useState<any[]>([]);
  const [timelineSettings, setTimelineSettings] = useState<any[]>([]);
  const [showAddPS, setShowAddPS] = useState(false);
  const [showEditPS, setShowEditPS] = useState(false);
  const [showAddUser, setShowAddUser] = useState(false);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');
  
  const [psForm, setPsForm] = useState({ title: '', company: '', domain: 'high-prep', description: '', maxTeamSize: 4, regDeadline: '', subDeadline: '', contentionDeadline: '', midEvalDeadline: '', judgeUsername: '', judgePassword: '', pdfUrl: '', coverImageUrl: '' });
  const [editPsForm, setEditPsForm] = useState({ id: '', title: '', domain: '', regDeadline: '', subDeadline: '', contentionDeadline: '', midEvalDeadline: '', maxTeamSize: 4, pdfUrl: '', coverImageUrl: '' });
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [analyticsPS, setAnalyticsPS] = useState<any>(null);
  const [analyticsData, setAnalyticsData] = useState<any>(null);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);
  const [midEvals, setMidEvals] = useState<any[]>([]);

  // Upload state
  const [psPdf, setPsPdf] = useState<globalThis.File | null>(null);
  const [coverImg, setCoverImg] = useState<globalThis.File | null>(null);
  const [pdfUploading, setPdfUploading] = useState(false);
  const [imgUploading, setImgUploading] = useState(false);
  const [pdfPreview, setPdfPreview] = useState('');
  const [imgPreview, setImgPreview] = useState('');
  const pdfInputRef = useRef<HTMLInputElement>(null);
  const imgInputRef = useRef<HTMLInputElement>(null);

  // Edit mode upload state
  const [editPdfUploading, setEditPdfUploading] = useState(false);
  const [editImgUploading, setEditImgUploading] = useState(false);
  const [editPdfPreview, setEditPdfPreview] = useState('');
  const [editImgPreview, setEditImgPreview] = useState('');
  const editPdfInputRef = useRef<HTMLInputElement>(null);
  const editImgInputRef = useRef<HTMLInputElement>(null);

  const [userForm, setUserForm] = useState({ username: '', password: '', role: 'CL', psId: '' });

  // Log filters
  const [logPortalFilter, setLogPortalFilter] = useState('all');
  const [logActionFilter, setLogActionFilter] = useState('all');
  const [logIitFilter, setLogIitFilter] = useState('');

  // Export filters
  const [exportType, setExportType] = useState('submissions');
  const [exportPsId, setExportPsId] = useState('all');
  const [exportIit, setExportIit] = useState('');

  const fetchPS = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/problem-statements', { credentials: 'include' });
      if (res.ok) setPsList(await res.json());
    } catch {}
  }, []);

  const fetchUsers = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/users', { credentials: 'include' });
      if (res.ok) setUsersList(await res.json());
    } catch {}
  }, []);

  const fetchLogs = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/logs', { credentials: 'include' });
      if (res.ok) setLogsList(await res.json());
    } catch {}
  }, []);

  const fetchContentions = useCallback(async () => {
    try {
      const res = await fetch('/api/contentions', { credentials: 'include' });
      if (res.ok) setContentions(await res.json());
    } catch {}
  }, []);

  const fetchContingentDetails = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/contingents', { credentials: 'include' });
      if (res.ok) setContingentDetails(await res.json());
    } catch {}
  }, []);

  const fetchMidEvals = useCallback(async () => {
    try {
      const res = await fetch('/api/mid-eval', { credentials: 'include' });
      if (res.ok) setMidEvals(await res.json());
    } catch {}
  }, []);

  const fetchSettings = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/settings', { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        const tl = data.find((s: any) => s.key === 'ps_timeline');
        if (tl && tl.value) {
          try {
            setTimelineSettings(JSON.parse(tl.value));
          } catch (e) {}
        }
      }
    } catch {}
  }, []);

  useEffect(() => {
    fetch('/api/auth/me', { credentials: 'include' })
      .then(r => { if (!r.ok) { window.location.href = '/login'; throw new Error(); } return r.json(); })
      .then(d => {
        if (d.role === 'JUDGE') { window.location.href = '/judge-portal'; return; }
        if (d.role !== 'ADMIN') { window.location.href = '/login'; return; }
      })
      .catch(() => { window.location.href = '/login'; });
    fetchPS(); fetchUsers(); fetchLogs(); fetchContentions(); fetchContingentDetails(); fetchMidEvals(); fetchSettings();
  }, [fetchPS, fetchUsers, fetchLogs, fetchContentions, fetchContingentDetails, fetchMidEvals, fetchSettings]);

  // Live polling for contentions
  useEffect(() => {
    if (tab !== 'contentions') return;
    const interval = setInterval(fetchContentions, 5000);
    return () => clearInterval(interval);
  }, [tab, fetchContentions]);

  const uploadFile = async (file: globalThis.File, type: 'pdf' | 'image'): Promise<string> => {
    const fd = new FormData();
    fd.append('file', file);
    fd.append('type', type);
    const res = await fetch('/api/upload', { method: 'POST', body: fd, credentials: 'include' });
    if (!res.ok) { const d = await res.json(); throw new Error(d.message || 'Upload failed'); }
    const data = await res.json();
    return data.url;
  };

  const handlePdfSelect = async (file: globalThis.File) => {
    if (file.type !== 'application/pdf') { setMsg('Please select a PDF file'); return; }
    if (file.size > 50 * 1024 * 1024) { setMsg('PDF must be under 50MB'); return; }
    setPsPdf(file);
    setPdfPreview(URL.createObjectURL(file));
    setPdfUploading(true);
    try {
      const url = await uploadFile(file, 'pdf');
      setPsForm(f => ({ ...f, pdfUrl: url }));
    } catch (err: any) { setMsg(err.message); }
    finally { setPdfUploading(false); }
  };

  const handleImgSelect = async (file: globalThis.File) => {
    if (!file.type.startsWith('image/')) { setMsg('Please select an image file'); return; }
    if (file.size > 5 * 1024 * 1024) { setMsg('Cover image must be under 5MB'); return; }
    setCoverImg(file);
    setImgPreview(URL.createObjectURL(file));
    setImgUploading(true);
    try {
      const url = await uploadFile(file, 'image');
      setPsForm(f => ({ ...f, coverImageUrl: url }));
    } catch (err: any) { setMsg(err.message); }
    finally { setImgUploading(false); }
  };

  const handleEditPdfSelect = async (file: globalThis.File) => {
    if (file.type !== 'application/pdf') { setMsg('Please select a PDF file'); return; }
    if (file.size > 50 * 1024 * 1024) { setMsg('PDF must be under 50MB'); return; }
    setEditPdfPreview(URL.createObjectURL(file));
    setEditPdfUploading(true);
    try {
      const url = await uploadFile(file, 'pdf');
      setEditPsForm(f => ({ ...f, pdfUrl: url }));
    } catch (err: any) { setMsg(err.message); }
    finally { setEditPdfUploading(false); }
  };

  const handleEditImgSelect = async (file: globalThis.File) => {
    if (!file.type.startsWith('image/')) { setMsg('Please select an image file'); return; }
    if (file.size > 5 * 1024 * 1024) { setMsg('Cover image must be under 5MB'); return; }
    setEditImgPreview(URL.createObjectURL(file));
    setEditImgUploading(true);
    try {
      const url = await uploadFile(file, 'image');
      setEditPsForm(f => ({ ...f, coverImageUrl: url }));
    } catch (err: any) { setMsg(err.message); }
    finally { setEditImgUploading(false); }
  };

  const handleAddPS = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pdfUploading || imgUploading) { setMsg('Please wait for uploads to finish'); return; }
    setLoading(true);
    try {
      const res = await fetch('/api/admin/problem-statements', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'include',
        body: JSON.stringify(psForm),
      });
      if (res.ok) {
        setMsg('Problem statement deployed & synced across all portals.');
        setShowAddPS(false);
        setPsForm({ title: '', company: '', domain: 'high-prep', description: '', maxTeamSize: 4, regDeadline: '', subDeadline: '', contentionDeadline: '', midEvalDeadline: '', judgeUsername: '', judgePassword: '', pdfUrl: '', coverImageUrl: '' });
        setPsPdf(null); setCoverImg(null); setPdfPreview(''); setImgPreview('');
        fetchPS(); fetchLogs();
      } else { const d = await res.json(); setMsg(d.message || 'Failed'); }
    } catch { setMsg('Network error'); }
    finally { setLoading(false); }
  };

  const handleEditPS = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editPdfUploading || editImgUploading) { setMsg('Please wait for uploads to finish'); return; }
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/problem-statements/${editPsForm.id}`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' }, credentials: 'include',
        body: JSON.stringify(editPsForm),
      });
      if (res.ok) {
        setMsg('PS updated successfully.');
        setShowEditPS(false);
        setEditPdfPreview(''); setEditImgPreview('');
        fetchPS(); fetchLogs();
      } else { const d = await res.json(); setMsg(d.message || 'Failed'); }
    } catch { setMsg('Network error'); }
    finally { setLoading(false); }
  };

  const openAnalytics = async (ps: any) => {
    setAnalyticsPS(ps);
    setShowAnalytics(true);
    setAnalyticsLoading(true);
    try {
      const [regRes, subRes, meRes, contRes] = await Promise.all([
        fetch(`/api/admin/registrations?psId=${ps.id}`, { credentials: 'include' }),
        fetch(`/api/admin/submissions?psId=${ps.id}`, { credentials: 'include' }),
        fetch('/api/mid-eval', { credentials: 'include' }),
        fetch('/api/contentions', { credentials: 'include' }),
      ]);
      const regs = regRes.ok ? await regRes.json() : [];
      const subs = subRes.ok ? await subRes.json() : [];
      const allME = meRes.ok ? await meRes.json() : [];
      const allCont = contRes.ok ? await contRes.json() : [];
      setAnalyticsData({
        registrations: regs,
        submissions: subs,
        midEvals: allME.filter((m: any) => m.psId === ps.id),
        contentions: allCont.filter((c: any) => c.psId === ps.id),
        scored: subs.filter((s: any) => s.score !== null && s.score !== undefined),
        avgScore: subs.filter((s: any) => s.score != null).length > 0
          ? (subs.filter((s: any) => s.score != null).reduce((a: number, s: any) => a + s.score, 0) / subs.filter((s: any) => s.score != null).length).toFixed(1)
          : null,
      });
    } catch { }
    finally { setAnalyticsLoading(false); }
  };

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/admin/users', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'include',
        body: JSON.stringify(userForm),
      });
      if (res.ok) {
        setMsg(`User ${userForm.username} provisioned successfully.`);
        setShowAddUser(false);
        setUserForm({ username: '', password: '', role: 'CL', psId: '' });
        fetchUsers(); fetchLogs();
      } else { const d = await res.json(); setMsg(d.message || 'Failed'); }
    } catch { setMsg('Network error'); }
    finally { setLoading(false); }
  };

  const handleAssignJudge = async (userId: string, psId: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' }, credentials: 'include',
        body: JSON.stringify({ psId }),
      });
      if (res.ok) {
        setMsg('Judge assigned to PS successfully.');
        fetchUsers(); fetchLogs();
      } else { const d = await res.json(); setMsg(d.message || 'Failed to assign judge'); }
    } catch { setMsg('Network error'); }
    finally { setLoading(false); }
  };

  const handleDeletePS = async (id: string) => {
    if (!confirm('Delete this problem statement?')) return;
    await fetch(`/api/admin/problem-statements/${id}`, { method: 'DELETE', credentials: 'include' });
    fetchPS();
  };

  const logout = async () => {
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
    window.location.href = '/login';
  };

  const handleExport = () => {
    const params = new URLSearchParams();
    params.append('type', exportType);
    if (exportIit) params.append('iit', exportIit);

    if (exportType === 'submissions' || exportType === 'registrations') {
      if (exportPsId !== 'all') params.append('psId', exportPsId);
    } else if (exportType === 'logs') {
      if (logPortalFilter !== 'all') params.append('logPortal', logPortalFilter);
      if (logActionFilter !== 'all') params.append('logAction', logActionFilter);
    }

    window.location.href = `/api/admin/exports?${params.toString()}`;
  };

  const handleContentionAction = async (id: string, action: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/contentions/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action })
      });
      if (res.ok) {
        setMsg(`Contention ${action}ED successfully.`);
        fetchContentions();
        fetchLogs();
      } else {
        setMsg('Action failed.');
      }
    } catch {
      setMsg('Network Error');
    } finally {
      setLoading(false);
    }
  };

  // Filter Logic
  const filteredLogs = logsList.filter(log => {
    if (logPortalFilter !== 'all' && log.portal !== logPortalFilter) return false;
    if (logActionFilter !== 'all' && !log.action.includes(logActionFilter)) return false;
    if (logIitFilter && !log.iit.toLowerCase().includes(logIitFilter.toLowerCase())) return false;
    return true;
  });

  const uniquePortals = Array.from(new Set(logsList.map(l => l.portal)));
  const uniqueActions = Array.from(new Set(logsList.map(l => l.action.startsWith('UI_INTERACTION:') ? 'UI_INTERACTION' : l.action)));

  const handleSaveTimeline = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ key: 'ps_timeline', value: timelineSettings })
      });
      if (res.ok) {
        setMsg('Timeline saved successfully. It is now live on the home page.');
        fetchSettings();
      } else {
        setMsg('Failed to save timeline.');
      }
    } catch {
      setMsg('Network error while saving timeline.');
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { id: 'dashboard', label: 'Data & Exports', icon: LayoutDashboard },
    { id: 'ps', label: 'PS Management', icon: FileText },
    { id: 'users', label: 'User Management', icon: Key },
    { id: 'contingents', label: 'Contingent Details', icon: Home },
    { id: 'mideval', label: 'Mid Evaluations', icon: BarChart2 },
    { id: 'contentions', label: 'Live Contentions', icon: AlertCircle },
    { id: 'logs', label: 'Audit Logs', icon: Activity },
    { id: 'settings', label: 'Site Config', icon: Settings },
  ] as const;

  const inputCls = 'w-full bg-void border border-border rounded-md px-4 py-2.5 text-sm text-text-primary focus:border-accent focus:outline-none transition-colors';

  const formatDateTimeForInput = (dateString: string | null) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
    return date.toISOString().slice(0, 16);
  };

  return (
    <div className="min-h-screen bg-void flex text-text-primary">
      {/* Sidebar */}
      <aside className="w-60 bg-panel border-r border-border flex flex-col fixed left-0 top-0 bottom-0 z-40">
        <div className="p-5 border-b border-border">
          <div className="flex items-center gap-3">
            <Shield size={18} className="text-accent" />
            <div>
              <div className="font-display text-sm font-bold tracking-wide">COMMAND CENTER</div>
              <div className="font-mono text-[9px] text-accent tracking-widest uppercase">Admin Terminal</div>
            </div>
          </div>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {tabs.map(t => (
            <button key={t.id} onClick={() => { setTab(t.id); setMsg(''); }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded text-sm transition-all ${tab === t.id ? 'bg-accent/10 text-accent border border-accent/20' : 'text-text-muted hover:text-text-primary hover:bg-surface border border-transparent'}`}>
              <t.icon size={15} className={t.id === 'contentions' && contentions.some(c => c.status === 'PENDING') ? 'text-red-400' : ''} /> 
              {t.label}
              {t.id === 'contentions' && contentions.filter(c => c.status === 'PENDING').length > 0 && (
                <span className="ml-auto bg-red-500 text-white text-[9px] px-1.5 py-0.5 rounded-full">{contentions.filter(c => c.status === 'PENDING').length}</span>
              )}
            </button>
          ))}
        </nav>
        <div className="p-3 border-t border-border">
          <button onClick={logout} className="w-full flex items-center gap-3 px-3 py-2.5 rounded text-sm text-text-muted hover:text-red-400 transition-all">
            <LogOut size={15} /> Logout
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 ml-60 p-8">
        {msg && (
          <div className="mb-6 bg-emerald-950/40 border border-emerald-500/40 text-emerald-400 px-4 py-3 rounded-md font-mono text-xs flex items-center gap-2 transition-all">
            <CheckCircle size={14} /> {msg}
            <button onClick={() => setMsg('')} className="ml-auto text-emerald-500/50 hover:text-emerald-400">✕</button>
          </div>
        )}

        {/* Dashboard */}
        {tab === 'dashboard' && (
          <div>
            <h1 className="font-display text-2xl font-bold mb-1">Central Data Engine</h1>
            <p className="text-text-muted text-sm font-mono mb-8">Export structured details securely. Submissions are linked directly to S3 cloud storage.</p>
            <div className="grid grid-cols-4 gap-4 mb-8">
              {[
                { label: 'Problem Statements', value: psList.length, color: '#3ABEFF' },
                { label: 'Users Provisioned', value: usersList.length, color: '#E8C547' },
                { label: 'Audit Events', value: logsList.length, color: '#34D399' },
                { label: 'Cloud Connectors', value: 'Active', color: '#FF6B35' },
              ].map(s => (
                <div key={s.label} className="bg-panel border border-border rounded-md p-5">
                  <div className="font-display text-3xl font-bold" style={{ color: s.color }}>{s.value}</div>
                  <div className="font-mono text-[10px] text-text-muted mt-1 uppercase tracking-widest">{s.label}</div>
                </div>
              ))}
            </div>
            
            <div className="bg-panel border border-border rounded-md p-6 mb-6">
              <h2 className="text-sm font-bold mb-4 flex items-center gap-2 text-emerald-400"><Filter size={16} /> Advanced Export Engine</h2>
              
              <div className="mb-4">
                <div className="flex gap-2 bg-void p-1 border border-border rounded w-fit">
                  {['submissions', 'registrations', 'logs'].map(t => (
                    <button key={t} onClick={() => setExportType(t)} className={`px-4 py-1.5 text-xs font-mono uppercase tracking-widest rounded ${exportType === t ? 'bg-emerald-600/20 text-emerald-400 font-bold' : 'text-text-muted hover:text-text-primary'}`}>
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <div className="md:col-span-1">
                  <label className="block text-text-muted text-[10px] font-mono uppercase tracking-widest mb-1.5">Filter by IIT (Optional)</label>
                  <input type="text" placeholder="e.g. IIT_BOM" value={exportIit} onChange={e => setExportIit(e.target.value)} className="w-full bg-void border border-emerald-900/50 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-emerald-500 text-text-primary" />
                </div>

                {(exportType === 'submissions' || exportType === 'registrations') && (
                  <div className="md:col-span-2">
                    <label className="block text-text-muted text-[10px] font-mono uppercase tracking-widest mb-1.5">Filter by Problem Statement</label>
                    <select value={exportPsId} onChange={e => setExportPsId(e.target.value)} className="w-full bg-void border border-emerald-900/50 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-emerald-500 text-text-primary">
                      <option value="all">All Problem Statements</option>
                      {psList.map(ps => <option key={ps.id} value={ps.id}>{ps.title} ({ps.domain})</option>)}
                    </select>
                  </div>
                )}

                {exportType === 'logs' && (
                  <>
                    <div className="md:col-span-1">
                      <label className="block text-text-muted text-[10px] font-mono uppercase tracking-widest mb-1.5">Portal Filter</label>
                      <select value={logPortalFilter} onChange={e => setLogPortalFilter(e.target.value)} className="w-full bg-void border border-emerald-900/50 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-emerald-500 text-text-primary">
                        <option value="all">All Portals</option>
                        {uniquePortals.map(p => <option key={p} value={p}>{p}</option>)}
                      </select>
                    </div>
                    <div className="md:col-span-1">
                      <label className="block text-text-muted text-[10px] font-mono uppercase tracking-widest mb-1.5">Action Filter</label>
                      <select value={logActionFilter} onChange={e => setLogActionFilter(e.target.value)} className="w-full bg-void border border-emerald-900/50 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-emerald-500 text-text-primary">
                        <option value="all">All Actions</option>
                        {uniqueActions.map(a => <option key={a} value={a}>{a}</option>)}
                      </select>
                    </div>
                  </>
                )}
              </div>

              <div className="flex items-center justify-between mt-6 pt-4 border-t border-border/50">
                <div className="text-[10px] font-mono text-text-muted bg-emerald-950/20 px-3 py-1.5 rounded inline-flex items-center gap-2">
                  <Shield size={12} className="text-emerald-500" /> Export logic uses secure, dynamic sync queries
                </div>
                <button onClick={handleExport} className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold uppercase tracking-widest text-xs px-6 py-2.5 rounded-md transition-all flex items-center gap-2">
                  <Download size={14} /> Export CSV Payload
                </button>
              </div>
            </div>
          </div>
        )}

        {/* PS Management */}
        {tab === 'ps' && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="font-display text-2xl font-bold mb-1">Problem Statement Config</h1>
                <p className="text-text-muted text-sm font-mono">{psList.length} deployed — synced to Registration & Submission portals</p>
              </div>
              <button onClick={() => { setShowAddPS(true); setPsPdf(null); }} className="btn-primary flex items-center gap-2">
                <Plus size={14} /> New Statement
              </button>
            </div>
            <div className="bg-panel border border-border rounded-md overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-void">
                    <th className="text-left font-mono text-[10px] text-text-muted uppercase tracking-widest px-5 py-3">Title</th>
                    <th className="text-left font-mono text-[10px] text-text-muted uppercase tracking-widest px-5 py-3">Reg Deadline</th>
                    <th className="text-left font-mono text-[10px] text-text-muted uppercase tracking-widest px-5 py-3">Sub Deadline</th>
                    <th className="text-left font-mono text-[10px] text-text-muted uppercase tracking-widest px-5 py-3 text-red-400">Contention Due</th>
                    <th className="text-left font-mono text-[10px] text-text-muted uppercase tracking-widest px-5 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {psList.length === 0 ? (
                    <tr><td colSpan={5} className="text-center text-text-muted text-sm py-12 font-mono">No problem statements yet. Click "New Statement" to add one.</td></tr>
                  ) : psList.map(ps => (
                    <tr key={ps.id} className="border-b border-border/50 hover:bg-surface/30 transition-colors">
                      <td className="px-5 py-3 font-medium">
                        <div className="flex items-center gap-3">
                          {/* Cover thumbnail */}
                          {ps.coverImageUrl ? (
                            <div className="w-10 h-10 rounded-lg overflow-hidden border border-border flex-shrink-0">
                              <img src={ps.coverImageUrl} alt="" className="w-full h-full object-cover" />
                            </div>
                          ) : (
                            <div className="w-10 h-10 rounded-lg border border-dashed border-border flex-shrink-0 flex items-center justify-center">
                              <ImageIcon size={12} className="text-text-muted/30" />
                            </div>
                          )}
                          <div>
                            <div className="font-medium">{ps.title}</div>
                            <div className="flex items-center gap-2 mt-0.5">
                              <span className="text-[9px] font-mono uppercase tracking-widest text-accent">{ps.domain}</span>
                              {ps.pdfUrl && (
                                <span className="flex items-center gap-0.5 text-[8px] font-mono bg-accent/10 text-accent border border-accent/20 px-1.5 py-0.5 rounded">
                                  <FileText size={7} /> PDF
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-xs font-mono text-text-muted">{new Date(ps.regDeadline).toLocaleString()}</td>
                      <td className="px-5 py-3 text-xs font-mono text-text-muted">{new Date(ps.subDeadline).toLocaleString()}</td>
                      <td className="px-5 py-3 text-xs font-mono text-red-400">{ps.contentionDeadline ? new Date(ps.contentionDeadline).toLocaleString() : 'None'}</td>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2">
                        <button onClick={() => openAnalytics(ps)} className="text-text-muted hover:text-yellow-400 transition-colors" title="PS Analytics"><Activity size={14} /></button>
                        <a href={`/admin/${ps.id}`} className="text-text-muted hover:text-blue-400 transition-colors" title="View PS Control Panel"><BarChart2 size={14} /></a>
                        <button onClick={() => {
                          setEditPsForm({
                            id: ps.id,
                            title: ps.title,
                            domain: ps.domain,
                            regDeadline: formatDateTimeForInput(ps.regDeadline),
                            subDeadline: formatDateTimeForInput(ps.subDeadline),
                            contentionDeadline: formatDateTimeForInput(ps.contentionDeadline),
                            midEvalDeadline: formatDateTimeForInput(ps.midEvalDeadline),
                            maxTeamSize: ps.maxTeamSize || 4,
                            pdfUrl: ps.pdfUrl || '',
                            coverImageUrl: ps.coverImageUrl || ''
                          });
                          setShowEditPS(true);
                        }} className="text-text-muted hover:text-accent transition-colors"><Edit size={14} /></button>
                        <button onClick={() => handleDeletePS(ps.id)} className="text-text-muted hover:text-red-400 transition-colors"><Trash2 size={14} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* User Management */}
        {tab === 'users' && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="font-display text-2xl font-bold mb-1">Access Control</h1>
                <p className="text-text-muted text-sm font-mono">{usersList.length} accounts provisioned</p>
              </div>
              <button onClick={() => setShowAddUser(true)} className="btn-primary flex items-center gap-2"><Plus size={14} /> Provision ID</button>
            </div>
            <div className="bg-panel border border-border rounded-md overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-void">
                    <th className="text-left font-mono text-[10px] text-text-muted uppercase tracking-widest px-5 py-3">Username</th>
                    <th className="text-left font-mono text-[10px] text-text-muted uppercase tracking-widest px-5 py-3">Role</th>
                    <th className="text-left font-mono text-[10px] text-text-muted uppercase tracking-widest px-5 py-3">Assigned PS (Judges)</th>
                  </tr>
                </thead>
                <tbody>
                  {usersList.map(u => (
                    <tr key={u.id} className="border-b border-border/50 hover:bg-surface/30 transition-colors">
                      <td className="px-5 py-3 font-medium font-mono">{u.username}</td>
                      <td className="px-5 py-3"><span className={`text-[10px] font-mono uppercase tracking-widest px-2 py-0.5 rounded ${u.role === 'ADMIN' ? 'bg-red-500/10 text-red-400 border border-red-500/20' : 'bg-accent/10 text-accent border border-accent/20'}`}>{u.role}</span></td>
                      <td className="px-5 py-3">
                        {u.role === 'JUDGE' ? (
                          <select 
                            value={u.psId || ''} 
                            onChange={(e) => handleAssignJudge(u.id, e.target.value)}
                            disabled={loading}
                            className="w-full bg-void border border-emerald-900/50 rounded px-2 py-1.5 text-xs focus:outline-none focus:border-emerald-500 text-text-primary"
                          >
                            <option value="">-- No PS Assigned --</option>
                            {psList.map(ps => <option key={ps.id} value={ps.id}>{ps.title}</option>)}
                          </select>
                        ) : (
                          <span className="text-[10px] text-text-muted uppercase font-mono tracking-widest">N/A</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Contingent Details */}
        {tab === 'contingents' && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="font-display text-2xl font-bold mb-1">Contingent Master Details</h1>
                <p className="text-text-muted text-sm font-mono">{contingentDetails.length} IITs have submitted their contingent information.</p>
              </div>
              <button onClick={fetchContingentDetails} className="btn-outline text-xs px-3 py-1.5 flex items-center gap-2"><Activity size={12} /> Refresh</button>
            </div>

            {contingentDetails.length === 0 ? (
              <div className="bg-panel border border-dashed border-border rounded-md p-12 text-center text-text-muted font-mono text-sm">
                No contingents have submitted their details yet.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {contingentDetails.map(d => (
                  <div key={d.id} className="bg-panel border border-border rounded-lg p-6 hover:border-accent/30 transition-colors">
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="font-display font-bold text-lg text-accent">{d.iit}</h2>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono bg-surface border border-border px-2 py-0.5 rounded text-text-muted uppercase">{d.totalMembers} members</span>
                        {d.accommodationRequired && (
                          <span className="text-[10px] font-mono bg-blue-500/10 border border-blue-500/20 text-blue-400 px-2 py-0.5 rounded uppercase">Housing Req</span>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div>
                        <div className="text-[9px] font-mono text-accent uppercase tracking-widest mb-1 flex items-center gap-1"><Shield size={9} /> Contingent Leader</div>
                        <div className="font-bold text-sm">{d.clName}</div>
                        <div className="text-xs text-text-muted flex items-center gap-1 mt-0.5"><Mail size={10} /> {d.clEmail}</div>
                        <div className="text-xs text-text-muted flex items-center gap-1"><Phone size={10} /> {d.clPhone}</div>
                      </div>
                      <div>
                        <div className="text-[9px] font-mono text-text-muted uppercase tracking-widest mb-1 flex items-center gap-1"><Shield size={9} /> Deputy CL</div>
                        <div className="font-bold text-sm">{d.dclName || 'N/A'}</div>
                        <div className="text-xs text-text-muted flex items-center gap-1 mt-0.5"><Mail size={10} /> {d.dclEmail || 'N/A'}</div>
                        <div className="text-xs text-text-muted flex items-center gap-1"><Phone size={10} /> {d.dclPhone || 'N/A'}</div>
                      </div>
                    </div>

                    <div className="border-t border-border/50 pt-4 grid grid-cols-2 gap-4 text-xs font-mono">
                      <div>
                        <div className="text-[9px] text-text-muted uppercase tracking-widest flex items-center gap-1 mb-1"><Calendar size={9} /> Arrival</div>
                        <div className="text-text-secondary">{d.arrivalDate ? new Date(d.arrivalDate).toLocaleString() : 'N/A'}</div>
                      </div>
                      <div>
                        <div className="text-[9px] text-text-muted uppercase tracking-widest flex items-center gap-1 mb-1"><Calendar size={9} /> Departure</div>
                        <div className="text-text-secondary">{d.departureDate ? new Date(d.departureDate).toLocaleString() : 'N/A'}</div>
                      </div>
                    </div>

                    {d.dietaryReqs && (
                      <div className="mt-3 bg-orange-950/10 border border-orange-500/20 rounded px-3 py-2 text-xs font-mono text-orange-300">
                        <span className="text-[9px] text-orange-400 uppercase tracking-widest font-bold">Dietary Req: </span>{d.dietaryReqs}
                      </div>
                    )}
                    
                    <div className="text-[9px] text-text-muted font-mono uppercase tracking-widest mt-3">
                      Last Updated: {new Date(d.updatedAt).toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Mid Evaluations Admin View */}
        {tab === 'mideval' && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="font-display text-2xl font-bold mb-1 flex items-center gap-3">
                  Mid Evaluations
                  <span className="bg-blue-500/20 text-blue-400 border border-blue-500/30 text-[10px] px-2 py-1 uppercase tracking-widest font-mono rounded">High Prep Only</span>
                </h1>
                <p className="text-text-muted text-sm font-mono">{midEvals.length} mid-evaluation submissions received across all high-prep PSes.</p>
              </div>
              <button onClick={fetchMidEvals} className="btn-outline text-xs px-3 py-1.5 flex items-center gap-2"><Activity size={12} /> Refresh</button>
            </div>

            {midEvals.length === 0 ? (
              <div className="bg-panel border border-dashed border-border rounded-md p-12 text-center text-text-muted font-mono text-sm">
                No mid-evaluation submissions received yet.
              </div>
            ) : (
              <div className="bg-panel border border-border rounded-md overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-void">
                      <th className="text-left font-mono text-[10px] text-text-muted uppercase tracking-widest px-5 py-3">IIT</th>
                      <th className="text-left font-mono text-[10px] text-text-muted uppercase tracking-widest px-5 py-3">PS</th>
                      <th className="text-left font-mono text-[10px] text-text-muted uppercase tracking-widest px-5 py-3">Status</th>
                      <th className="text-left font-mono text-[10px] text-text-muted uppercase tracking-widest px-5 py-3">Mid Score</th>
                      <th className="text-left font-mono text-[10px] text-text-muted uppercase tracking-widest px-5 py-3">Demo Link</th>
                      <th className="text-left font-mono text-[10px] text-text-muted uppercase tracking-widest px-5 py-3">Submitted</th>
                    </tr>
                  </thead>
                  <tbody>
                    {midEvals.map(m => {
                      const ps = psList.find(p => p.id === m.psId);
                      return (
                        <tr key={m.id} className="border-b border-border/40 hover:bg-surface/30 transition-colors font-mono text-xs">
                          <td className="px-5 py-3 font-bold">{m.iit}</td>
                          <td className="px-5 py-3 text-accent/80">{ps?.title || m.psId}</td>
                          <td className="px-5 py-3">
                            <span className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded border ${m.status === 'SCORED' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : m.status === 'UNDER_REVIEW' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' : 'bg-orange-500/10 text-orange-400 border-orange-500/20'}`}>{m.status}</span>
                          </td>
                          <td className="px-5 py-3 font-bold text-yellow-400">{m.midScore !== null && m.midScore !== undefined ? `${m.midScore}/100` : '—'}</td>
                          <td className="px-5 py-3">
                            {m.progressDemo ? <a href={m.progressDemo} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline truncate max-w-[150px] block">Demo Link</a> : <span className="text-text-muted">—</span>}
                          </td>
                          <td className="px-5 py-3 text-text-muted">{new Date(m.createdAt).toLocaleString()}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Contentions Queue */}
        {tab === 'contentions' && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="font-display text-2xl font-bold mb-1 flex items-center gap-3">Contention Queue <span className="bg-red-500/20 text-red-400 border border-red-500/30 text-[10px] px-2 py-1 uppercase tracking-widest font-mono rounded">Live</span></h1>
                <p className="text-text-muted text-sm font-mono">Process incoming disputes from Contingent Leaders in real-time.</p>
              </div>
              <button onClick={fetchContentions} className="btn-outline text-xs px-3 py-1.5 flex items-center gap-2"><Activity size={12} /> Sync Queue</button>
            </div>
            
            <div className="space-y-4">
              {contentions.length === 0 ? (
                <div className="bg-panel border border-border rounded-md p-12 text-center text-text-muted font-mono text-sm border-dashed">
                  Queue is empty. No active contentions.
                </div>
              ) : contentions.map(c => {
                const ps = psList.find(p => p.id === c.psId);
                const isPending = c.status === 'PENDING';
                return (
                  <div key={c.id} className={`bg-panel border ${isPending ? 'border-red-500/30 shadow-[0_0_15px_rgba(239,68,68,0.1)]' : 'border-border'} rounded-md p-5 transition-all`}>
                    <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <span className="font-bold text-lg">{c.iit}</span>
                          <span className={`text-[10px] font-mono uppercase tracking-widest px-2 py-0.5 rounded ${
                            c.status === 'PENDING' ? 'bg-orange-500/10 text-orange-400 border border-orange-500/20' :
                            c.status === 'UNDER_REVIEW' ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' :
                            c.status === 'ACCEPTED' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                            'bg-red-500/10 text-red-400 border border-red-500/20'
                          }`}>{c.status}</span>
                        </div>
                        <div className="text-xs font-mono text-accent mb-4 flex items-center gap-2"><FileText size={12} /> {ps?.title || c.psId}</div>
                        <div className="bg-void border border-border/50 p-4 rounded text-sm font-mono text-text-secondary leading-relaxed">
                          {c.reason}
                        </div>
                        
                        {c.evidenceUrl && (
                          <div className="mt-3 bg-blue-900/10 border border-blue-500/20 px-3 py-2 rounded text-xs font-mono inline-flex items-center gap-2">
                            <span className="text-blue-400 font-bold uppercase tracking-widest">Evidence:</span>
                            <a href={c.evidenceUrl} target="_blank" rel="noopener noreferrer" className="text-text-muted hover:text-white truncate max-w-sm">{c.evidenceUrl}</a>
                          </div>
                        )}

                        <div className="text-[10px] text-text-muted font-mono uppercase tracking-widest mt-4">
                          Filed: {new Date(c.createdAt).toLocaleString()}
                        </div>
                      </div>
                      
                      <div className="flex md:flex-col gap-2 min-w-[140px]">
                        {isPending && (
                          <button onClick={() => handleContentionAction(c.id, 'REVIEW')} disabled={loading} className="w-full bg-blue-600/20 hover:bg-blue-600/40 text-blue-400 border border-blue-500/30 px-4 py-2 rounded text-xs font-bold uppercase tracking-widest transition-colors flex justify-center items-center gap-2">
                            <Search size={14} /> Review
                          </button>
                        )}
                        {(isPending || c.status === 'UNDER_REVIEW') && (
                          <>
                            <button onClick={() => handleContentionAction(c.id, 'ACCEPT')} disabled={loading} className="w-full bg-emerald-600/20 hover:bg-emerald-600/40 text-emerald-400 border border-emerald-500/30 px-4 py-2 rounded text-xs font-bold uppercase tracking-widest transition-colors flex justify-center items-center gap-2">
                              <CheckCircle size={14} /> Accept
                            </button>
                            <button onClick={() => handleContentionAction(c.id, 'REJECT')} disabled={loading} className="w-full bg-red-600/20 hover:bg-red-600/40 text-red-400 border border-red-500/30 px-4 py-2 rounded text-xs font-bold uppercase tracking-widest transition-colors flex justify-center items-center gap-2">
                              <XCircle size={14} /> Reject
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Audit Logs */}
        {tab === 'logs' && (
          <div>
            <h1 className="font-display text-2xl font-bold mb-1">System Audit Logs</h1>
            <p className="text-text-muted text-sm font-mono mb-6">Chronometric tracking of all actions across portals</p>
            
            <div className="bg-panel border border-border rounded-md overflow-hidden flex flex-col h-[75vh]">
              {/* Advanced Filters */}
              <div className="p-4 border-b border-border bg-void/50 grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-text-muted text-[10px] font-mono uppercase tracking-widest mb-1.5">Portal</label>
                  <select value={logPortalFilter} onChange={e => setLogPortalFilter(e.target.value)} className="w-full bg-void border border-border rounded px-3 py-1.5 text-xs focus:outline-none focus:border-accent text-text-primary font-mono">
                    <option value="all">All Portals</option>
                    {uniquePortals.map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-text-muted text-[10px] font-mono uppercase tracking-widest mb-1.5">Action Type</label>
                  <select value={logActionFilter} onChange={e => setLogActionFilter(e.target.value)} className="w-full bg-void border border-border rounded px-3 py-1.5 text-xs focus:outline-none focus:border-accent text-text-primary font-mono">
                    <option value="all">All Actions</option>
                    {uniqueActions.map(a => <option key={a} value={a}>{a}</option>)}
                  </select>
                </div>
                <div className="md:col-span-2">
                  <label className="block text-text-muted text-[10px] font-mono uppercase tracking-widest mb-1.5">Search IIT / Details</label>
                  <div className="relative">
                    <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
                    <input type="text" placeholder="e.g. IIT_BOM..." value={logIitFilter} onChange={e => setLogIitFilter(e.target.value)} className="bg-void border border-border rounded pl-9 pr-4 py-1.5 text-xs focus:border-accent focus:outline-none w-full font-mono" />
                  </div>
                </div>
              </div>

              <div className="overflow-auto flex-1">
                <table className="w-full text-sm">
                  <thead className="sticky top-0 bg-void shadow-md">
                    <tr>
                      <th className="text-left font-mono text-[10px] text-text-muted uppercase tracking-widest px-5 py-3">Timestamp</th>
                      <th className="text-left font-mono text-[10px] text-text-muted uppercase tracking-widest px-5 py-3">IIT</th>
                      <th className="text-left font-mono text-[10px] text-text-muted uppercase tracking-widest px-5 py-3">Portal</th>
                      <th className="text-left font-mono text-[10px] text-text-muted uppercase tracking-widest px-5 py-3">Action</th>
                      <th className="text-left font-mono text-[10px] text-text-muted uppercase tracking-widest px-5 py-3">Details</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredLogs.length === 0 ? (
                      <tr><td colSpan={5} className="text-center text-text-muted text-sm py-12 font-mono">No matching audit logs found.</td></tr>
                    ) : filteredLogs.map(log => {
                      const isUI = log.action.startsWith('UI_INTERACTION');
                      const isSubmit = log.action === 'FINAL_SUBMIT';
                      const isContention = log.action.includes('CONTENTION');
                      
                      return (
                        <tr key={log.id} className="border-b border-border/20 hover:bg-surface/30 font-mono text-xs">
                          <td className="px-5 py-2.5 text-text-muted whitespace-nowrap">{new Date(log.timestamp).toLocaleString()}</td>
                          <td className="px-5 py-2.5 font-bold text-text-primary">{log.iit}</td>
                          <td className="px-5 py-2.5 text-accent/80">{log.portal}</td>
                          <td className="px-5 py-2.5">
                            <span className={`px-2 py-0.5 rounded bg-void border ${
                              isSubmit ? 'border-accent text-accent' : 
                              isContention ? 'border-red-500/50 text-red-400' :
                              (isUI ? 'border-blue-500/50 text-blue-400' : 'border-border text-text-secondary')
                            }`}>
                              {isUI ? log.action.replace('UI_INTERACTION:', '') : log.action}
                            </span>
                          </td>
                          <td className={`px-5 py-2.5 max-w-sm ${isUI ? 'text-blue-400/70' : isContention ? 'text-red-400/80' : 'text-text-secondary'}`}>{log.details}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Add PS Modal */}
      {showAddPS && (
        <div className="fixed inset-0 bg-void/90 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-panel border border-border rounded-2xl w-full max-w-3xl shadow-2xl max-h-[92vh] flex flex-col">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-border">
              <div>
                <h2 className="font-display text-xl font-bold text-emerald-400 flex items-center gap-2">
                  <Plus size={18} /> Deploy New Problem Statement
                </h2>
                <p className="text-text-muted text-xs font-mono mt-0.5">Fill all details, upload PDF + cover image, then deploy.</p>
              </div>
              <button onClick={() => { setShowAddPS(false); setPdfPreview(''); setImgPreview(''); }} className="w-8 h-8 rounded-full bg-surface border border-border flex items-center justify-center text-text-muted hover:text-white transition-colors">
                <X size={14} />
              </button>
            </div>

            <div className="overflow-y-auto p-6 flex-1">
              <form id="add-ps-form" onSubmit={handleAddPS} className="space-y-6">

                {/* ── COVER IMAGE + BASIC INFO ── */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {/* Cover Image */}
                  <div>
                    <label className="block font-mono text-[10px] text-text-muted uppercase tracking-widest mb-2 flex items-center gap-1.5">
                      <ImageIcon size={10} /> Cover Image
                    </label>
                    <input ref={imgInputRef} type="file" accept="image/*" className="hidden"
                      onChange={e => e.target.files?.[0] && handleImgSelect(e.target.files[0])} />
                    <div
                      onClick={() => imgInputRef.current?.click()}
                      onDragOver={e => e.preventDefault()}
                      onDrop={e => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) handleImgSelect(f); }}
                      className="relative group cursor-pointer rounded-xl overflow-hidden border-2 border-dashed border-border hover:border-accent/50 transition-all"
                      style={{ height: '140px' }}
                    >
                      {imgPreview ? (
                        <>
                          <img src={imgPreview} alt="Cover" className="w-full h-full object-cover" />
                          <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <div className="text-white text-[10px] font-mono flex items-center gap-1"><ImageIcon size={10} /> Replace</div>
                          </div>
                          {imgUploading && (
                            <div className="absolute inset-0 bg-black/70 flex items-center justify-center">
                              <div className="w-6 h-6 border-2 border-accent/30 border-t-accent rounded-full animate-spin" />
                            </div>
                          )}
                          {!imgUploading && psForm.coverImageUrl && (
                            <div className="absolute bottom-2 right-2 w-5 h-5 rounded-full bg-emerald-500 flex items-center justify-center">
                              <CheckCircle size={10} className="text-white" />
                            </div>
                          )}
                        </>
                      ) : (
                        <div className="flex flex-col items-center justify-center h-full gap-2">
                          {imgUploading ? (
                            <div className="w-6 h-6 border-2 border-accent/30 border-t-accent rounded-full animate-spin" />
                          ) : (
                            <>
                              <ImageIcon size={20} className="text-text-muted/40" />
                              <div className="text-[9px] font-mono text-text-muted text-center">Click or drag<br/>JPG, PNG, WebP · 5MB max</div>
                            </>
                          )}
                        </div>
                      )}
                    </div>
                    {psForm.coverImageUrl && <div className="text-[9px] font-mono text-emerald-400 mt-1 flex items-center gap-1"><CheckCircle size={8}/> Uploaded</div>}
                  </div>

                  {/* Title + Company */}
                  <div className="md:col-span-2 space-y-4">
                    <div>
                      <label className="block font-mono text-[10px] text-text-muted uppercase tracking-widest mb-1.5">Title *</label>
                      <input required type="text" placeholder="e.g. Autonomous Drone Navigation" value={psForm.title} onChange={e => setPsForm({ ...psForm, title: e.target.value })} className={inputCls} />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block font-mono text-[10px] text-text-muted uppercase tracking-widest mb-1.5">Company / Sponsor</label>
                        <input type="text" placeholder="e.g. Google" value={psForm.company} onChange={e => setPsForm({ ...psForm, company: e.target.value })} className={inputCls} />
                      </div>
                      <div>
                        <label className="block font-mono text-[10px] text-text-muted uppercase tracking-widest mb-1.5">Category</label>
                        <select value={psForm.domain} onChange={e => setPsForm({ ...psForm, domain: e.target.value })} className={inputCls}>
                          {DOMAINS.map(d => <option key={d.value} value={d.value}>{d.label}</option>)}
                        </select>
                      </div>
                    </div>
                  </div>
                </div>

                {/* ── PDF UPLOAD ── */}
                <div>
                  <label className="block font-mono text-[10px] text-text-muted uppercase tracking-widest mb-2 flex items-center gap-1.5">
                    <FileText size={10} /> Problem Statement PDF
                  </label>
                  <input ref={pdfInputRef} type="file" accept="application/pdf" className="hidden"
                    onChange={e => e.target.files?.[0] && handlePdfSelect(e.target.files[0])} />
                  
                  {pdfPreview ? (
                    <div className="border border-border rounded-xl overflow-hidden">
                      {/* PDF mini-preview */}
                      <div className="relative bg-black" style={{ height: '200px' }}>
                        <iframe src={`${pdfPreview}#toolbar=0&navpanes=0&view=FitH`} className="w-full h-full" title="PDF Preview" />
                        {pdfUploading && (
                          <div className="absolute inset-0 bg-void/80 flex flex-col items-center justify-center gap-3">
                            <div className="w-8 h-8 border-2 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin" />
                            <div className="text-xs font-mono text-emerald-400">Uploading PDF...</div>
                          </div>
                        )}
                      </div>
                      <div className="bg-panel border-t border-border px-4 py-2.5 flex items-center justify-between">
                        <div className="flex items-center gap-2 text-[10px] font-mono text-text-muted">
                          <FileText size={10} className="text-accent" />
                          {psPdf?.name} · {psPdf ? `${(psPdf.size / 1024 / 1024).toFixed(1)} MB` : ''}
                          {!pdfUploading && psForm.pdfUrl && <span className="text-emerald-400 flex items-center gap-1"><CheckCircle size={9}/> Uploaded</span>}
                        </div>
                        <button type="button" onClick={() => { setPsPdf(null); setPdfPreview(''); setPsForm(f => ({ ...f, pdfUrl: '' })); }}
                          className="text-text-muted hover:text-red-400 transition-colors">
                          <X size={14} />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div
                      onClick={() => pdfInputRef.current?.click()}
                      onDragOver={e => e.preventDefault()}
                      onDrop={e => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) handlePdfSelect(f); }}
                      className="cursor-pointer border-2 border-dashed border-border hover:border-accent/50 rounded-xl p-8 flex flex-col items-center justify-center gap-3 transition-all group hover:bg-accent/3"
                    >
                      <div className="w-12 h-12 rounded-2xl bg-accent/10 border border-accent/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                        <FileText size={22} className="text-accent" />
                      </div>
                      <div className="text-center">
                        <div className="text-sm font-bold text-text-primary">Drag & drop PDF here</div>
                        <div className="text-[10px] font-mono text-text-muted mt-1">or <span className="text-accent cursor-pointer">click to browse</span> · Max 50MB</div>
                      </div>
                    </div>
                  )}
                </div>

                {/* ── DEADLINES ── */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <label className="block font-mono text-[10px] text-text-muted uppercase tracking-widest mb-1.5">Reg Deadline *</label>
                    <input required type="datetime-local" value={psForm.regDeadline} onChange={e => setPsForm({ ...psForm, regDeadline: e.target.value })} className={inputCls} />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] text-text-muted uppercase tracking-widest mb-1.5">Sub Deadline *</label>
                    <input required type="datetime-local" value={psForm.subDeadline} onChange={e => setPsForm({ ...psForm, subDeadline: e.target.value })} className={inputCls} />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] text-red-400 uppercase tracking-widest mb-1.5">Contention Due</label>
                    <input type="datetime-local" value={psForm.contentionDeadline} onChange={e => setPsForm({ ...psForm, contentionDeadline: e.target.value })} className={`${inputCls} border-red-500/30 bg-red-950/10 focus:border-red-500`} />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] text-text-muted uppercase tracking-widest mb-1.5">Max Team Size</label>
                    <input type="number" min="1" max="20" value={psForm.maxTeamSize} onChange={e => setPsForm({ ...psForm, maxTeamSize: parseInt(e.target.value) || 4 })} className={inputCls} />
                  </div>
                </div>

                {/* Mid-eval (high-prep only) */}
                {psForm.domain === 'high-prep' && (
                  <div className="bg-blue-950/20 border border-blue-500/20 rounded-xl p-4">
                    <label className="block font-mono text-[10px] text-blue-400 uppercase tracking-widest mb-1.5 flex items-center gap-2"><BarChart2 size={11} /> Mid-Evaluation Deadline (High Prep)</label>
                    <input type="datetime-local" value={psForm.midEvalDeadline} onChange={e => setPsForm({ ...psForm, midEvalDeadline: e.target.value })} className={`${inputCls} border-blue-500/30 bg-blue-950/10 focus:border-blue-500`} />
                    <p className="text-[9px] text-blue-400/60 mt-1 font-mono">Teams must submit their mid-evaluation progress by this date.</p>
                  </div>
                )}

                {/* Judge provisioning */}
                <div className="grid grid-cols-2 gap-4 bg-emerald-950/20 p-4 border border-emerald-500/20 rounded-xl">
                  <div>
                    <label className="block font-mono text-[10px] text-emerald-400 uppercase tracking-widest mb-1.5">Auto-Provision Judge ID</label>
                    <input type="text" placeholder="e.g. JUDGE_DRONE_01" value={psForm.judgeUsername} onChange={e => setPsForm({ ...psForm, judgeUsername: e.target.value })} className={`${inputCls} border-emerald-500/30 focus:border-emerald-500`} />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] text-emerald-400 uppercase tracking-widest mb-1.5">Judge Password</label>
                    <input type="text" placeholder="e.g. securePass123" value={psForm.judgePassword} onChange={e => setPsForm({ ...psForm, judgePassword: e.target.value })} className={`${inputCls} border-emerald-500/30 focus:border-emerald-500`} />
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className="block font-mono text-[10px] text-text-muted uppercase tracking-widest mb-1.5">Description *</label>
                  <textarea required rows={3} placeholder="Brief overview of the problem statement..." value={psForm.description} onChange={e => setPsForm({ ...psForm, description: e.target.value })} className={inputCls + ' resize-none'} />
                </div>

              </form>
            </div>

            <div className="px-6 py-4 border-t border-border flex gap-3">
              <button type="button" onClick={() => { setShowAddPS(false); setPdfPreview(''); setImgPreview(''); }} className="btn-outline flex-1 py-2.5">Cancel</button>
              <button type="submit" form="add-ps-form" disabled={loading || pdfUploading || imgUploading}
                className="btn-primary flex-1 py-2.5 disabled:opacity-50 flex items-center justify-center gap-2">
                {pdfUploading || imgUploading ? (
                  <><div className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" /> Uploading...</>
                ) : loading ? (
                  <><div className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" /> Deploying...</>
                ) : (
                  <><Plus size={14} /> Deploy Statement</>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit PS Modal */}
      {showEditPS && (
        <div className="fixed inset-0 bg-void/90 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-panel border border-border rounded-2xl w-full max-w-xl shadow-2xl max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between px-6 py-5 border-b border-border">
              <div>
                <h2 className="font-display text-lg font-bold flex items-center gap-2"><Clock size={16} className="text-accent" /> Edit PS Config</h2>
                <div className="text-text-muted text-xs font-mono mt-0.5 truncate max-w-xs">{editPsForm.title}</div>
              </div>
              <button onClick={() => { setShowEditPS(false); setEditPdfPreview(''); setEditImgPreview(''); }} className="w-8 h-8 rounded-full bg-surface border border-border flex items-center justify-center text-text-muted hover:text-white transition-colors">
                <X size={14} />
              </button>
            </div>

            <div className="overflow-y-auto flex-1">
              <form id="edit-ps-form" onSubmit={handleEditPS} className="p-6 space-y-5">

                {/* Cover Image + PDF side by side */}
                <div className="grid grid-cols-2 gap-4">
                  {/* Cover Image */}
                  <div>
                    <label className="block font-mono text-[10px] text-text-muted uppercase tracking-widest mb-2 flex items-center gap-1.5"><ImageIcon size={9} /> Cover Image</label>
                    <input ref={editImgInputRef} type="file" accept="image/*" className="hidden"
                      onChange={e => e.target.files?.[0] && handleEditImgSelect(e.target.files[0])} />
                    <div
                      onClick={() => editImgInputRef.current?.click()}
                      onDragOver={e => e.preventDefault()}
                      onDrop={e => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) handleEditImgSelect(f); }}
                      className="relative group cursor-pointer rounded-xl overflow-hidden border-2 border-dashed border-border hover:border-accent/50 transition-all"
                      style={{ height: '110px' }}
                    >
                      {editImgPreview || editPsForm.coverImageUrl ? (
                        <>
                          <img src={editImgPreview || editPsForm.coverImageUrl} alt="Cover" className="w-full h-full object-cover" />
                          <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <span className="text-white text-[9px] font-mono">Replace</span>
                          </div>
                          {editImgUploading && <div className="absolute inset-0 bg-black/70 flex items-center justify-center"><div className="w-5 h-5 border-2 border-accent/30 border-t-accent rounded-full animate-spin" /></div>}
                          {!editImgUploading && (editImgPreview || editPsForm.coverImageUrl) && <div className="absolute bottom-1.5 right-1.5 w-4 h-4 rounded-full bg-emerald-500 flex items-center justify-center"><CheckCircle size={8} className="text-white" /></div>}
                        </>
                      ) : (
                        <div className="flex flex-col items-center justify-center h-full gap-1.5">
                          <ImageIcon size={18} className="text-text-muted/30" />
                          <div className="text-[9px] font-mono text-text-muted text-center">Click/drag<br/>image</div>
                        </div>
                      )}
                    </div>
                    {editPsForm.coverImageUrl && !editImgPreview && (
                      <div className="flex items-center justify-between mt-1">
                        <div className="text-[9px] font-mono text-emerald-400 flex items-center gap-1"><CheckCircle size={7}/> Has cover</div>
                        <button type="button" onClick={() => setEditPsForm(f => ({...f, coverImageUrl: ''}))} className="text-[9px] font-mono text-red-400/70 hover:text-red-400">Remove</button>
                      </div>
                    )}
                  </div>

                  {/* PDF */}
                  <div>
                    <label className="block font-mono text-[10px] text-text-muted uppercase tracking-widest mb-2 flex items-center gap-1.5"><FileText size={9} /> PDF</label>
                    <input ref={editPdfInputRef} type="file" accept="application/pdf" className="hidden"
                      onChange={e => e.target.files?.[0] && handleEditPdfSelect(e.target.files[0])} />
                    <div
                      onClick={() => editPdfInputRef.current?.click()}
                      onDragOver={e => e.preventDefault()}
                      onDrop={e => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) handleEditPdfSelect(f); }}
                      className="relative group cursor-pointer rounded-xl overflow-hidden border-2 border-dashed border-border hover:border-accent/50 transition-all"
                      style={{ height: '110px' }}
                    >
                      {editPdfPreview ? (
                        <>
                          <iframe src={`${editPdfPreview}#toolbar=0&navpanes=0`} className="w-full h-full pointer-events-none" title="PDF" />
                          {editPdfUploading && <div className="absolute inset-0 bg-void/80 flex items-center justify-center"><div className="w-5 h-5 border-2 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin" /></div>}
                          {!editPdfUploading && editPsForm.pdfUrl && <div className="absolute bottom-1.5 right-1.5 w-4 h-4 rounded-full bg-emerald-500 flex items-center justify-center"><CheckCircle size={8} className="text-white" /></div>}
                        </>
                      ) : editPsForm.pdfUrl ? (
                        <div className="flex flex-col items-center justify-center h-full gap-1.5">
                          <FileText size={18} className="text-accent" />
                          <div className="text-[9px] font-mono text-emerald-400 text-center flex items-center gap-1"><CheckCircle size={7}/> PDF uploaded</div>
                          <div className="text-[8px] text-text-muted font-mono">Click to replace</div>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center justify-center h-full gap-1.5">
                          <FileText size={18} className="text-text-muted/30" />
                          <div className="text-[9px] font-mono text-text-muted text-center">Click/drag PDF</div>
                        </div>
                      )}
                    </div>
                    {editPsForm.pdfUrl && !editPdfPreview && (
                      <div className="flex items-center justify-between mt-1">
                        <a href={editPsForm.pdfUrl} target="_blank" rel="noopener noreferrer" className="text-[9px] font-mono text-accent/70 hover:text-accent">View current →</a>
                        <button type="button" onClick={() => setEditPsForm(f => ({...f, pdfUrl: ''}))} className="text-[9px] font-mono text-red-400/70 hover:text-red-400">Remove</button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Deadlines */}
                <div>
                  <label className="block font-mono text-[10px] text-text-muted uppercase tracking-widest mb-1.5">Registration Deadline</label>
                  <input required type="datetime-local" value={editPsForm.regDeadline} onChange={e => setEditPsForm({ ...editPsForm, regDeadline: e.target.value })} className={inputCls} />
                </div>
                <div>
                  <label className="block font-mono text-[10px] text-text-muted uppercase tracking-widest mb-1.5">Submission Deadline</label>
                  <input required type="datetime-local" value={editPsForm.subDeadline} onChange={e => setEditPsForm({ ...editPsForm, subDeadline: e.target.value })} className={inputCls} />
                </div>
                <div>
                  <label className="block font-mono text-[10px] text-red-400 uppercase tracking-widest mb-1.5">Contention Deadline</label>
                  <input type="datetime-local" value={editPsForm.contentionDeadline} onChange={e => setEditPsForm({ ...editPsForm, contentionDeadline: e.target.value })} className={`${inputCls} border-red-500/30 bg-red-950/10 focus:border-red-500`} />
                  <p className="text-[9px] text-text-muted mt-1 font-mono">Leave blank to disable contentions.</p>
                </div>
                <div className="bg-blue-950/20 border border-blue-500/20 rounded-lg p-3">
                  <label className="block font-mono text-[10px] text-blue-400 uppercase tracking-widest mb-1.5 flex items-center gap-2"><BarChart2 size={11} /> Mid-Eval Deadline (High Prep Only)</label>
                  <input type="datetime-local" value={editPsForm.midEvalDeadline} onChange={e => setEditPsForm({ ...editPsForm, midEvalDeadline: e.target.value })} className={`${inputCls} border-blue-500/30 bg-blue-950/10 focus:border-blue-500`} />
                </div>
                <div>
                  <label className="block font-mono text-[10px] text-text-muted uppercase tracking-widest mb-1.5 flex items-center gap-2"><UsersIcon size={11} /> Max Team Size</label>
                  <input type="number" min="1" max="20" value={editPsForm.maxTeamSize} onChange={e => setEditPsForm({ ...editPsForm, maxTeamSize: parseInt(e.target.value) || 4 })} className={inputCls} />
                  <p className="text-[9px] text-text-muted mt-1 font-mono">Synced to registration & submission portals.</p>
                </div>

                <button type="submit" disabled={loading || editPdfUploading || editImgUploading}
                  className="btn-primary w-full py-2.5 mt-2 disabled:opacity-50 flex items-center justify-center gap-2">
                  {editPdfUploading || editImgUploading ? (
                    <><div className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" /> Uploading...</>
                  ) : loading ? (
                    <><div className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" /> Saving...</>
                  ) : 'Update PS Config'}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Settings / Site Config */}
      {tab === 'settings' && (
        <div>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="font-display text-2xl font-bold mb-1">Site Configuration</h1>
              <p className="text-text-muted text-sm font-mono">Manage global settings like the PS Release Timeline</p>
            </div>
            <button onClick={handleSaveTimeline} disabled={loading} className="btn-primary flex items-center gap-2">
              <CheckCircle size={14} /> {loading ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
          
          <div className="bg-panel border border-border rounded-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-bold flex items-center gap-2"><Clock size={16} className="text-accent" /> PS Release Timelines</h2>
              <button onClick={() => setTimelineSettings([...timelineSettings, { phase: `${timelineSettings.length + 1}`, date: '', title: '', desc: '', status: 'upcoming' }])} className="text-xs font-mono text-accent hover:underline flex items-center gap-1">
                <Plus size={12} /> Add Phase
              </button>
            </div>
            
            <div className="space-y-4">
              {timelineSettings.map((tl, i) => (
                <div key={i} className="border border-border/50 bg-void rounded p-4 relative">
                  <button onClick={() => setTimelineSettings(timelineSettings.filter((_, idx) => idx !== i))} className="absolute top-2 right-2 text-text-muted hover:text-red-400">
                    <X size={14} />
                  </button>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-mono text-text-muted mb-1">Phase Number</label>
                      <input type="text" value={tl.phase} onChange={e => { const newTl = [...timelineSettings]; newTl[i].phase = e.target.value; setTimelineSettings(newTl); }} className={inputCls} />
                    </div>
                    <div>
                      <label className="block text-xs font-mono text-text-muted mb-1">Date</label>
                      <input type="text" value={tl.date} onChange={e => { const newTl = [...timelineSettings]; newTl[i].date = e.target.value; setTimelineSettings(newTl); }} className={inputCls} />
                    </div>
                    <div>
                      <label className="block text-xs font-mono text-text-muted mb-1">Title</label>
                      <input type="text" value={tl.title} onChange={e => { const newTl = [...timelineSettings]; newTl[i].title = e.target.value; setTimelineSettings(newTl); }} className={inputCls} />
                    </div>
                    <div>
                      <label className="block text-xs font-mono text-text-muted mb-1">Status</label>
                      <select value={tl.status} onChange={e => { const newTl = [...timelineSettings]; newTl[i].status = e.target.value; setTimelineSettings(newTl); }} className={inputCls}>
                        <option value="upcoming">Upcoming</option>
                        <option value="active">Active</option>
                        <option value="done">Completed</option>
                      </select>
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-xs font-mono text-text-muted mb-1">Description</label>
                      <textarea value={tl.desc} onChange={e => { const newTl = [...timelineSettings]; newTl[i].desc = e.target.value; setTimelineSettings(newTl); }} className={inputCls} rows={2} />
                    </div>
                  </div>
                </div>
              ))}
              {timelineSettings.length === 0 && (
                <div className="text-center text-text-muted py-6 font-mono text-xs border border-dashed border-border rounded">No timeline phases configured. Home page will show "to be updated soon".</div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Add User Modal */}
      {showAddUser && (
        <div className="fixed inset-0 bg-void/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-panel border border-border rounded-lg w-full max-w-sm shadow-2xl">
            <div className="flex items-center justify-between p-5 border-b border-border">
              <h2 className="font-display text-lg font-bold">Provision Access ID</h2>
              <button onClick={() => setShowAddUser(false)} className="text-text-muted hover:text-white">✕</button>
            </div>
            <form onSubmit={handleAddUser} className="p-5 space-y-4">
              <div>
                <label className="block font-mono text-[10px] text-text-muted uppercase tracking-widest mb-1.5">IIT Code / Username</label>
                <input required type="text" placeholder="e.g. IIT_KANPUR_CL" value={userForm.username} onChange={e => setUserForm({ ...userForm, username: e.target.value })} className={inputCls} />
              </div>
              <div>
                <label className="block font-mono text-[10px] text-text-muted uppercase tracking-widest mb-1.5">Initial Password</label>
                <input required type="password" placeholder="••••••••" value={userForm.password} onChange={e => setUserForm({ ...userForm, password: e.target.value })} className={inputCls} />
              </div>
              <div>
                <label className="block font-mono text-[10px] text-text-muted uppercase tracking-widest mb-1.5">Role</label>
                <select value={userForm.role} onChange={e => setUserForm({ ...userForm, role: e.target.value })} className={inputCls}>
                  <option value="CL">Contingent Leader (CL)</option>
                  <option value="DCL">Deputy CL (DCL)</option>
                  <option value="ADMIN">Administrator</option>
                  <option value="JUDGE">Judge</option>
                </select>
              </div>
              {userForm.role === 'JUDGE' && (
                <div>
                  <label className="block font-mono text-[10px] text-emerald-400 uppercase tracking-widest mb-1.5">Assign to Problem Statement</label>
                  <select required value={userForm.psId} onChange={e => setUserForm({ ...userForm, psId: e.target.value })} className={`${inputCls} border-emerald-500/30 focus:border-emerald-500`}>
                    <option value="" disabled>Select PS...</option>
                    {psList.map(ps => <option key={ps.id} value={ps.id}>{ps.title}</option>)}
                  </select>
                </div>
              )}
              <button type="submit" disabled={loading} className="btn-primary w-full py-2.5 disabled:opacity-50">{loading ? 'Provisioning...' : 'Create Account'}</button>
            </form>
          </div>
        </div>
      )}
      {/* Analytics Modal */}
      {showAnalytics && analyticsPS && (
        <div className="fixed inset-0 bg-void/80 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setShowAnalytics(false)}>
          <div className="bg-panel border border-yellow-500/20 rounded-xl w-full max-w-2xl shadow-2xl max-h-[90vh] flex flex-col" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between p-5 border-b border-border">
              <div>
                <h2 className="font-display text-lg font-bold text-yellow-400 flex items-center gap-2"><Activity size={18} /> PS Analytics</h2>
                <div className="text-xs text-text-muted font-mono mt-0.5">{analyticsPS.title} · <span className="text-accent uppercase">{analyticsPS.domain}</span></div>
              </div>
              <button onClick={() => setShowAnalytics(false)} className="text-text-muted hover:text-white transition-colors">✕</button>
            </div>
            <div className="overflow-y-auto p-6 flex-1">
              {analyticsLoading ? (
                <div className="flex items-center justify-center py-16"><div className="w-8 h-8 border-2 border-yellow-500/30 border-t-yellow-500 rounded-full animate-spin" /></div>
              ) : analyticsData ? (
                <div className="space-y-6">
                  {/* KPI row */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                      { label: 'IITs Registered', val: analyticsData.registrations.length, color: 'text-blue-400', bg: 'bg-blue-500/10 border-blue-500/20' },
                      { label: 'Submissions', val: analyticsData.submissions.length, color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/20' },
                      { label: 'Contentions', val: analyticsData.contentions.length, color: 'text-red-400', bg: 'bg-red-500/10 border-red-500/20' },
                      { label: 'Mid Evals', val: analyticsData.midEvals.length, color: 'text-yellow-400', bg: 'bg-yellow-500/10 border-yellow-500/20' },
                    ].map(s => (
                      <div key={s.label} className={`rounded-xl border p-4 text-center ${s.bg}`}>
                        <div className={`text-3xl font-black font-mono ${s.color}`}>{s.val}</div>
                        <div className="text-[9px] font-mono text-text-muted uppercase tracking-widest mt-1">{s.label}</div>
                      </div>
                    ))}
                  </div>

                  {/* Scores */}
                  {analyticsData.submissions.length > 0 && (
                    <div className="bg-void border border-border rounded-xl p-5">
                      <h3 className="font-bold text-sm mb-4 flex items-center gap-2"><BarChart2 size={14} className="text-yellow-400" /> Score Distribution</h3>
                      <div className="grid grid-cols-3 gap-4 mb-4 text-center">
                        <div><div className="text-2xl font-bold text-yellow-400 font-mono">{analyticsData.avgScore ?? '—'}</div><div className="text-[10px] font-mono text-text-muted uppercase">Avg Score</div></div>
                        <div><div className="text-2xl font-bold text-emerald-400 font-mono">{analyticsData.scored.length > 0 ? Math.max(...analyticsData.scored.map((s: any) => s.score)) : '—'}</div><div className="text-[10px] font-mono text-text-muted uppercase">High Score</div></div>
                        <div><div className="text-2xl font-bold text-blue-400 font-mono">{analyticsData.scored.length}/{analyticsData.submissions.length}</div><div className="text-[10px] font-mono text-text-muted uppercase">Scored</div></div>
                      </div>
                      <div className="space-y-2">
                        {analyticsData.submissions.map((s: any) => (
                          <div key={s.id} className="flex items-center justify-between bg-panel border border-border rounded-md px-4 py-2">
                            <span className="font-bold text-sm">{s.iit}</span>
                            <div className="flex items-center gap-3">
                              {s.score != null ? (
                                <>
                                  <div className="w-32 h-1.5 bg-surface rounded-full overflow-hidden"><div className="h-full bg-emerald-500 rounded-full" style={{ width: `${s.score}%` }} /></div>
                                  <span className="font-mono text-xs text-emerald-400 w-12 text-right">{s.score}/100</span>
                                </>
                              ) : <span className="text-[10px] font-mono text-text-muted uppercase">Pending</span>}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Registration funnel */}
                  <div className="bg-void border border-border rounded-xl p-5">
                    <h3 className="font-bold text-sm mb-3 flex items-center gap-2"><UsersIcon size={14} className="text-blue-400" /> Participation Funnel</h3>
                    <div className="space-y-2">
                      {[{ label: 'Registered', val: analyticsData.registrations.length, color: 'bg-blue-500' },
                        { label: 'Submitted', val: analyticsData.submissions.length, color: 'bg-emerald-500' },
                        { label: 'Scored', val: analyticsData.scored.length, color: 'bg-yellow-500' }].map(row => (
                        <div key={row.label} className="flex items-center gap-3">
                          <span className="text-[10px] font-mono text-text-muted uppercase w-20 text-right">{row.label}</span>
                          <div className="flex-1 h-2 bg-surface rounded-full overflow-hidden">
                            <div className={`h-full ${row.color} rounded-full transition-all`}
                              style={{ width: analyticsData.registrations.length > 0 ? `${(row.val / analyticsData.registrations.length) * 100}%` : '0%' }} />
                          </div>
                          <span className="font-mono text-xs text-text-primary w-8">{row.val}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Deadlines */}
                  <div className="bg-void border border-border rounded-xl p-5">
                    <h3 className="font-bold text-sm mb-3">Deadline Status</h3>
                    <div className="grid grid-cols-2 gap-3">
                      {[{ label: 'Registration', date: analyticsPS.regDeadline }, { label: 'Submission', date: analyticsPS.subDeadline }, { label: 'Contention', date: analyticsPS.contentionDeadline }, { label: 'Mid Eval', date: analyticsPS.midEvalDeadline }].map(d => (
                        <div key={d.label} className="flex items-center justify-between bg-panel border border-border rounded-md px-3 py-2">
                          <span className="text-xs font-mono text-text-muted">{d.label}</span>
                          {d.date ? <span className={`text-[10px] font-mono ${new Date() > new Date(d.date) ? 'text-red-400' : 'text-emerald-400'}`}>{new Date() > new Date(d.date) ? '⏰ Passed' : '✓ Open'}</span> : <span className="text-[10px] font-mono text-text-muted">—</span>}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
