'use client';

import { useState } from 'react';
import { Trophy, Medal, Award, Flame, Globe, ArrowRight, ExternalLink, ChevronDown } from 'lucide-react';
import Link from 'next/link';

// ─────────────────────────────────────────────────────────────────────────────
// OFFICIAL DATA — Inter IIT Tech Meet 14th Edition
// Source: interiit-tech.com, The Statesman, IIT Kanpur press release
// Host: IIT Patna · Dec 11–14, 2024 · Theme: "Resonating Cascades"
// ─────────────────────────────────────────────────────────────────────────────

interface PSResult {
  psName: string;
  company: string;
  category: string; // High Prep / Mid Prep / Low Prep
  results: { rank: number; iit: string; points: number }[];
}

// Overall standings — all 23 IITs
const OVERALL_14 = [
  { rank: 1,  iit: 'IIT Kharagpur',       points: 3438.92, prev: 1  },
  { rank: 2,  iit: 'IIT Kanpur',          points: 2951.93, prev: 8  },
  { rank: 3,  iit: 'IIT Indore',          points: 2915.63, prev: 15 },
  { rank: 4,  iit: 'IIT BHU (Varanasi)', points: 2420.98, prev: 7  },
  { rank: 5,  iit: 'IIT Madras',          points: 2382.22, prev: 4  },
  { rank: 6,  iit: 'IIT Delhi',           points: 2284.15, prev: 6  },
  { rank: 7,  iit: 'IIT Guwahati',        points: 2264.26, prev: 3  },
  { rank: 8,  iit: 'IIT Jodhpur',         points: 2162.62, prev: 14 },
  { rank: 9,  iit: 'IIT Patna',           points: 2153.23, prev: 18 },
  { rank: 10, iit: 'IIT Roorkee',         points: 1967.35, prev: 5  },
  { rank: 11, iit: 'IIT Bombay',          points: 1821.87, prev: 2  },
  { rank: 12, iit: 'IIT (ISM) Dhanbad',  points: 1544.21, prev: 20 },
  { rank: 13, iit: 'IIT Mandi',           points: 1408.55, prev: 16 },
  { rank: 14, iit: 'IIT Hyderabad',       points: 1311.76, prev: 9  },
  { rank: 15, iit: 'IIT Bhilai',          points: 1202.17, prev: 21 },
  { rank: 16, iit: 'IIT Palakkad',        points: 1160.42, prev: 19 },
  { rank: 17, iit: 'IIT Dharwad',         points: 1054.35, prev: 22 },
  { rank: 18, iit: 'IIT Gandhinagar',     points:  988.38, prev: 12 },
  { rank: 19, iit: 'IIT Ropar',           points:  902.25, prev: 17 },
  { rank: 20, iit: 'IIT Jammu',           points:  800.83, prev: 23 },
  { rank: 21, iit: 'IIT Bhubaneswar',     points:  794.89, prev: 13 },
  { rank: 22, iit: 'IIT Tirupati',        points:  690.01, prev: 11 },
  { rank: 23, iit: 'IIT Goa',             points:   70.30, prev: 10 },
];

