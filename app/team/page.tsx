'use client';

import { Github, Linkedin, Mail, Code, Cpu, Zap } from 'lucide-react';

const coreTeam = [
  { name: 'Arjun Sharma', role: 'Event Director', iit: 'IIT Kharagpur', initials: 'AS', color: 'from-emerald-500 to-teal-500' },
  { name: 'Priya Nair', role: 'Technical Head', iit: 'IIT Kharagpur', initials: 'PN', color: 'from-blue-500 to-purple-500' },
  { name: 'Rohit Verma', role: 'Logistics Head', iit: 'IIT Kharagpur', initials: 'RV', color: 'from-orange-500 to-red-500' },
];

const coordinators = [
  { name: 'Aditya Kumar', role: 'PS Coordinator', iit: 'IIT Kharagpur', initials: 'AK', color: 'from-purple-500 to-pink-500' },
  { name: 'Sneha Reddy', role: 'Registrations', iit: 'IIT Kharagpur', initials: 'SR', color: 'from-yellow-500 to-orange-500' },
  { name: 'Vikram Singh', role: 'Website Lead', iit: 'IIT Kharagpur', initials: 'VS', color: 'from-cyan-500 to-blue-500' },
  { name: 'Ananya Das', role: 'Outreach', iit: 'IIT Kharagpur', initials: 'AD', color: 'from-pink-500 to-red-500' },
  { name: 'Kiran Patel', role: 'Finance', iit: 'IIT Kharagpur', initials: 'KP', color: 'from-green-500 to-emerald-500' },
  { name: 'Meera Joshi', role: 'Design', iit: 'IIT Kharagpur', initials: 'MJ', color: 'from-violet-500 to-purple-500' },
];

const techTeam = [
  { name: 'Dev Agarwal', role: 'Full Stack Developer', iit: 'IIT Kharagpur', initials: 'DA', color: 'from-emerald-400 to-cyan-500' },
  { name: 'Riya Bose', role: 'Backend Engineer', iit: 'IIT Kharagpur', initials: 'RB', color: 'from-blue-400 to-indigo-500' },
  { name: 'Siddharth Rao', role: 'DevOps', iit: 'IIT Kharagpur', initials: 'SR', color: 'from-orange-400 to-yellow-500' },
];

function TeamCard({ member, size = 'md' }: { member: any; size?: 'md' | 'lg' }) {
  return (
    <div className={`group bg-panel border border-border hover:border-accent/30 rounded-xl p-6 transition-all duration-300 hover:shadow-lg hover:shadow-accent/5 hover:-translate-y-0.5`}>
      {/* Avatar */}
      <div className="mb-4 flex justify-center">
        <div className={`${size === 'lg' ? 'w-20 h-20' : 'w-16 h-16'} rounded-full bg-gradient-to-br ${member.color} flex items-center justify-center text-white font-bold ${size === 'lg' ? 'text-2xl' : 'text-lg'} font-display shadow-lg`}>
          {member.initials}
        </div>
      </div>

      <div className="text-center">
        <div className={`font-display font-bold mb-1 ${size === 'lg' ? 'text-xl' : 'text-base'}`}>{member.name}</div>
        <div className="text-accent text-xs font-mono uppercase tracking-widest mb-2">{member.role}</div>
        <div className="inline-flex items-center gap-1.5 bg-surface border border-border rounded px-2 py-1 text-[10px] font-mono text-text-muted">
          <Cpu size={9} /> {member.iit}
        </div>
      </div>

      {/* Hover Actions */}
      <div className="mt-4 flex justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
        <button className="w-7 h-7 rounded-md bg-surface border border-border flex items-center justify-center text-text-muted hover:text-accent transition-colors">
          <Linkedin size={12} />
        </button>
        <button className="w-7 h-7 rounded-md bg-surface border border-border flex items-center justify-center text-text-muted hover:text-accent transition-colors">
          <Github size={12} />
        </button>
        <button className="w-7 h-7 rounded-md bg-surface border border-border flex items-center justify-center text-text-muted hover:text-accent transition-colors">
          <Mail size={12} />
        </button>
      </div>
    </div>
  );
}

