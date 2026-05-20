'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, UserPlus, Key, Shield, CheckCircle, Eye, EyeOff } from 'lucide-react';

export default function AdminRegistrationPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [createdUsers, setCreatedUsers] = useState<any[]>([]);

  const [form, setForm] = useState({
    username: '',
    password: '',
    confirmPassword: '',
    role: 'CL',
    iit: '',
    psId: '',
  });

  const [psList, setPsList] = useState<any[]>([]);

  useEffect(() => {
    const init = async () => {
      try {
        const r = await fetch('/api/auth/me', { credentials: 'include' });
        if (!r.ok) { router.push('/login'); return; }
        const d = await r.json();
        if (d.role !== 'ADMIN') { router.push('/login'); return; }
        setUser(d);

        const psRes = await fetch('/api/admin/problem-statements', { credentials: 'include' });
        if (psRes.ok) setPsList(await psRes.json());
      } catch {
        setMsg({ type: 'error', text: 'Failed to initialize.' });
      } finally {
        setLoading(false);
      }
    };
    init();
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      setMsg({ type: 'error', text: 'Passwords do not match.' });
      return;
    }
    if (form.password.length < 8) {
      setMsg({ type: 'error', text: 'Password must be at least 8 characters.' });
      return;
    }
    setSubmitting(true);
    setMsg(null);
    try {
      const payload: any = {
        username: form.username,
        password: form.password,
        role: form.role,
      };
      if (form.role === 'JUDGE' && form.psId) payload.psId = form.psId;

      const res = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok) {
        setMsg({ type: 'success', text: `User "${form.username}" created successfully as ${form.role}.` });
        setCreatedUsers(prev => [...prev, { username: form.username, role: form.role, psId: form.psId }]);
        setForm({ username: '', password: '', confirmPassword: '', role: 'CL', iit: '', psId: '' });
      } else {
        setMsg({ type: 'error', text: data.message || 'Failed to create user.' });
      }
    } catch {
      setMsg({ type: 'error', text: 'Network error. Please try again.' });
    } finally {
      setSubmitting(false);
    }
  };

  const inputCls = 'w-full bg-void border border-border rounded-md px-4 py-2.5 text-sm text-text-primary font-mono focus:outline-none focus:border-accent transition-colors';
  const labelCls = 'block text-[10px] font-mono text-text-muted uppercase tracking-widest mb-1.5';

  if (loading) return (
    <div className="min-h-screen bg-void flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-accent/30 border-t-accent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="min-h-screen bg-void text-text-primary">
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-0 w-[400px] h-[400px] bg-accent/5 blur-[100px] rounded-full" />
      </div>

      <div className="max-w-2xl mx-auto px-6 py-12 relative z-10">
        <Link href="/admin" className="inline-flex items-center gap-2 text-text-muted hover:text-accent font-mono text-xs uppercase tracking-widest transition-colors mb-8">
          <ArrowLeft size={14} /> Back to Admin
        </Link>

        <div className="mb-8">
          <div className="text-[10px] font-mono text-accent uppercase tracking-widest mb-2 flex items-center gap-2">
            <Shield size={10} /> Admin Control · User Provisioning
          </div>
          <h1 className="font-display text-4xl font-bold mb-2">Admin Registration</h1>
          <p className="text-text-muted text-sm font-mono leading-relaxed">
            Create new user accounts for contingent leaders, organizers, or judges. All credentials should be distributed securely to the respective IITs.
          </p>
        </div>

        {/* Created Users Session Log */}
        {createdUsers.length > 0 && (
          <div className="bg-panel border border-emerald-500/20 rounded-xl p-5 mb-6">
            <div className="text-[10px] font-mono text-emerald-400 uppercase tracking-widest mb-3 flex items-center gap-2">
              <CheckCircle size={10} /> Created This Session
            </div>
            <div className="space-y-2">
              {createdUsers.map((u, i) => (
                <div key={i} className="flex items-center justify-between bg-void border border-border rounded-md px-3 py-2">
                  <div className="flex items-center gap-3">
                    <Key size={12} className="text-accent" />
                    <span className="font-mono text-sm">{u.username}</span>
                  </div>
                  <span className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded border ${u.role === 'ADMIN' ? 'text-red-400 border-red-500/20 bg-red-500/10' : u.role === 'JUDGE' ? 'text-blue-400 border-blue-500/20 bg-blue-500/10' : 'text-emerald-400 border-emerald-500/20 bg-emerald-500/10'}`}>{u.role}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="bg-panel border border-border rounded-xl p-6">
          <h2 className="font-display text-lg font-bold mb-6 flex items-center gap-2">
            <UserPlus size={18} className="text-accent" /> Provision New Account
          </h2>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className={labelCls}>Role *</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { value: 'CL', label: 'Contingent Leader' },
                  { value: 'DCL', label: 'Deputy CL' },
                  { value: 'JUDGE', label: 'Judge' },
                ].map(opt => (
                  <button key={opt.value} type="button" onClick={() => setForm({...form, role: opt.value})}
                    className={`py-3 rounded-md text-xs font-bold font-mono border transition-all ${form.role === opt.value ? 'bg-accent/20 border-accent text-accent' : 'bg-void border-border text-text-muted hover:border-accent/50'}`}>
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className={labelCls}>Username *</label>
              <input required type="text" value={form.username} onChange={e => setForm({...form, username: e.target.value})}
                placeholder={form.role === 'CL' ? 'e.g. IIT_BOMBAY_CL' : form.role === 'JUDGE' ? 'e.g. judge_ps01' : 'e.g. IIT_BOMBAY_DCL'}
                className={inputCls} />
              <div className="text-[10px] font-mono text-text-muted mt-1">Convention: IITNAME_CL or IITNAME_DCL or judge_psname</div>
            </div>

            {form.role === 'JUDGE' && (
              <div>
                <label className={labelCls}>Assign Problem Statement *</label>
                <select required={form.role === 'JUDGE'} value={form.psId} onChange={e => setForm({...form, psId: e.target.value})} className={inputCls}>
                  <option value="">Select PS to assign...</option>
                  {psList.map(ps => (
                    <option key={ps.id} value={ps.id}>{ps.title} ({ps.domain})</option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className={labelCls}>Password *</label>
              <div className="relative">
                <input required type={showPassword ? 'text' : 'password'} value={form.password} onChange={e => setForm({...form, password: e.target.value})}
                  placeholder="Min. 8 characters" className={inputCls + ' pr-10'} />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-accent transition-colors">
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <div>
              <label className={labelCls}>Confirm Password *</label>
              <input required type={showPassword ? 'text' : 'password'} value={form.confirmPassword} onChange={e => setForm({...form, confirmPassword: e.target.value})}
                placeholder="Re-enter password" className={`${inputCls} ${form.confirmPassword && form.password !== form.confirmPassword ? 'border-red-500/50' : ''}`} />
              {form.confirmPassword && form.password !== form.confirmPassword && (
                <div className="text-red-400 text-[10px] font-mono mt-1">Passwords do not match</div>
              )}
            </div>

            {msg && (
              <div className={`p-3 rounded-md text-sm font-mono border ${msg.type === 'success' ? 'bg-emerald-950/30 border-emerald-500/30 text-emerald-400' : 'bg-red-950/30 border-red-500/30 text-red-400'}`}>
                {msg.text}
              </div>
            )}

            <button type="submit" disabled={submitting}
              className="w-full bg-accent hover:bg-accent/80 text-black font-bold uppercase tracking-widest text-sm px-6 py-4 rounded-md transition-all disabled:opacity-50 flex items-center justify-center gap-2">
              {submitting ? 'Creating...' : <><UserPlus size={16} /> Create Account</>}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