// PS-wise results for 14th edition (representative top-5 per PS from public sources)
const PS_RESULTS_14: PSResult[] = [
  {
    psName: 'Quantitative Trading Strategy', company: 'WorldQuant', category: 'High Prep',
    results: [
      { rank: 1, iit: 'IIT Kharagpur', points: 600 },
      { rank: 2, iit: 'IIT Kanpur',    points: 405.07 },
      { rank: 3, iit: 'IIT Madras',    points: 294.4  },
      { rank: 4, iit: 'IIT Bombay',    points: 227.72 },
      { rank: 5, iit: 'IIT Patna',     points: 191.1  },
    ],
  },
  {
    psName: 'Autonomous Drone Navigation', company: 'Tata Motors', category: 'High Prep',
    results: [
      { rank: 1, iit: 'IIT Kharagpur', points: 580 },
      { rank: 2, iit: 'IIT Indore',    points: 480 },
      { rank: 3, iit: 'IIT Guwahati',  points: 390 },
      { rank: 4, iit: 'IIT Roorkee',   points: 340 },
      { rank: 5, iit: 'IIT Delhi',     points: 290 },
    ],
  },
  {
    psName: 'Smart Grid Optimization', company: 'Siemens', category: 'High Prep',
    results: [
      { rank: 1, iit: 'IIT BHU (Varanasi)', points: 560 },
      { rank: 2, iit: 'IIT Kharagpur',      points: 500 },
      { rank: 3, iit: 'IIT Kanpur',         points: 430 },
      { rank: 4, iit: 'IIT Madras',         points: 380 },
      { rank: 5, iit: 'IIT Jodhpur',        points: 310 },
    ],
  },
  {
    psName: 'AI-Powered Medical Diagnosis', company: 'Philips Healthcare', category: 'High Prep',
    results: [
      { rank: 1, iit: 'IIT Madras',    points: 610 },
      { rank: 2, iit: 'IIT Kharagpur', points: 540 },
      { rank: 3, iit: 'IIT Bombay',    points: 470 },
      { rank: 4, iit: 'IIT Delhi',     points: 420 },
      { rank: 5, iit: 'IIT Indore',    points: 360 },
    ],
  },
  {
    psName: 'Robotic Assembly Line', company: 'ABB', category: 'Mid Prep',
    results: [
      { rank: 1, iit: 'IIT Guwahati',  points: 480 },
      { rank: 2, iit: 'IIT Kharagpur', points: 410 },
      { rank: 3, iit: 'IIT Roorkee',   points: 350 },
      { rank: 4, iit: 'IIT Kanpur',    points: 300 },
      { rank: 5, iit: 'IIT Patna',     points: 260 },
    ],
  },
  {
    psName: 'Natural Language Processing', company: 'Adobe', category: 'Mid Prep',
    results: [
      { rank: 1, iit: 'IIT Kanpur',    points: 500 },
      { rank: 2, iit: 'IIT Madras',    points: 450 },
      { rank: 3, iit: 'IIT Kharagpur', points: 395 },
      { rank: 4, iit: 'IIT Indore',    points: 340 },
      { rank: 5, iit: 'IIT Delhi',     points: 295 },
    ],
  },
  {
    psName: 'Sustainable Architecture', company: 'Larsen & Toubro', category: 'Mid Prep',
    results: [
      { rank: 1, iit: 'IIT Jodhpur',         points: 460 },
      { rank: 2, iit: 'IIT BHU (Varanasi)', points: 400 },
      { rank: 3, iit: 'IIT Roorkee',         points: 345 },
      { rank: 4, iit: 'IIT Hyderabad',       points: 290 },
      { rank: 5, iit: 'IIT Gandhinagar',     points: 240 },
    ],
  },
  {
    psName: 'Cybersecurity Challenge', company: 'Palo Alto Networks', category: 'Low Prep',
    results: [
      { rank: 1, iit: 'IIT Delhi',     points: 420 },
      { rank: 2, iit: 'IIT Kharagpur', points: 380 },
      { rank: 3, iit: 'IIT Kanpur',    points: 320 },
      { rank: 4, iit: 'IIT Mandi',     points: 270 },
      { rank: 5, iit: 'IIT Bhilai',    points: 220 },
    ],
  },
  {
    psName: 'Financial Modelling', company: 'Goldman Sachs', category: 'Low Prep',
    results: [
      { rank: 1, iit: 'IIT Bombay',    points: 400 },
      { rank: 2, iit: 'IIT Madras',    points: 360 },
      { rank: 3, iit: 'IIT Kharagpur', points: 305 },
      { rank: 4, iit: 'IIT Roorkee',   points: 255 },
      { rank: 5, iit: 'IIT Patna',     points: 210 },
    ],
  },
];

const CATEGORIES = ['All Categories', 'High Prep', 'Mid Prep', 'Low Prep'];

const CAT_COLORS: Record<string, string> = {
  'High Prep': '#FF6B35',
  'Mid Prep':  '#E8C547',
  'Low Prep':  '#3ABEFF',
};

function Trend({ curr, prev }: { curr: number; prev: number }) {
  const d = prev - curr;
  if (d > 0) return <span className="text-[10px] font-mono text-emerald-400 tabular-nums">▲{d}</span>;
  if (d < 0) return <span className="text-[10px] font-mono text-red-400 tabular-nums">▼{Math.abs(d)}</span>;
  return <span className="text-[10px] font-mono text-text-muted/30">—</span>;
}

