'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  Search, Zap, Target, Layers, Feather, FlaskConical, Clock, Lock,
  FileText, X, ExternalLink, Download, Users, Calendar, Award,
  ArrowRight, BookOpen, Eye, ChevronRight
} from 'lucide-react';

interface PS {
  id: string;
  title: string;
  company?: string;
  domain: string;
  description: string;
  maxTeamSize?: number;
  pdfUrl?: string;
  coverImageUrl?: string;
  regDeadline?: string;
  subDeadline?: string;
  contentionDeadline?: string;
  midEvalDeadline?: string;
  createdAt?: string;
}

const DOMAINS = [
  { id: 'all',      label: 'All',       icon: null,          color: '#E8C547', glow: 'rgba(232,197,71,0.15)'   },
  { id: 'high-prep',label: 'High Prep', icon: Zap,           color: '#FF6B35', glow: 'rgba(255,107,53,0.15)'   },
  { id: 'mid-prep', label: 'Mid Prep',  icon: Target,        color: '#E8C547', glow: 'rgba(232,197,71,0.15)'   },
  { id: 'low-prep', label: 'Low Prep',  icon: Layers,        color: '#3ABEFF', glow: 'rgba(58,190,255,0.15)'   },
  { id: 'no-prep',  label: 'No Prep',   icon: Feather,       color: '#A78BFA', glow: 'rgba(167,139,250,0.15)'  },
  { id: 'research', label: 'Research',  icon: FlaskConical,  color: '#34D399', glow: 'rgba(52,211,153,0.15)'   },
];
const DOMAIN_MAP = Object.fromEntries(DOMAINS.slice(1).map(d => [d.id, d]));

// Geometric placeholder gradients for cards without a cover image
const CARD_BG: Record<string, string> = {
  'high-prep': 'linear-gradient(135deg, #1a0e0a 0%, #0f0704 100%)',
  'mid-prep':  'linear-gradient(135deg, #18150a 0%, #0c0b05 100%)',
  'low-prep':  'linear-gradient(135deg, #0a1520 0%, #050b10 100%)',
  'no-prep':   'linear-gradient(135deg, #100a1a 0%, #08050d 100%)',
  'research':  'linear-gradient(135deg, #0a1a12 0%, #050d08 100%)',
};

