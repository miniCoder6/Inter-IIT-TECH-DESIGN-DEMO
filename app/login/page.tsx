'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Eye, EyeOff, Lock, User, AlertCircle, Shield } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const router = useRouter();
  const [form, setForm] = useState({ username: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);
  const [error, setError] = useState('');
  const [mounted, setMounted] = useState(false);

  // Check if already logged in — redirect immediately
  useEffect(() => {
    setMounted(true);
    fetch('/api/auth/me', { credentials: 'include' })
      .then(r => {
        if (!r.ok) throw new Error();
        return r.json();
      })
      .then(d => {
        // Already logged in — redirect based on role
        if (d.role === 'ADMIN') {
          window.location.href = '/admin';
        } else {
          window.location.href = '/contingent-portal';
        }
      })
      .catch(() => {
        // Not logged in — show form
        setChecking(false);
      });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
        credentials: 'include',
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || 'Invalid credentials. Please try again.');
        return;
      }

      // Hard redirect to ensure cookie is sent on next request
      if (data.role === 'ADMIN') {
        window.location.href = '/admin';
      } else {
        window.location.href = '/contingent-portal';
      }
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Show spinner while checking existing session
  if (checking) {
    return (
      <div className="min-h-screen bg-void flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-accent/30 border-t-accent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-void flex items-center justify-center px-4 relative overflow-hidden">
      {/* Background */}
      <div
        className="absolute inset-0 z-0"
        style={{
          backgroundImage:
            'linear-gradient(rgba(232,197,71,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(232,197,71,0.03) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
        }}
      />
      <div className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_center,rgba(232,197,71,0.05)_0%,transparent_65%)]" />

      {/* Card */}
      <div
        className={`relative z-10 w-full max-w-md transition-all duration-700 ${
          mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
        }`}
      >
        {/* Corner accents */}
        <div className="absolute -top-px -left-px w-6 h-6 border-t border-l border-accent" />
        <div className="absolute -top-px -right-px w-6 h-6 border-t border-r border-accent" />
        <div className="absolute -bottom-px -left-px w-6 h-6 border-b border-l border-accent" />
        <div className="absolute -bottom-px -right-px w-6 h-6 border-b border-r border-accent" />

        <div className="bg-panel border border-border rounded-sm p-8 shadow-deep">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-12 h-12 bg-accent/10 border border-accent/30 rounded-sm mb-4">
              <Shield size={20} className="text-accent" />
            </div>
            <h1 className="font-display text-2xl font-bold text-text-primary tracking-wide">
              Secure Login
            </h1>
            <p className="text-text-muted text-sm mt-2">
              Contingent Leader / Admin Access Only
            </p>
            <div className="mt-3 flex items-center justify-center gap-2">
              <div className="h-px flex-1 bg-border" />
              <span className="font-mono text-[9px] text-muted tracking-widest">INTER IIT TECH MEET</span>
              <div className="h-px flex-1 bg-border" />
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="flex items-center gap-2 bg-red-950/30 border border-red-800/40 rounded-sm px-3 py-2.5 mb-6">
              <AlertCircle size={14} className="text-red-400 flex-shrink-0" />
              <p className="text-red-300 text-xs">{error}</p>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block font-mono text-[10px] text-muted uppercase tracking-widest mb-2">
                Username / IIT Code
              </label>
              <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2">
                  <User size={14} className="text-muted" />
                </div>
                <input
                  type="text"
                  value={form.username}
                  onChange={(e) => setForm({ ...form, username: e.target.value })}
                  className="input-field pl-10"
                  placeholder="e.g. IIT_BOM_CL"
                  required
                  autoComplete="username"
                />
              </div>
            </div>

            <div>
              <label className="block font-mono text-[10px] text-muted uppercase tracking-widest mb-2">
                Password
              </label>
              <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2">
                  <Lock size={14} className="text-muted" />
                </div>
                <input
                  type={showPass ? 'text' : 'password'}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="input-field pl-10 pr-10"
                  placeholder="Enter your password"
                  required
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-accent transition-colors"
                >
                  {showPass ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-void/40 border-t-void rounded-full animate-spin" />
                  Authenticating...
                </>
              ) : (
                <>
                  <Lock size={14} />
                  Access Portal
                </>
              )}
            </button>
          </form>

          {/* Security note */}
          <div className="mt-6 pt-5 border-t border-border/50">
            <div className="flex items-start gap-2">
              <Shield size={12} className="text-accent/60 mt-0.5 flex-shrink-0" />
              <p className="text-muted text-[10px] leading-relaxed font-mono">
                This portal uses encrypted JWT tokens with HttpOnly cookies.
                All portals require a valid IIT Contingent Leader login. 
                Unauthorized access attempts are logged and audited.
              </p>
            </div>
          </div>

          {/* Back link */}
          <div className="mt-4 text-center">
            <Link href="/" className="text-muted hover:text-accent text-xs transition-colors">
              ← Back to main site
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
