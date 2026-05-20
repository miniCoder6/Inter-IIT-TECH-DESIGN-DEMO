'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Users, FileText, Upload, Home, LogOut, ArrowRight, Shield, Save,
  CheckCircle, BarChart2, AlertCircle, Calendar, Phone, Mail,
  MapPin, Star, Edit3, Zap, Award, Clock, ChevronRight, RefreshCw,
  UserCheck, Activity, FileArchive
} from 'lucide-react';
import Link from 'next/link';

export default function ContingentPortalPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [details, setDetails] = useState<any>(null);
  const [registrations, setRegistrations] = useState<any[]>([]);
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [psList, setPsList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState({
    clName: '', clEmail: '', clPhone: '',
    dclName: '', dclEmail: '', dclPhone: '',
    totalMembers: '', arrivalDate: '', departureDate: '',
    accommodationRequired: false, dietaryReqs: ''
  });

  useEffect(() => {
    const init = async () => {
      try {
        const r = await fetch('/api/auth/me', { credentials: 'include' });
        if (!r.ok) { router.push('/login'); return; }
        const d = await r.json();
        setUser(d);

        const [detRes, regRes, subRes, psRes] = await Promise.all([
          fetch('/api/contingent/details', { credentials: 'include' }),
          fetch('/api/registrations', { credentials: 'include' }),
          fetch('/api/submissions', { credentials: 'include' }),
          fetch('/api/problem-statements'),
        ]);

        if (detRes.ok) { const det = await detRes.json(); if (det?.clName) setDetails(det); }
        if (regRes.ok) setRegistrations(await regRes.json());
        if (subRes.ok) setSubmissions(await subRes.json());
        if (psRes.ok) setPsList(await psRes.json());
      } catch { } finally { setLoading(false); }
    };
    init();
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true); setMsg('');
    try {
      const res = await fetch('/api/contingent/details', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        credentials: 'include', body: JSON.stringify(form)
      });
      if (res.ok) {
        setMsg('Contingent details saved!');
        const det = await fetch('/api/contingent/details', { credentials: 'include' }).then(r => r.json());
        if (det?.clName) setDetails(det);
        setShowForm(false);
      } else setMsg('Failed to save.');
    } catch { setMsg('Network error.'); }
    finally { setSaving(false); }
  };

  const logout = async () => {
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
    router.push('/login');
  };

  const inputCls = "w-full bg-void border border-border rounded-md px-3 py-2.5 text-sm text-text-primary focus:border-accent focus:outline-none transition-colors font-mono";

  if (loading || !user) return (
    <div className="min-h-screen bg-void flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-accent/30 border-t-accent rounded-full animate-spin" />
    </div>
  );

  // If no details yet, show form
  if (!details || showForm) {
    return (
      <div className="min-h-screen bg-void">
        <div className="bg-panel border-b border-border px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Shield size={16} className="text-accent" />
            <div>
              <div className="font-display text-sm font-bold">Contingent Portal</div>
              <div className="font-mono text-[10px] text-text-muted">{user.username} · {user.role}</div>
            </div>
          </div>
          <button onClick={logout} className="text-text-muted hover:text-red-400 text-xs flex items-center gap-1.5 transition-colors"><LogOut size={13} /> Logout</button>
        </div>

        <div className="max-w-3xl mx-auto px-6 py-12">
          <div className="mb-8">
            <div className="inline-flex items-center gap-2 bg-accent/10 border border-accent/20 rounded-full px-4 py-1.5 text-accent font-mono text-[10px] uppercase tracking-widest mb-4">
              <Zap size={10} /> Step 1 of 2 · Contingent Setup
            </div>
            <h1 className="font-display text-4xl font-bold mb-2">Contingent Details</h1>
            <p className="text-text-muted text-sm font-mono leading-relaxed">
              Complete your contingent profile before accessing competition portals. This data feeds into registration, accommodation, and the verification app.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6 bg-panel border border-border p-8 rounded-xl shadow-2xl">
            {msg && <div className="bg-emerald-950/40 border border-emerald-500/40 text-emerald-400 px-4 py-3 rounded-md font-mono text-xs flex items-center gap-2"><CheckCircle size={14} /> {msg}</div>}

            {/* CL Section */}
            <div>
              <h2 className="text-sm font-bold border-b border-border pb-2 mb-4 flex items-center gap-2 text-accent"><Shield size={14} /> Contingent Leader (CL)</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[['Full Name', 'clName', 'text', true], ['Email', 'clEmail', 'email', true], ['Phone', 'clPhone', 'tel', true]].map(([label, key, type, req]) => (
                  <div key={key as string}>
                    <label className="block text-[10px] font-mono text-text-muted uppercase tracking-widest mb-1.5">{label as string}</label>
                    <input required={req as boolean} type={type as string} value={(form as any)[key as string]} onChange={e => setForm({ ...form, [key as string]: e.target.value })} className={inputCls} />
                  </div>
                ))}
              </div>
            </div>

            {/* DCL Section */}
            <div>
              <h2 className="text-sm font-bold border-b border-border pb-2 mb-4 flex items-center gap-2 text-text-muted"><Shield size={14} /> Deputy Contingent Leader (DCL) — Optional</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[['Full Name', 'dclName', 'text'], ['Email', 'dclEmail', 'email'], ['Phone', 'dclPhone', 'tel']].map(([label, key, type]) => (
                  <div key={key as string}>
                    <label className="block text-[10px] font-mono text-text-muted uppercase tracking-widest mb-1.5">{label as string}</label>
                    <input type={type as string} value={(form as any)[key as string]} onChange={e => setForm({ ...form, [key as string]: e.target.value })} className={inputCls} />
                  </div>
                ))}
              </div>
            </div>

            {/* Logistics */}
            <div>
              <h2 className="text-sm font-bold border-b border-border pb-2 mb-4 flex items-center gap-2"><Users size={14} className="text-accent" /> Contingent & Logistics</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <div>
                  <label className="block text-[10px] font-mono text-text-muted uppercase tracking-widest mb-1.5">Total Members</label>
                  <input required type="number" min="1" value={form.totalMembers} onChange={e => setForm({ ...form, totalMembers: e.target.value })} className={inputCls} />
                </div>
                <div>
                  <label className="block text-[10px] font-mono text-text-muted uppercase tracking-widest mb-1.5">Arrival Date</label>
                  <input type="datetime-local" value={form.arrivalDate} onChange={e => setForm({ ...form, arrivalDate: e.target.value })} className={inputCls} />
                </div>
                <div>
                  <label className="block text-[10px] font-mono text-text-muted uppercase tracking-widest mb-1.5">Departure Date</label>
                  <input type="datetime-local" value={form.departureDate} onChange={e => setForm({ ...form, departureDate: e.target.value })} className={inputCls} />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-mono text-text-muted uppercase tracking-widest mb-1.5">Dietary Requirements</label>
                  <textarea rows={2} value={form.dietaryReqs} onChange={e => setForm({ ...form, dietaryReqs: e.target.value })} placeholder="Any allergies or specific dietary needs..." className={inputCls + " resize-none"} />
                </div>
                <div className="flex flex-col justify-center bg-void border border-border rounded-md p-4">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <button type="button" onClick={() => setForm({ ...form, accommodationRequired: !form.accommodationRequired })}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${form.accommodationRequired ? 'bg-accent' : 'bg-surface'}`}>
                      <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${form.accommodationRequired ? 'translate-x-6' : 'translate-x-1'}`} />
                    </button>
                    <span className="text-sm font-bold">Accommodation Required</span>
                  </label>
                  <p className="text-[10px] font-mono text-text-muted mt-2">Check if your contingent needs on-campus housing.</p>
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              {showForm && <button type="button" onClick={() => setShowForm(false)} className="flex-1 bg-surface border border-border text-text-muted hover:text-text-primary font-bold uppercase tracking-widest text-sm py-3 rounded-md transition-all">Cancel</button>}
              <button type="submit" disabled={saving} className="flex-1 bg-accent hover:bg-accent/80 text-black font-bold uppercase tracking-widest text-sm py-3 rounded-md transition-all disabled:opacity-50 flex items-center justify-center gap-2">
                {saving ? 'Saving...' : <><Save size={16} /> Save Details</>}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  // ─── MAIN DASHBOARD ────────────────────────────────────────────────────────
  const iit = user.username.replace('_CL', '').replace('_DCL', '').replace(/_/g, ' ');
  const mySubmissions = submissions;
  const myRegistrations = registrations;

  const PORTALS = [
    {
      id: 'register',
      name: 'PS Registration',
      tagline: 'Register your team for Problem Statements',
      desc: 'Browse all problem statements and register your team members with their profiles, photos and skills.',
      icon: Users,
      href: '/ps-registrations',
      color: 'blue',
      stat: `${myRegistrations.length} PS Registered`,
      statIcon: UserCheck,
      gradient: 'from-blue-500/20 to-blue-600/5',
      border: 'border-blue-500/20 hover:border-blue-500/50',
      iconBg: 'bg-blue-500/10',
      iconColor: 'text-blue-400',
      cta: 'Register Teams →',
    },
    {
      id: 'submit',
      name: 'Submission Portal',
      tagline: 'Upload your final solutions securely',
      desc: 'Secure S3-backed multipart upload pipeline with resumable transfers. Supports files up to 100GB.',
      icon: Upload,
      href: '/submission',
      color: 'emerald',
      stat: `${mySubmissions.length} Submitted`,
      statIcon: FileArchive,
      gradient: 'from-emerald-500/20 to-emerald-600/5',
      border: 'border-emerald-500/20 hover:border-emerald-500/50',
      iconBg: 'bg-emerald-500/10',
      iconColor: 'text-emerald-400',
      cta: 'Submit Solution →',
    },
    {
      id: 'contention',
      name: 'Contention Portal',
      tagline: 'Dispute scores and monitor results',
      desc: 'Raise formal contentions for unfair scoring. Real-time WebSocket queue with judge review.',
      icon: AlertCircle,
      href: '/contention',
      color: 'red',
      stat: 'Live Results',
      statIcon: Activity,
      gradient: 'from-red-500/20 to-red-600/5',
      border: 'border-red-500/20 hover:border-red-500/50',
      iconBg: 'bg-red-500/10',
      iconColor: 'text-red-400',
      cta: 'Open Portal →',
    },
    {
      id: 'leaderboard',
      name: 'Live Leaderboard',
      tagline: 'Real-time rankings across all IITs',
      desc: 'Track PS-wise and overall standings with live score updates as judges evaluate submissions.',
      icon: BarChart2,
      href: '/leaderboard',
      color: 'yellow',
      stat: `${psList.length} Active PSes`,
      statIcon: Star,
      gradient: 'from-yellow-500/20 to-yellow-600/5',
      border: 'border-yellow-500/20 hover:border-yellow-500/50',
      iconBg: 'bg-yellow-500/10',
      iconColor: 'text-yellow-400',
      cta: 'View Rankings →',
    },
    {
      id: 'accommodation',
      name: 'Accommodation',
      tagline: 'Manage logistics and housing',
      desc: 'Submit accommodation preferences, arrival/departure dates, dietary needs, and accessibility requirements.',
      icon: MapPin,
      href: '/accommodation',
      color: 'purple',
      stat: details.accommodationRequired ? 'Housing Requested' : 'Not Requested',
      statIcon: Home,
      gradient: 'from-purple-500/20 to-purple-600/5',
      border: 'border-purple-500/20 hover:border-purple-500/50',
      iconBg: 'bg-purple-500/10',
      iconColor: 'text-purple-400',
      cta: 'Manage Logistics →',
    },
    {
      id: 'ps',
      name: 'Problem Statements',
      tagline: 'Browse all released statements',
      desc: 'View detailed problem statements, company sponsors, difficulty levels, team size limits, and deadlines.',
      icon: FileText,
      href: '/problem-statement',
      color: 'cyan',
      stat: `${psList.length} Released`,
      statIcon: Award,
      gradient: 'from-cyan-500/20 to-cyan-600/5',
      border: 'border-cyan-500/20 hover:border-cyan-500/50',
      iconBg: 'bg-cyan-500/10',
      iconColor: 'text-cyan-400',
      cta: 'Browse PSes →',
    },
  ];

  return (
    <div className="min-h-screen bg-void text-text-primary">
      {/* Ambient glows */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-1/4 w-[600px] h-[400px] bg-accent/4 blur-[150px] rounded-full" />
        <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-blue-500/4 blur-[150px] rounded-full" />
      </div>

      {/* Top navbar */}
      <header className="sticky top-0 z-50 bg-panel/80 backdrop-blur-xl border-b border-border px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-accent/10 border border-accent/20 flex items-center justify-center">
            <Shield size={14} className="text-accent" />
          </div>
          <div>
            <div className="font-display text-sm font-bold tracking-wide">Contingent Portal</div>
            <div className="font-mono text-[9px] text-text-muted uppercase tracking-wider">{user.username} · {user.role}</div>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/" className="text-text-muted hover:text-accent text-xs transition-colors flex items-center gap-1.5 font-mono"><Home size={12} /> Main Site</Link>
          <button onClick={() => setShowForm(true)} className="text-text-muted hover:text-accent text-xs transition-colors flex items-center gap-1.5 font-mono"><Edit3 size={12} /> Edit Details</button>
          <button onClick={logout} className="text-text-muted hover:text-red-400 text-xs transition-colors flex items-center gap-1.5 font-mono"><LogOut size={12} /> Logout</button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-10 relative z-10">
        {/* Hero greeting */}
        <div className="mb-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="text-[10px] font-mono text-accent uppercase tracking-[0.3em] mb-2 flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" /> Live · Inter IIT Tech Meet
            </div>
            <h1 className="font-display text-4xl md:text-5xl font-black mb-2 bg-gradient-to-r from-white to-white/60 bg-clip-text text-transparent">
              Welcome, {iit}
            </h1>
            <p className="text-text-muted font-mono text-sm">
              Logged in as <span className="text-accent">{user.username}</span> · {user.role} · {myRegistrations.length} PS registered · {mySubmissions.length} submitted
            </p>
          </div>

          {/* Quick stats */}
          <div className="flex gap-3">
            {[
              { label: 'Registered', val: myRegistrations.length, color: 'text-blue-400' },
              { label: 'Submitted', val: mySubmissions.length, color: 'text-emerald-400' },
              { label: 'Members', val: details.totalMembers, color: 'text-purple-400' },
            ].map(s => (
              <div key={s.label} className="bg-panel border border-border rounded-xl px-5 py-3 text-center min-w-[80px]">
                <div className={`text-2xl font-black font-mono ${s.color}`}>{s.val}</div>
                <div className="text-[9px] font-mono text-text-muted uppercase tracking-widest mt-0.5">{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Contingent info strip */}
        <div className="bg-panel border border-border rounded-xl p-5 mb-10 grid grid-cols-2 md:grid-cols-4 gap-5">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-md bg-accent/10 flex items-center justify-center flex-shrink-0 mt-0.5"><Shield size={14} className="text-accent" /></div>
            <div>
              <div className="text-[9px] font-mono text-text-muted uppercase tracking-widest mb-0.5">Contingent Leader</div>
              <div className="font-bold text-sm">{details.clName}</div>
              <div className="text-[10px] text-text-muted font-mono mt-0.5 flex items-center gap-1"><Mail size={9} /> {details.clEmail}</div>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-md bg-text-muted/10 flex items-center justify-center flex-shrink-0 mt-0.5"><Shield size={14} className="text-text-muted" /></div>
            <div>
              <div className="text-[9px] font-mono text-text-muted uppercase tracking-widest mb-0.5">Deputy CL</div>
              <div className="font-bold text-sm">{details.dclName || '—'}</div>
              <div className="text-[10px] text-text-muted font-mono mt-0.5">{details.dclEmail || 'Not assigned'}</div>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-md bg-blue-500/10 flex items-center justify-center flex-shrink-0 mt-0.5"><Calendar size={14} className="text-blue-400" /></div>
            <div>
              <div className="text-[9px] font-mono text-text-muted uppercase tracking-widest mb-0.5">Arrival</div>
              <div className="font-bold text-sm">{details.arrivalDate ? new Date(details.arrivalDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : '—'}</div>
              <div className="text-[10px] text-text-muted font-mono mt-0.5">{details.accommodationRequired ? '🏠 Housing Booked' : 'No Housing'}</div>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-md bg-purple-500/10 flex items-center justify-center flex-shrink-0 mt-0.5"><Phone size={14} className="text-purple-400" /></div>
            <div>
              <div className="text-[9px] font-mono text-text-muted uppercase tracking-widest mb-0.5">CL Contact</div>
              <div className="font-bold text-sm">{details.clPhone}</div>
              <div className="text-[10px] text-text-muted font-mono mt-0.5">{details.totalMembers} total members</div>
            </div>
          </div>
        </div>

        {/* ── PORTALS GRID ── */}
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-2xl font-bold">Competition Portals</h2>
          <span className="text-[10px] font-mono text-text-muted uppercase tracking-widest">{PORTALS.length} portals available</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-12">
          {PORTALS.map(p => {
            const Icon = p.icon;
            const StatIcon = p.statIcon;
            return (
              <Link key={p.id} href={p.href}
                className={`group relative bg-panel border ${p.border} rounded-2xl p-6 transition-all duration-300 hover:shadow-2xl hover:-translate-y-1 overflow-hidden block`}>

                {/* Gradient background on hover */}
                <div className={`absolute inset-0 bg-gradient-to-br ${p.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-300`} />

                {/* Glow spot */}
                <div className="absolute -top-10 -right-10 w-32 h-32 rounded-full bg-current opacity-0 group-hover:opacity-5 blur-2xl transition-opacity" />

                <div className="relative z-10">
                  {/* Header row */}
                  <div className="flex items-start justify-between mb-5">
                    <div className={`w-12 h-12 rounded-xl ${p.iconBg} flex items-center justify-center transition-transform group-hover:scale-110 duration-300`}>
                      <Icon size={22} className={p.iconColor} />
                    </div>
                    <div className={`flex items-center gap-1.5 text-[10px] font-mono ${p.iconColor} bg-current/10 px-2.5 py-1 rounded-full`}>
                      <StatIcon size={9} />
                      {p.stat}
                    </div>
                  </div>

                  {/* Text */}
                  <div className="mb-4">
                    <h3 className="font-display font-bold text-lg mb-0.5 group-hover:text-white transition-colors">{p.name}</h3>
                    <div className={`text-[10px] font-mono uppercase tracking-widest ${p.iconColor} mb-2`}>{p.tagline}</div>
                    <p className="text-text-muted text-xs leading-relaxed">{p.desc}</p>
                  </div>

                  {/* CTA */}
                  <div className={`flex items-center text-xs font-bold font-mono ${p.iconColor} group-hover:translate-x-1 transition-transform duration-200`}>
                    {p.cta} <ChevronRight size={12} className="ml-1" />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Registered PSes summary */}
        {myRegistrations.length > 0 && (
          <div className="bg-panel border border-border rounded-xl p-6 mb-8">
            <h2 className="font-display text-lg font-bold mb-4 flex items-center gap-2">
              <UserCheck size={16} className="text-blue-400" /> Your Registered Problem Statements
            </h2>
            <div className="space-y-3">
              {myRegistrations.map((reg: any) => {
                const ps = psList.find(p => p.id === reg.psId);
                const submitted = submissions.some(s => s.psId === reg.psId);
                return (
                  <div key={reg.id} className="flex items-center justify-between bg-void border border-border rounded-lg px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className={`w-2 h-2 rounded-full ${submitted ? 'bg-emerald-500' : 'bg-yellow-500'}`} />
                      <div>
                        <div className="font-bold text-sm">{ps?.title || reg.psId}</div>
                        <div className="text-[10px] font-mono text-text-muted uppercase tracking-widest">{ps?.domain || '—'}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded border ${submitted ? 'text-emerald-400 border-emerald-500/20 bg-emerald-500/10' : 'text-yellow-400 border-yellow-500/20 bg-yellow-500/10'}`}>
                        {submitted ? 'Submitted' : 'Pending'}
                      </span>
                      <Link href={`/submission`} className="text-[10px] font-mono text-text-muted hover:text-accent transition-colors uppercase tracking-widest flex items-center gap-1">
                        Submit <ArrowRight size={10} />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Footer note */}
        <div className="text-center text-[10px] font-mono text-text-muted/40 uppercase tracking-widest">
          Inter IIT Tech Meet · All portal access is role-enforced · Sessions expire on logout
        </div>
      </main>
    </div>
  );
}
