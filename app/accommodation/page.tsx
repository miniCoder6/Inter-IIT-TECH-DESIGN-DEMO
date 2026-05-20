'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Home, Calendar, Users, Utensils, CheckCircle, AlertTriangle } from 'lucide-react';

export default function AccommodationPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [existing, setExisting] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [form, setForm] = useState({
    arrivalDate: '',
    departureDate: '',
    totalMale: '',
    totalFemale: '',
    dietaryPref: 'Veg',
    dietarySpecial: '',
    accessibilityNeeds: '',
    accommodationType: 'Hostel',
    accommodationRequired: true,
  });

  useEffect(() => {
    const init = async () => {
      try {
        const r = await fetch('/api/auth/me', { credentials: 'include' });
        if (!r.ok) { router.push('/login'); return; }
        const d = await r.json();
        if (!['CL', 'DCL', 'ADMIN'].includes(d.role)) { router.push('/login'); return; }
        setUser(d);

        // Fetch existing contingent details
        const contingentRes = await fetch('/api/contingent', { credentials: 'include' });
        if (contingentRes.ok) {
          const data = await contingentRes.json();
          setExisting(data);
          if (data) {
            setForm(prev => ({
              ...prev,
              arrivalDate: data.arrivalDate ? new Date(data.arrivalDate).toISOString().split('T')[0] : '',
              departureDate: data.departureDate ? new Date(data.departureDate).toISOString().split('T')[0] : '',
              dietaryReqs: data.dietaryReqs || '',
              accommodationRequired: data.accommodationRequired ?? true,
            }));
          }
        }
      } catch {
        setMsg({ type: 'error', text: 'Failed to load data.' });
      } finally {
        setLoading(false);
      }
    };
    init();
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setMsg(null);
    try {
      const totalMembers = (parseInt(form.totalMale) || 0) + (parseInt(form.totalFemale) || 0);
      const res = await fetch('/api/contingent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          arrivalDate: form.arrivalDate || null,
          departureDate: form.departureDate || null,
          totalMembers,
          dietaryReqs: `${form.dietaryPref} | Male: ${form.totalMale || 0}, Female: ${form.totalFemale || 0} | Type: ${form.accommodationType}${form.dietarySpecial ? ' | Special: ' + form.dietarySpecial : ''}${form.accessibilityNeeds ? ' | Accessibility: ' + form.accessibilityNeeds : ''}`,
          accommodationRequired: form.accommodationRequired,
        }),
      });
      if (res.ok) {
        setMsg({ type: 'success', text: 'Accommodation preferences saved successfully.' });
        setSubmitted(true);
      } else {
        const d = await res.json();
        setMsg({ type: 'error', text: d.message || 'Failed to save.' });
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
        <div className="absolute top-0 right-1/4 w-[500px] h-[500px] bg-purple-500/5 blur-[120px] rounded-full" />
      </div>

      <div className="max-w-2xl mx-auto px-6 py-12 relative z-10">
        <Link href="/contingent-portal" className="inline-flex items-center gap-2 text-text-muted hover:text-accent font-mono text-xs uppercase tracking-widest transition-colors mb-8">
          <ArrowLeft size={14} /> Back to Dashboard
        </Link>

        <div className="mb-8">
          <div className="text-[10px] font-mono text-purple-400 uppercase tracking-widest mb-2 flex items-center gap-2">
            <Home size={10} /> Accommodation & Logistics
          </div>
          <h1 className="font-display text-4xl font-bold mb-2">Accommodation Request</h1>
          <p className="text-text-muted text-sm font-mono leading-relaxed">
            Provide your contingent&apos;s accommodation preferences and logistical details. This helps the host IIT arrange proper facilities for your team.
          </p>
        </div>

        {submitted && (
          <div className="mb-6 bg-emerald-950/30 border border-emerald-500/30 rounded-xl p-6 text-center">
            <CheckCircle size={36} className="mx-auto text-emerald-400 mb-3" />
            <div className="text-emerald-400 font-bold text-lg mb-1">Saved Successfully</div>
            <p className="text-text-muted text-sm font-mono">Your accommodation preferences have been recorded.</p>
            <Link href="/contingent-portal" className="mt-4 inline-block bg-emerald-600 hover:bg-emerald-500 text-white font-bold uppercase tracking-widest text-xs px-5 py-2.5 rounded-md transition-all">
              Return to Dashboard
            </Link>
          </div>
        )}

        {!submitted && (
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Accommodation Toggle */}
            <div className="bg-panel border border-border rounded-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <div className="font-bold text-sm">Accommodation Required?</div>
                  <div className="text-text-muted text-xs font-mono mt-0.5">Does your contingent need on-campus accommodation?</div>
                </div>
                <button type="button" onClick={() => setForm({...form, accommodationRequired: !form.accommodationRequired})}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${form.accommodationRequired ? 'bg-emerald-500' : 'bg-surface'}`}>
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${form.accommodationRequired ? 'translate-x-6' : 'translate-x-1'}`} />
                </button>
              </div>
            </div>

            {/* Dates */}
            <div className="bg-panel border border-border rounded-xl p-6 space-y-4">
              <h3 className="font-bold flex items-center gap-2">
                <Calendar size={14} className="text-accent" /> Travel Dates
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Arrival Date</label>
                  <input type="date" value={form.arrivalDate} onChange={e => setForm({...form, arrivalDate: e.target.value})} className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Departure Date</label>
                  <input type="date" value={form.departureDate} onChange={e => setForm({...form, departureDate: e.target.value})} className={inputCls} />
                </div>
              </div>
            </div>

            {/* Members */}
            <div className="bg-panel border border-border rounded-xl p-6 space-y-4">
              <h3 className="font-bold flex items-center gap-2">
                <Users size={14} className="text-blue-400" /> Team Composition
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Male Members</label>
                  <input type="number" min="0" value={form.totalMale} onChange={e => setForm({...form, totalMale: e.target.value})} placeholder="0" className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Female Members</label>
                  <input type="number" min="0" value={form.totalFemale} onChange={e => setForm({...form, totalFemale: e.target.value})} placeholder="0" className={inputCls} />
                </div>
              </div>
              <div className="bg-void border border-border/50 rounded-md p-3 text-xs font-mono text-text-muted">
                Total: {(parseInt(form.totalMale) || 0) + (parseInt(form.totalFemale) || 0)} members
              </div>
            </div>

            {/* Dietary */}
            <div className="bg-panel border border-border rounded-xl p-6 space-y-4">
              <h3 className="font-bold flex items-center gap-2">
                <Utensils size={14} className="text-orange-400" /> Dietary Preferences
              </h3>
              <div>
                <label className={labelCls}>Primary Preference</label>
                <div className="grid grid-cols-3 gap-2">
                  {['Veg', 'Non-Veg', 'Mixed'].map(opt => (
                    <button key={opt} type="button" onClick={() => setForm({...form, dietaryPref: opt})}
                      className={`py-2.5 rounded-md text-sm font-bold font-mono border transition-all ${form.dietaryPref === opt ? 'bg-accent/20 border-accent text-accent' : 'bg-void border-border text-text-muted hover:border-accent/50'}`}>
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className={labelCls}>Special Dietary Requirements</label>
                <textarea rows={2} value={form.dietarySpecial} onChange={e => setForm({...form, dietarySpecial: e.target.value})}
                  placeholder="Any allergies, religious restrictions, or special needs..." className={inputCls + ' resize-none'} />
              </div>
              <div>
                <label className={labelCls}>Accommodation Type Preference</label>
                <div className="grid grid-cols-3 gap-2">
                  {['Hostel', 'Hotel', 'No Preference'].map(opt => (
                    <button key={opt} type="button" onClick={() => setForm({...form, accommodationType: opt})}
                      className={`py-2.5 rounded-md text-xs font-bold font-mono border transition-all ${form.accommodationType === opt ? 'bg-purple-500/20 border-purple-500 text-purple-400' : 'bg-void border-border text-text-muted hover:border-purple-500/50'}`}>
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Accessibility */}
            <div className="bg-panel border border-border rounded-xl p-6">
              <div>
                <label className={labelCls}>Accessibility / Special Needs</label>
                <textarea rows={2} value={form.accessibilityNeeds} onChange={e => setForm({...form, accessibilityNeeds: e.target.value})}
                  placeholder="Wheelchair access, hearing assistance, or other specific requirements..." className={inputCls + ' resize-none'} />
              </div>
            </div>

            <div className="bg-yellow-950/20 border border-yellow-500/20 rounded-lg p-4 flex items-start gap-3">
              <AlertTriangle size={14} className="text-yellow-400 flex-shrink-0 mt-0.5" />
              <p className="text-yellow-400/80 text-xs font-mono leading-relaxed">
                Accommodation assignments are subject to availability at the host IIT. Confirmed details will be communicated closer to the event date.
              </p>
            </div>

            {msg && (
              <div className={`p-4 rounded-md text-sm font-mono border ${msg.type === 'success' ? 'bg-emerald-950/30 border-emerald-500/30 text-emerald-400' : 'bg-red-950/30 border-red-500/30 text-red-400'}`}>
                {msg.text}
              </div>
            )}

            <button type="submit" disabled={submitting}
              className="w-full bg-accent hover:bg-accent/80 text-black font-bold uppercase tracking-widest text-sm px-6 py-4 rounded-md transition-all disabled:opacity-50 flex items-center justify-center gap-2">
              {submitting ? 'Saving...' : <><CheckCircle size={16} /> Submit Accommodation Request</>}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