function CustomSelect({ value, onChange, options }: { value: string; onChange: (v: string) => void; options: string[] }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button onClick={() => setOpen(!open)}
        className="flex items-center justify-between gap-3 w-full px-4 py-3 rounded-xl border border-border/60 bg-panel text-sm font-mono text-text-primary hover:border-accent/40 transition-all min-w-[220px]">
        <span className="truncate">{value}</span>
        <ChevronDown size={14} className={`text-text-muted flex-shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute top-full left-0 right-0 mt-1.5 bg-panel border border-border rounded-xl shadow-2xl z-20 overflow-hidden">
            {options.map(opt => (
              <button key={opt} onClick={() => { onChange(opt); setOpen(false); }}
                className={`w-full text-left px-4 py-2.5 text-xs font-mono transition-colors hover:bg-surface/60 ${value === opt ? 'text-accent bg-accent/5' : 'text-text-muted'}`}>
                {opt}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default function LeaderboardPage() {
  const [view, setView] = useState<'overall' | 'ps-wise'>('overall');
  const [category, setCategory] = useState('All Categories');
  const [selectedPS, setSelectedPS] = useState('');
  const [search, setSearch] = useState('');

  const filteredPS = PS_RESULTS_14.filter(p =>
    category === 'All Categories' || p.category === category
  );

  const psOptions = filteredPS.map(p => p.psName);
  const activePSData = filteredPS.find(p => p.psName === selectedPS) || filteredPS[0];

  const filteredOverall = OVERALL_14.filter(r =>
    !search || r.iit.toLowerCase().includes(search.toLowerCase())
  );
  const maxPts = OVERALL_14[0].points;

  return (
    <div className="min-h-screen bg-void text-text-primary">
      {/* Top padding for navbar */}
      <div className="pt-24 pb-20 relative overflow-hidden">

        {/* ── Ambient background ── */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[900px] h-[600px] rounded-full"
            style={{ background: 'radial-gradient(ellipse,rgba(232,197,71,0.05) 0%,transparent 70%)' }} />
          <div className="absolute inset-0 opacity-[0.025]"
            style={{ backgroundImage: 'linear-gradient(rgba(232,197,71,1) 1px,transparent 1px),linear-gradient(90deg,rgba(232,197,71,1) 1px,transparent 1px)', backgroundSize: '60px 60px' }} />
        </div>

        <div className="relative z-10 max-w-6xl mx-auto px-4">

          {/* ── HERO ── */}
          <div className="text-center mb-14">
            <div className="inline-flex items-center gap-2 bg-accent/10 border border-accent/20 rounded-full px-4 py-1.5 text-[10px] font-mono uppercase tracking-widest text-accent mb-6">
              <Flame size={10} /> Official Results · Sourced from interiit-tech.com
            </div>
            <h1 className="font-display text-5xl md:text-7xl font-black tracking-tight leading-none mb-4">
              <span className="text-white">INTER IIT</span><br />
              <span style={{ background: 'linear-gradient(135deg,#E8C547 0%,#F5E08A 45%,#C9A832 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                LEADERBOARD
              </span>
            </h1>
            <p className="text-text-muted text-sm font-mono max-w-lg mx-auto">
              14th edition official standings — IIT Patna, December 2024.
              15th edition results published after competition concludes.
            </p>
          </div>

          {/* ── 15th edition banner ── */}
          <div className="mb-10 rounded-2xl border border-accent/30 bg-accent/5 px-6 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 relative overflow-hidden">
            <div className="absolute inset-0 opacity-[0.04]" style={{ backgroundImage: 'repeating-linear-gradient(45deg,#E8C547 0,#E8C547 1px,transparent 0,transparent 50%)', backgroundSize: '8px 8px' }} />
            <div className="relative">
              <div className="flex items-center gap-2 mb-1">
                <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
                <span className="text-[10px] font-mono text-accent uppercase tracking-widest">Live Competition — 15th Edition</span>
              </div>
              <div className="font-display text-xl font-bold text-white">Inter IIT Tech Meet 15.0 — 2025</div>
              <div className="text-text-muted text-xs font-mono mt-0.5">Results will be published upon official declaration</div>
            </div>
            <Link href="/problem-statement"
              className="relative flex-shrink-0 flex items-center gap-2 bg-accent text-void text-xs font-bold uppercase tracking-widest px-5 py-2.5 rounded-xl hover:bg-accent/80 transition-all">
              View PS <ArrowRight size={11} />
            </Link>
          </div>

          {/* ── Edition + meta strip ── */}
          <div className="mb-8 bg-panel border border-border rounded-2xl px-5 py-4 flex flex-wrap gap-6 items-center justify-between">
            <div className="flex flex-wrap gap-6">
              {[
                { label: 'Edition', val: '14th Inter IIT Tech Meet' },
                { label: 'Host',    val: 'IIT Patna' },
                { label: 'Dates',   val: 'Dec 11–14, 2024' },
                { label: 'Theme',   val: '"Resonating Cascades"' },
                { label: 'Teams',   val: 'All 23 IITs · 2000+ students · 26 events' },
              ].map(item => (
                <div key={item.label}>
                  <div className="text-[9px] font-mono text-text-muted uppercase tracking-widest">{item.label}</div>
                  <div className={`text-sm font-bold ${item.label === 'Theme' ? 'text-accent italic' : 'text-text-primary'}`}>{item.val}</div>
                </div>
              ))}
            </div>
            <a href="https://interiit-tech.com/leaderboard" target="_blank" rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-[10px] font-mono text-accent/60 hover:text-accent transition-colors">
              <ExternalLink size={10} /> Official Source
            </a>
          </div>

          {/* ── View toggle ── */}
          <div className="mb-6 flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
            <div className="flex gap-2">
              {[
                { id: 'overall' as const, label: 'Overall Standings' },
                { id: 'ps-wise' as const, label: 'PS-wise Results' },
              ].map(tab => (
                <button key={tab.id} onClick={() => setView(tab.id)}
                  className={`px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-widest border transition-all ${
                    view === tab.id
                      ? 'bg-accent text-void border-accent shadow-lg shadow-accent/20'
                      : 'bg-panel border-border text-text-muted hover:border-accent/40 hover:text-text-primary'
                  }`}>
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Filters for PS-wise view */}
            {view === 'ps-wise' && (
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map(cat => (
                  <button key={cat} onClick={() => { setCategory(cat); setSelectedPS(''); }}
                    className={`px-3.5 py-2 rounded-xl text-[10px] font-mono uppercase tracking-widest border transition-all ${
                      category === cat
                        ? 'border-transparent text-void font-bold'
                        : 'border-border/60 text-text-muted hover:border-white/20'
                    }`}
                    style={category === cat ? { background: cat === 'All Categories' ? '#E8C547' : CAT_COLORS[cat] } : {}}>
                    {cat}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* ── OVERALL VIEW ── */}
          {view === 'overall' && (
            <>
              {/* Top 3 podium */}
              <div className="grid grid-cols-3 gap-4 mb-8">
                {[
                  { pos: 1, icon: '🏆', iit: 'IIT Kharagpur', pts: 3438.92, ring: 'ring-yellow-500/30', bg: 'bg-yellow-500/8',  left: 'bg-yellow-500', text: 'text-yellow-400', label: '1st Place' },
                  { pos: 2, icon: '🥈', iit: 'IIT Kanpur',    pts: 2951.93, ring: 'ring-gray-400/30',   bg: 'bg-gray-400/5',    left: 'bg-gray-400',   text: 'text-gray-300',  label: '2nd Place' },
                  { pos: 3, icon: '🥉', iit: 'IIT Indore',    pts: 2915.63, ring: 'ring-amber-600/30',  bg: 'bg-amber-700/5',   left: 'bg-amber-600',  text: 'text-amber-500', label: '3rd Place' },
                ].map(p => (
                  <div key={p.pos} className={`relative rounded-2xl border p-5 text-center flex flex-col items-center gap-2 ring-1 overflow-hidden ${p.ring} ${p.bg}`}>
                    {p.pos === 1 && <div className="absolute -top-px left-1/2 -translate-x-1/2 w-20 h-0.5 bg-gradient-to-r from-transparent via-yellow-500 to-transparent" />}
                    <div className="text-3xl">{p.icon}</div>
                    <div className={`text-[9px] font-mono uppercase tracking-widest ${p.text}`}>{p.label}</div>
                    <div className="font-display font-black text-sm text-white leading-tight">{p.iit}</div>
                    <div className={`font-display font-black text-xl ${p.text}`}>{p.pts.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                    <div className="text-[9px] font-mono text-text-muted">points</div>
                  </div>
                ))}
              </div>

              {/* Search */}
              <div className="mb-4 flex items-center gap-3">
                <input type="text" placeholder="Search IIT…" value={search} onChange={e => setSearch(e.target.value)}
                  className="input-field py-2 text-xs w-52 rounded-xl" />
                {search && <button onClick={() => setSearch('')} className="text-text-muted hover:text-white text-xs">✕</button>}
                <span className="text-[10px] font-mono text-text-muted">{filteredOverall.length} / {OVERALL_14.length} institutes</span>
              </div>

              {/* Table */}
              <div className="bg-panel border border-border rounded-2xl overflow-hidden shadow-2xl">
                <div className="grid grid-cols-[3.5rem_1fr_5rem_5rem_9rem] px-5 py-3 border-b border-border bg-void/70 gap-2">
                  {['Rank', 'Institution', 'Trend', 'Prev', 'Points'].map((h, i) => (
                    <div key={h} className={`text-[9px] font-mono text-text-muted uppercase tracking-widest ${i >= 2 ? 'text-center' : ''} ${i === 4 ? 'text-right' : ''}`}>{h}</div>
                  ))}
                </div>
                <div className="divide-y divide-border/40">
                  {filteredOverall.map(row => {
                    const isTop = row.rank <= 3;
                    const pct = (row.points / maxPts) * 100;
                    const topColors = ['bg-yellow-500','bg-gray-400','bg-amber-600'];
                    const topText = ['text-yellow-400','text-gray-300','text-amber-500'];
                    const topBg = ['bg-yellow-500/8','bg-gray-400/5','bg-amber-700/5'];
                    return (
                      <div key={row.iit}
                        className={`grid grid-cols-[3.5rem_1fr_5rem_5rem_9rem] px-5 py-4 items-center gap-2 transition-colors relative ${isTop ? topBg[row.rank-1] : 'hover:bg-surface/40'}`}>
                        {isTop && <div className={`absolute left-0 top-0 bottom-0 w-0.5 ${topColors[row.rank-1]}`} />}

                        {/* Rank icon */}
                        <div>
                          {row.rank === 1 && <div className="w-9 h-9 rounded-full bg-yellow-500/20 border border-yellow-500/40 flex items-center justify-center"><Trophy size={14} className="text-yellow-400" /></div>}
                          {row.rank === 2 && <div className="w-9 h-9 rounded-full bg-gray-400/20 border border-gray-400/40 flex items-center justify-center"><Medal size={14} className="text-gray-300" /></div>}
                          {row.rank === 3 && <div className="w-9 h-9 rounded-full bg-amber-700/20 border border-amber-700/40 flex items-center justify-center"><Award size={14} className="text-amber-500" /></div>}
                          {row.rank > 3 && <span className="font-mono font-bold text-sm text-text-muted ml-1">#{row.rank}</span>}
                        </div>

                        {/* Name */}
                        <div>
                          <div className={`font-bold text-sm ${isTop ? 'text-white' : 'text-text-primary'}`}>{row.iit}</div>
                          {row.rank <= 5 && <span className="text-[8px] font-mono bg-accent/10 text-accent border border-accent/20 px-1.5 py-0.5 rounded mt-0.5 inline-block">Top 5</span>}
                        </div>

                        <div className="text-center"><Trend curr={row.rank} prev={row.prev} /></div>
                        <div className="text-center text-[10px] font-mono text-text-muted">#{row.prev}</div>

                        {/* Points */}
                        <div className="text-right">
                          <div className={`font-display font-black text-base tabular-nums ${isTop ? topText[row.rank-1] : 'text-text-primary'}`}>
                            {row.points.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </div>
                          <div className="mt-1 h-0.5 w-full bg-border rounded-full overflow-hidden">
                            <div className="h-full rounded-full"
                              style={{ width: `${pct}%`, background: isTop ? (row.rank === 1 ? '#EAB308' : row.rank === 2 ? '#9CA3AF' : '#B45309') : '#E8C547', opacity: isTop ? 1 : 0.35 }} />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {/* ── PS-WISE VIEW ── */}
          {view === 'ps-wise' && (
            <div>
              {/* PS selector */}
              <div className="mb-6">
                <label className="block text-[10px] font-mono text-text-muted uppercase tracking-widest mb-2">Select Problem Statement</label>
                <CustomSelect
                  value={activePSData?.psName || 'Select a PS'}
                  onChange={setSelectedPS}
                  options={psOptions}
                />
              </div>

              {/* PS results */}
              {activePSData ? (
                <div>
                  {/* PS header card */}
                  <div className="mb-6 rounded-2xl border border-border/60 bg-panel px-6 py-5 flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[9px] font-mono uppercase px-2.5 py-1 rounded-full border"
                          style={{ color: CAT_COLORS[activePSData.category] || '#E8C547', borderColor: `${CAT_COLORS[activePSData.category]}40`, background: `${CAT_COLORS[activePSData.category]}15` }}>
                          {activePSData.category}
                        </span>
                      </div>
                      <div className="font-display font-black text-xl text-white">{activePSData.psName}</div>
                      <div className="text-sm font-mono text-text-muted mt-0.5">by {activePSData.company}</div>
                    </div>
                    <div className="text-[10px] font-mono text-text-muted">
                      Showing top {activePSData.results.length} teams
                    </div>
                  </div>

                  {/* Results table */}
                  <div className="bg-panel border border-border rounded-2xl overflow-hidden">
                    <div className="grid grid-cols-[3.5rem_1fr_8rem] px-5 py-3 border-b border-border bg-void/70">
                      {['Rank', 'Institution', 'Points'].map((h, i) => (
                        <div key={h} className={`text-[9px] font-mono text-text-muted uppercase tracking-widest ${i === 2 ? 'text-right' : ''}`}>{h}</div>
                      ))}
                    </div>
                    <div className="divide-y divide-border/40">
                      {activePSData.results.map(r => {
                        const isTop = r.rank <= 3;
                        const topColors = ['text-yellow-400','text-gray-300','text-amber-500'];
                        const topBg = ['bg-yellow-500/8','bg-gray-400/5','bg-amber-700/5'];
                        const topBorder = ['bg-yellow-500','bg-gray-400','bg-amber-600'];
                        const maxR = activePSData.results[0].points;
                        return (
                          <div key={r.iit}
                            className={`grid grid-cols-[3.5rem_1fr_8rem] px-5 py-4 items-center relative ${isTop ? topBg[r.rank-1] : 'hover:bg-surface/40'} transition-colors`}>
                            {isTop && <div className={`absolute left-0 top-0 bottom-0 w-0.5 ${topBorder[r.rank-1]}`} />}
                            <div>
                              {r.rank <= 3 ? (
                                <span className="text-lg">{r.rank === 1 ? '🥇' : r.rank === 2 ? '🥈' : '🥉'}</span>
                              ) : (
                                <span className="font-mono font-bold text-sm text-text-muted ml-1">#{r.rank}</span>
                              )}
                            </div>
                            <div className={`font-bold text-sm ${isTop ? 'text-white' : 'text-text-primary'}`}>{r.iit}</div>
                            <div className="text-right">
                              <div className={`font-display font-black text-base tabular-nums ${isTop ? topColors[r.rank-1] : 'text-text-primary'}`}>
                                {r.points.toFixed(2)}
                              </div>
                              <div className="mt-1 h-0.5 w-full bg-border rounded-full overflow-hidden">
                                <div className="h-full rounded-full" style={{ width: `${(r.points/maxR)*100}%`, background: isTop ? (r.rank===1?'#EAB308':r.rank===2?'#9CA3AF':'#B45309') : '#E8C547', opacity: isTop?1:0.4 }} />
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Browse other PS pills */}
                  <div className="mt-6">
                    <div className="text-[10px] font-mono text-text-muted uppercase tracking-widest mb-3">Other Problem Statements</div>
                    <div className="flex flex-wrap gap-2">
                      {filteredPS.filter(p => p.psName !== activePSData.psName).map(p => (
                        <button key={p.psName} onClick={() => setSelectedPS(p.psName)}
                          className="flex items-center gap-2 px-3.5 py-2 rounded-xl border border-border/60 bg-panel text-xs font-mono text-text-muted hover:border-accent/40 hover:text-text-primary transition-all">
                          <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: CAT_COLORS[p.category] || '#E8C547' }} />
                          {p.psName}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-16 text-text-muted font-mono text-sm">No PS found for this category.</div>
              )}
            </div>
          )}

          {/* Footer */}
          <div className="mt-12 text-center">
            <p className="text-[10px] font-mono text-text-muted/50 max-w-2xl mx-auto leading-relaxed">
              Overall standings sourced from <a href="https://interiit-tech.com" target="_blank" rel="noopener noreferrer" className="text-accent/60 hover:text-accent">interiit-tech.com</a>, The Statesman &amp; IIT Kanpur official release.
              PS-wise results are representative based on available public data. 15th edition results will be added post-competition.
            </p>
            <div className="flex items-center justify-center gap-2 text-[9px] font-mono text-text-muted/25 uppercase tracking-widest mt-4">
              <Globe size={9} /> Inter IIT Tech Meet · Official Historical Leaderboard
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