export default function TeamPage() {
  return (
    <div className="min-h-screen bg-void text-text-primary">
      {/* Ambient */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-emerald-500/5 blur-[150px] rounded-full" />
        <div className="absolute bottom-0 right-1/4 w-[600px] h-[600px] bg-blue-500/5 blur-[150px] rounded-full" />
      </div>

      {/* Hero */}
      <section className="relative z-10 py-24 px-6 text-center">
        <div className="max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 bg-panel border border-accent/20 rounded-full px-4 py-2 text-accent font-mono text-xs uppercase tracking-widest mb-6">
            <Zap size={11} /> Meet The Team
          </div>
          <h1 className="font-display text-5xl md:text-7xl font-black mb-6 bg-gradient-to-b from-white to-white/40 bg-clip-text text-transparent leading-tight">
            The Minds<br />Behind Inter IIT
          </h1>
          <p className="text-text-muted text-lg font-mono leading-relaxed max-w-xl mx-auto">
            A dedicated team of students from IIT Kharagpur working around the clock to make the Inter IIT Tech Meet a landmark event.
          </p>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-6 pb-24 relative z-10">
        {/* Core Committee */}
        <section className="mb-20">
          <div className="flex items-center gap-4 mb-10">
            <div className="h-px flex-1 bg-gradient-to-r from-transparent to-border" />
            <div className="text-center">
              <div className="text-[10px] font-mono text-accent uppercase tracking-[0.3em] mb-1">Section 01</div>
              <h2 className="font-display text-3xl font-bold">Core Organizing Committee</h2>
            </div>
            <div className="h-px flex-1 bg-gradient-to-l from-transparent to-border" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {coreTeam.map(m => <TeamCard key={m.name} member={m} size="lg" />)}
          </div>
        </section>

        {/* Student Coordinators */}
        <section className="mb-20">
          <div className="flex items-center gap-4 mb-10">
            <div className="h-px flex-1 bg-gradient-to-r from-transparent to-border" />
            <div className="text-center">
              <div className="text-[10px] font-mono text-blue-400 uppercase tracking-[0.3em] mb-1">Section 02</div>
              <h2 className="font-display text-3xl font-bold">Student Coordinators</h2>
            </div>
            <div className="h-px flex-1 bg-gradient-to-l from-transparent to-border" />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {coordinators.map(m => <TeamCard key={m.name} member={m} />)}
          </div>
        </section>

        {/* Technical Team */}
        <section className="mb-20">
          <div className="flex items-center gap-4 mb-10">
            <div className="h-px flex-1 bg-gradient-to-r from-transparent to-border" />
            <div className="text-center">
              <div className="text-[10px] font-mono text-purple-400 uppercase tracking-[0.3em] mb-1">Section 03</div>
              <h2 className="font-display text-3xl font-bold">Technical Team</h2>
            </div>
            <div className="h-px flex-1 bg-gradient-to-l from-transparent to-border" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {techTeam.map(m => <TeamCard key={m.name} member={m} />)}
          </div>
        </section>

        {/* Join CTA */}
        <div className="bg-panel border border-accent/20 rounded-2xl p-12 text-center">
          <Code size={36} className="mx-auto text-accent mb-4" />
          <h3 className="font-display text-2xl font-bold mb-3">Join Our Mission</h3>
          <p className="text-text-muted font-mono text-sm max-w-md mx-auto mb-6 leading-relaxed">
            Interested in contributing to the largest inter-college tech event in India? Reach out to our organizing team.
          </p>
          <a href="mailto:interiit@iitkgp.ac.in" className="inline-flex items-center gap-2 bg-accent hover:bg-accent/80 text-black font-bold uppercase tracking-widest text-sm px-6 py-3 rounded-md transition-all">
            <Mail size={14} /> Contact Us
          </a>
        </div>
      </div>
    </div>
  );
}
