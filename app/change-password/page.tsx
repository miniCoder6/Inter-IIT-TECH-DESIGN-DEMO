'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Lock, Eye, EyeOff, Shield } from 'lucide-react';

export default function ChangePasswordPage() {
  const router = useRouter();
  const [form, setForm] = useState({ newPassword: '', confirmPassword: '' });
  const [showNew, setShowNew] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (form.newPassword !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (form.newPassword.length < 12) {
      setError('Password must be at least 12 characters.');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ newPassword: form.newPassword }),
      });
      if (res.ok) router.push('/contingent-portal');
      else {
        const d = await res.json();
        setError(d.message || 'Failed to change password.');
      }
    } catch { setError('Network error.'); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-void flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="bg-panel border border-border rounded-sm p-8 shadow-deep relative">
          <div className="absolute top-0 left-0 w-5 h-5 border-t border-l border-accent" />
          <div className="absolute top-0 right-0 w-5 h-5 border-t border-r border-accent" />
          <div className="absolute bottom-0 left-0 w-5 h-5 border-b border-l border-accent" />
          <div className="absolute bottom-0 right-0 w-5 h-5 border-b border-r border-accent" />
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-12 h-12 bg-accent/10 border border-accent/30 rounded-sm mb-4">
              <Shield size={20} className="text-accent" />
            </div>
            <h1 className="font-display text-xl font-bold text-text-primary">Set New Password</h1>
            <p className="text-text-muted text-sm mt-2">This is a one-time required action. After this, only your IIT is responsible for account security.</p>
          </div>
          {error && <div className="bg-red-950/30 border border-red-800/40 text-red-300 text-xs px-3 py-2.5 rounded-sm mb-5">{error}</div>}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block font-mono text-[10px] text-muted uppercase tracking-widest mb-1.5">New Password</label>
              <div className="relative">
                <Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
                <input type={showNew ? 'text' : 'password'} value={form.newPassword}
                  onChange={e => setForm({...form, newPassword: e.target.value})}
                  className="input-field pl-10 pr-10" placeholder="Min 12 characters" required />
                <button type="button" onClick={() => setShowNew(!showNew)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-accent transition-colors">
                  {showNew ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
            </div>
            <div>
              <label className="block font-mono text-[10px] text-muted uppercase tracking-widest mb-1.5">Confirm Password</label>
              <div className="relative">
                <Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
                <input type="password" value={form.confirmPassword}
                  onChange={e => setForm({...form, confirmPassword: e.target.value})}
                  className="input-field pl-10" placeholder="Repeat password" required />
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full disabled:opacity-60">
              {loading ? 'Setting...' : 'Set Password & Continue'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