export default function ProblemStatementPage() {
  const [selected, setSelected] = useState('all');
  const [search, setSearch] = useState('');
  const [psList, setPsList] = useState<PS[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPS, setSelectedPS] = useState<PS | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  useEffect(() => {
    fetch('/api/problem-statements')
      .then(r => r.ok ? r.json() : [])
      .then(d => { setPsList(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  // ESC to close
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') handleClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  });

  const openPS = (ps: PS) => {
    setSelectedPS(ps);
    document.body.style.overflow = 'hidden';
    // Small delay so CSS transition fires
    requestAnimationFrame(() => requestAnimationFrame(() => setModalVisible(true)));
  };

  const handleClose = useCallback(() => {
    setModalVisible(false);
    setTimeout(() => { setSelectedPS(null); document.body.style.overflow = ''; }, 300);
  }, []);

  const filtered = psList.filter(ps => {
    const domOk = selected === 'all' || ps.domain === selected;
    const srchOk = !search ||
      ps.title.toLowerCase().includes(search.toLowerCase()) ||
      (ps.company ?? '').toLowerCase().includes(search.toLowerCase()) ||
      ps.description.toLowerCase().includes(search.toLowerCase());
    return domOk && srchOk;
  });

  const counts = psList.reduce((a, p) => { a[p.domain] = (a[p.domain] || 0) + 1; return a; }, {} as Record<string, number>);

  return (
    <div className="min-h-screen bg-void pt-20">

      {/* ── HERO ─────────────────────────────────────────────────────────── */}
      <div className="relative py-20 overflow-hidden">
        <div className="absolute inset-0"
          style={{ backgroundImage: 'linear-gradient(rgba(232,197,71,0.04) 1px,transparent 1px),linear-gradient(90deg,rgba(232,197,71,0.04) 1px,transparent 1px)', backgroundSize: '60px 60px' }} />
        <div className="absolute top-0 left-1/3 w-[600px] h-[400px] rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(ellipse,rgba(232,197,71,0.06) 0%,transparent 70%)' }} />
        <div className="absolute bottom-0 right-1/4 w-[400px] h-[300px] rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(ellipse,rgba(255,107,53,0.05) 0%,transparent 70%)' }} />

        <div className="relative max-w-7xl mx-auto px-6 text-center">
          <div className="inline-flex items-center gap-2 bg-panel border border-accent/20 rounded-full px-4 py-2 text-accent font-mono text-[10px] uppercase tracking-[0.3em] mb-6">
            <BookOpen size={10} /> {psList.length} Problem Statements
          </div>
          <h1 className="font-display text-6xl md:text-8xl font-black mb-4 leading-none"
            style={{ background: 'linear-gradient(180deg, #ffffff 0%, rgba(255,255,255,0.45) 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Problem<br />Statements
          </h1>
          <p className="text-text-muted text-sm max-w-md mx-auto font-mono leading-relaxed">
            Five domains. One mission. Click any card to explore the full statement.
          </p>
          {/* Domain pills */}
          <div className="flex flex-wrap gap-3 justify-center mt-10">
            {DOMAINS.slice(1).map(d => {
              const Icon = d.icon!;
              return (
                <div key={d.id} className="flex items-center gap-2 bg-panel border border-border/60 rounded-full px-4 py-2 text-xs font-mono hover:border-white/20 transition-colors">
                  <Icon size={11} style={{ color: d.color }} />
                  <span className="text-text-muted">{d.label}</span>
                  <span className="font-bold tabular-nums" style={{ color: d.color }}>{counts[d.id] ?? 0}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 pb-24">

        {/* ── FILTER BAR ─────────────────────────────────────────────────── */}
        <div className="sticky top-20 z-20 -mx-6 px-6 py-4 mb-8 border-b border-border/30"
          style={{ background: 'rgba(3,5,8,0.85)', backdropFilter: 'blur(20px)' }}>
          <div className="flex flex-col sm:flex-row gap-3">
            {/* Search */}
            <div className="relative flex-1">
              <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted" />
              <input
                type="text" value={search} onChange={e => setSearch(e.target.value)}
                placeholder="Search by title, company or keyword…"
                className="w-full bg-panel border border-border rounded-xl pl-10 pr-10 py-2.5 text-sm text-text-primary focus:outline-none focus:border-accent/50 font-mono transition-colors"
              />
              {search && (
                <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-white transition-colors">
                  <X size={14} />
                </button>
              )}
            </div>
            {/* Domain tabs */}
            <div className="flex flex-wrap gap-2">
              {DOMAINS.map(d => {
                const Icon = d.icon;
                const active = selected === d.id;
                return (
                  <button key={d.id} onClick={() => setSelected(d.id)}
                    className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-mono border transition-all duration-200 ${active ? 'text-void font-bold border-transparent' : 'border-border text-text-muted hover:border-white/20 hover:text-text-primary'}`}
                    style={active ? { background: d.color, borderColor: d.color } : {}}>
                    {Icon && <Icon size={11} style={!active ? { color: d.color } : {}} />}
                    {d.label}
                    {d.id !== 'all' && <span className={`text-[9px] opacity-70 tabular-nums`}>{counts[d.id] ?? 0}</span>}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="text-[10px] font-mono text-text-muted/50 mb-6 uppercase tracking-widest">
          Showing {filtered.length} of {psList.length} statements
        </div>

        {/* ── CARD GRID ──────────────────────────────────────────────────── */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="rounded-2xl overflow-hidden border border-border/40">
                <div className="h-48 shimmer" />
                <div className="bg-panel p-5 space-y-3">
                  <div className="h-4 shimmer rounded" />
                  <div className="h-3 shimmer rounded w-2/3" />
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-28">
            <div className="w-16 h-16 rounded-2xl bg-panel border border-border flex items-center justify-center mx-auto mb-4">
              <Search size={22} className="text-text-muted/40" />
            </div>
            <div className="font-display text-xl font-bold text-text-muted mb-1">No results found</div>
            <div className="text-text-muted/50 text-sm font-mono">Try adjusting your search or filter</div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((ps, idx) => {
              const domain = DOMAIN_MAP[ps.domain];
              const color = domain?.color || '#E8C547';
              const regOpen = ps.regDeadline && new Date() < new Date(ps.regDeadline);
              return (
                <button
                  key={ps.id}
                  onClick={() => openPS(ps)}
                  className="group text-left rounded-2xl overflow-hidden border border-border/60 hover:border-white/25 transition-all duration-300 hover:shadow-2xl hover:-translate-y-1.5 focus:outline-none focus:ring-2 focus:ring-accent/40"
                  style={{ animationDelay: `${idx * 40}ms`, boxShadow: `0 0 0 0 ${color}00` }}
                >
                  {/* Cover */}
                  <div className="relative h-48 overflow-hidden" style={{ background: CARD_BG[ps.domain] || CARD_BG['research'] }}>
                    {ps.coverImageUrl ? (
                      <img src={ps.coverImageUrl} alt={ps.title}
                        className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out" />
                    ) : (
                      <div className="absolute inset-0">
                        {/* Geometric shapes */}
                        <div className="absolute top-4 right-4 w-28 h-28 rounded-full opacity-10 border-2" style={{ borderColor: color }} />
                        <div className="absolute top-10 right-10 w-16 h-16 rounded-full opacity-15 border" style={{ borderColor: color }} />
                        <div className="absolute bottom-6 left-6 w-10 h-10 rounded-full opacity-20" style={{ background: `${color}40` }} />
                        <div className="absolute top-6 left-1/2 w-32 h-px opacity-10" style={{ background: `linear-gradient(90deg, transparent, ${color}, transparent)` }} />
                      </div>
                    )}

                    {/* Gradient overlay — always on top of image */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />

                    {/* Domain badge */}
                    <div className="absolute top-3 left-3">
                      <span className="flex items-center gap-1.5 text-[9px] font-mono uppercase px-2.5 py-1 rounded-full border backdrop-blur-sm"
                        style={{ color, borderColor: `${color}50`, background: `${color}18` }}>
                        {domain?.icon && <domain.icon size={8} />}
                        {domain?.label || ps.domain}
                      </span>
                    </div>

                    {/* PDF chip */}
                    {ps.pdfUrl && (
                      <div className="absolute top-3 right-3 flex items-center gap-1 text-[9px] font-mono bg-black/60 backdrop-blur-sm border border-white/10 text-white/60 px-2 py-1 rounded-full">
                        <FileText size={8} /> PDF
                      </div>
                    )}

                    {/* Registration status */}
                    <div className="absolute bottom-3 right-3">
                      {regOpen ? (
                        <div className="flex items-center gap-1.5 bg-emerald-500/20 backdrop-blur-sm border border-emerald-500/30 text-emerald-400 text-[9px] font-mono px-2 py-1 rounded-full">
                          <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                          Open
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 bg-black/40 backdrop-blur-sm border border-white/10 text-white/40 text-[9px] font-mono px-2 py-1 rounded-full">
                          <Lock size={7} /> Closed
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Card body */}
                  <div className="bg-panel p-5 border-t border-border/30">
                    <h3 className="font-display font-bold text-base text-text-primary group-hover:text-white transition-colors leading-snug line-clamp-2 mb-1">
                      {ps.title}
                    </h3>
                    {ps.company && (
                      <div className="flex items-center gap-1.5 text-[11px] font-mono text-text-muted mb-2">
                        <Award size={9} style={{ color }} />{ps.company}
                      </div>
                    )}
                    <p className="text-text-muted/70 text-xs leading-relaxed line-clamp-2 mb-4">{ps.description}</p>
                    <div className="flex items-center justify-between pt-3 border-t border-border/40">
                      <div className="flex items-center gap-3 text-[10px] font-mono text-text-muted/70">
                        {ps.maxTeamSize && <span className="flex items-center gap-1"><Users size={9} /> ≤{ps.maxTeamSize}</span>}
                        {ps.regDeadline && <span className="flex items-center gap-1"><Clock size={9} />{new Date(ps.regDeadline).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span>}
                      </div>
                      <span className="flex items-center gap-1 text-[10px] font-mono text-text-muted group-hover:text-accent transition-colors">
                        <Eye size={9} /> View <ChevronRight size={9} className="group-hover:translate-x-0.5 transition-transform" />
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* ── MODAL ─────────────────────────────────────────────────────────── */}
      {selectedPS && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          onClick={handleClose}
          style={{
            background: `rgba(3,5,8,${modalVisible ? '0.92' : '0'})`,
            backdropFilter: `blur(${modalVisible ? '20px' : '0px'})`,
            transition: 'background 0.3s ease, backdrop-filter 0.3s ease',
          }}
        >
          <div
            className="relative w-full max-w-4xl bg-panel border border-border/80 rounded-2xl shadow-2xl flex flex-col overflow-hidden"
            style={{
              maxHeight: '88vh',
              transform: modalVisible ? 'translateY(0) scale(1)' : 'translateY(32px) scale(0.97)',
              opacity: modalVisible ? 1 : 0,
              transition: 'transform 0.32s cubic-bezier(0.22,1,0.36,1), opacity 0.28s ease',
            }}
            onClick={e => e.stopPropagation()}
          >
            {/* ── MODAL HEADER — clean, no cover image ── */}
            {(() => {
              const d = DOMAIN_MAP[selectedPS.domain];
              const color = d?.color || '#E8C547';
              const Icon = d?.icon;
              const regOpen = selectedPS.regDeadline && new Date() < new Date(selectedPS.regDeadline);
              return (
                <div className="flex-shrink-0 px-7 pt-7 pb-6 border-b border-border/50 relative overflow-hidden">
                  {/* Subtle color glow top-right */}
                  <div className="absolute -top-10 -right-10 w-48 h-48 rounded-full pointer-events-none"
                    style={{ background: `radial-gradient(ellipse, ${color}18 0%, transparent 70%)` }} />
                  <div className="absolute top-0 left-0 right-0 h-0.5" style={{ background: `linear-gradient(90deg, transparent, ${color}60, transparent)` }} />

                  {/* Top row: domain + status + close */}
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="flex items-center gap-1.5 text-[10px] font-mono uppercase px-3 py-1.5 rounded-full border"
                        style={{ color, borderColor: `${color}40`, background: `${color}12` }}>
                        {Icon && <Icon size={10} />} {d?.label || selectedPS.domain}
                      </span>
                      {regOpen ? (
                        <span className="flex items-center gap-1.5 text-[10px] font-mono bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 px-3 py-1.5 rounded-full">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> Registration Open
                        </span>
                      ) : (
                        <span className="flex items-center gap-1.5 text-[10px] font-mono bg-white/5 border border-white/10 text-white/40 px-3 py-1.5 rounded-full">
                          <Lock size={8} /> Registration Closed
                        </span>
                      )}
                    </div>
                    <button onClick={handleClose}
                      className="flex-shrink-0 w-9 h-9 rounded-xl border border-border/60 bg-surface/60 flex items-center justify-center text-text-muted hover:text-white hover:border-white/30 hover:bg-white/10 transition-all">
                      <X size={15} />
                    </button>
                  </div>

                  {/* Title */}
                  <h2 className="font-display text-2xl md:text-3xl font-black text-white leading-tight mb-1">
                    {selectedPS.title}
                  </h2>
                  {selectedPS.company && (
                    <div className="flex items-center gap-1.5 text-sm font-mono" style={{ color: `${color}99` }}>
                      <Award size={12} style={{ color }} /> {selectedPS.company}
                    </div>
                  )}
                </div>
              );
            })()}

            {/* ── SCROLLABLE BODY ── */}
            <div className="flex-1 overflow-y-auto min-h-0">

              {/* Meta strip */}
              <div className="flex flex-wrap gap-6 px-7 py-4 border-b border-border/40 bg-void/40">
                {[
                  { icon: Users,    label: 'Team Size',     val: selectedPS.maxTeamSize ? `Up to ${selectedPS.maxTeamSize} members` : 'Any size' },
                  { icon: Calendar, label: 'Reg Deadline',  val: selectedPS.regDeadline ? new Date(selectedPS.regDeadline).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : 'TBA' },
                  { icon: Clock,    label: 'Sub Deadline',  val: selectedPS.subDeadline ? new Date(selectedPS.subDeadline).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : 'TBA' },
                ].map(item => (
                  <div key={item.label} className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-accent/10 border border-accent/20 flex items-center justify-center flex-shrink-0">
                      <item.icon size={13} className="text-accent" />
                    </div>
                    <div>
                      <div className="text-[9px] font-mono text-text-muted/60 uppercase tracking-widest">{item.label}</div>
                      <div className="text-xs font-mono text-text-primary font-bold">{item.val}</div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Content: description + PDF */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-0 divide-y md:divide-y-0 md:divide-x divide-border/40 p-7">

                {/* Description */}
                <div className="md:pr-6 pb-6 md:pb-0">
                  <h3 className="flex items-center gap-2 text-[10px] font-mono text-text-muted uppercase tracking-widest mb-4">
                    <BookOpen size={11} className="text-accent" /> Description
                  </h3>
                  <p className="text-text-muted text-sm leading-7 font-mono whitespace-pre-wrap">{selectedPS.description}</p>
                </div>

                {/* PDF panel */}
                <div className="md:pl-6 pt-6 md:pt-0">
                  <h3 className="flex items-center gap-2 text-[10px] font-mono text-text-muted uppercase tracking-widest mb-4">
                    <FileText size={11} className="text-accent" /> Problem Statement PDF
                  </h3>
                  {selectedPS.pdfUrl ? (
                    <div className="relative rounded-xl overflow-hidden border border-border/60 bg-void" style={{ height: '340px' }}>
                      <iframe
                        src={`${selectedPS.pdfUrl}#toolbar=0&navpanes=0&view=FitH&page=1`}
                        className="w-full h-full"
                        title={`${selectedPS.title} PDF`}
                      />
                      {/* PDF action bar */}
                      <div className="absolute bottom-0 left-0 right-0 px-4 py-3 flex items-center justify-between border-t border-border/60"
                        style={{ background: 'rgba(13,17,23,0.95)', backdropFilter: 'blur(12px)' }}>
                        <span className="text-[10px] font-mono text-text-muted/60 flex items-center gap-1.5">
                          <FileText size={9} className="text-accent" /> Statement Document
                        </span>
                        <div className="flex items-center gap-2">
                          <a href={selectedPS.pdfUrl} target="_blank" rel="noopener noreferrer"
                            className="flex items-center gap-1.5 text-[10px] font-mono text-text-muted hover:text-accent transition-colors px-3 py-1.5 rounded-lg border border-border/60 hover:border-accent/40">
                            <ExternalLink size={9} /> Open
                          </a>
                          <a href={selectedPS.pdfUrl} download
                            className="flex items-center gap-1.5 text-[10px] font-mono bg-accent text-black px-3 py-1.5 rounded-lg font-bold hover:bg-accent/80 transition-colors">
                            <Download size={9} /> Download
                          </a>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center bg-void/60 border border-dashed border-border/50 rounded-xl p-10 text-center h-48">
                      <FileText size={28} className="text-text-muted/20 mb-3" />
                      <div className="text-sm font-bold text-text-muted/60">PDF Not Yet Released</div>
                      <div className="text-[11px] text-text-muted/40 font-mono mt-1.5">Will be published when registration opens.</div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* ── FOOTER CTA ── */}
            <div className="flex-shrink-0 border-t border-border/50 px-7 py-4 flex items-center justify-between gap-4"
              style={{ background: 'rgba(3,5,8,0.6)', backdropFilter: 'blur(12px)' }}>
              <div className="text-[9px] font-mono text-text-muted/40 truncate">
                {selectedPS.id.slice(0, 16)}… · {selectedPS.createdAt ? `Released ${new Date(selectedPS.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}` : ''}
              </div>
              <div className="flex gap-2 flex-shrink-0">
                <button onClick={handleClose}
                  className="px-4 py-2 text-xs font-mono border border-border/60 text-text-muted hover:text-white hover:border-white/30 rounded-xl transition-all">
                  Close
                </button>
                <a href="/ps-registrations"
                  className="flex items-center gap-2 px-5 py-2 bg-accent hover:bg-accent/80 text-black text-xs font-bold uppercase tracking-widest rounded-xl transition-all">
                  Register Team <ArrowRight size={11} />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
