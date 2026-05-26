import Link from 'next/link';
import { Zap, Target, Layers, Feather, FlaskConical, ArrowRight } from 'lucide-react';
import prisma from '@/lib/db';

const baseDomains = [
  {
    id: 'high-prep',
    name: 'High Prep',
    shortName: 'HP',
    icon: Zap,
    color: '#FF6B35',
    glowColor: 'rgba(255,107,53,0.15)',
    borderColor: 'rgba(255,107,53,0.3)',
    description: 'Intensive preparation required. These problem statements demand deep technical expertise, weeks of groundwork, and collaborative engineering.',
    tags: ['Systems Design', 'ML/AI', 'Hardware'],
  },
  {
    id: 'mid-prep',
    name: 'Mid Prep',
    shortName: 'MP',
    icon: Target,
    color: '#E8C547',
    glowColor: 'rgba(232,197,71,0.15)',
    borderColor: 'rgba(232,197,71,0.3)',
    description: 'Balanced between exploration and execution. Requires moderate preparation with strong domain knowledge and team coordination.',
    tags: ['Software', 'Data Analysis', 'Robotics'],
  },
  {
    id: 'low-prep',
    name: 'Low Prep',
    shortName: 'LP',
    icon: Layers,
    color: '#3ABEFF',
    glowColor: 'rgba(58,190,255,0.15)',
    borderColor: 'rgba(58,190,255,0.3)',
    description: 'Quick turnaround problems focusing on raw analytical ability and creative problem-solving within tight deadlines.',
    tags: ['Analytics', 'Optimization', 'Logic'],
  },
  {
    id: 'no-prep',
    name: 'No Prep',
    shortName: 'NP',
    icon: Feather,
    color: '#A78BFA',
    glowColor: 'rgba(167,139,250,0.15)',
    borderColor: 'rgba(167,139,250,0.3)',
    description: 'Pure on-the-spot challenges. Test your instincts, lateral thinking, and ability to solve under zero prior knowledge.',
    tags: ['Hackathon', 'On-Spot', 'Creative'],
  },
  {
    id: 'research',
    name: 'Research & Innovation',
    shortName: 'R&I',
    icon: FlaskConical,
    color: '#34D399',
    glowColor: 'rgba(52,211,153,0.15)',
    borderColor: 'rgba(52,211,153,0.3)',
    description: 'Academic research challenges bridging theoretical knowledge with practical innovation across cutting-edge domains.',
    tags: ['Research', 'Paper', 'Innovation'],
  },
];

export default async function DomainsSection() {
  const totalPS = await prisma.problemStatement.count();
  const isTentative = totalPS === 0;

  // We can also fetch counts for each domain if we want
  const domainsWithCounts = await Promise.all(baseDomains.map(async (domain) => {
    const count = isTentative ? 'Tentative' : await prisma.problemStatement.count({ where: { domain: domain.id } });
    return { ...domain, count };
  }));

  return (
    <section className="relative py-24 bg-deep overflow-hidden">
      {/* Separator lines */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-border to-transparent" />
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-border to-transparent" />

      {/* Section header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 mb-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div>
            <div className="font-mono text-[10px] text-accent uppercase tracking-[0.3em] mb-3">
              ◈ {isTentative ? 'Tentative Domains' : 'Competition Domains'} ◈
            </div>
            <h2 className="section-title">
              Five Battlegrounds.
              <br />
              <span className="text-accent">One Leaderboard.</span>
            </h2>
          </div>
          <Link
            href="/problem-statement"
            className="btn-outline flex items-center gap-2 self-start sm:self-auto"
          >
            Explore All PSs
            <ArrowRight size={14} />
          </Link>
        </div>
      </div>

      {/* Domain cards */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {domainsWithCounts.map((domain) => {
            const Icon = domain.icon;
            return (
              <Link
                key={domain.id}
                href={`/problem-statement?domain=${domain.id}`}
                className="ps-card group relative bg-panel border border-border rounded-sm p-5 flex flex-col"
                style={{ '--hover-glow': domain.glowColor } as React.CSSProperties}
              >
                {/* Top line */}
                <div
                  className="absolute top-0 left-0 right-0 h-0.5 rounded-t-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  style={{ background: `linear-gradient(90deg, transparent, ${domain.color}, transparent)` }}
                />

                {/* Icon badge */}
                <div
                  className="w-10 h-10 rounded-sm flex items-center justify-center mb-4 transition-all duration-300 group-hover:scale-110"
                  style={{
                    background: `${domain.glowColor}`,
                    border: `1px solid ${domain.borderColor}`,
                  }}
                >
                  <Icon size={18} style={{ color: domain.color }} />
                </div>

                {/* Short name */}
                <div
                  className="font-mono text-[10px] font-bold tracking-widest mb-1"
                  style={{ color: domain.color }}
                >
                  {domain.shortName}
                </div>

                <h3 className="font-display text-text-primary font-bold text-base mb-2 group-hover:text-white transition-colors">
                  {domain.name}
                </h3>

                <p className="text-text-muted text-xs leading-relaxed flex-1 mb-4">
                  {domain.description}
                </p>

                {/* Tags */}
                <div className="flex flex-wrap gap-1 mb-4">
                  {domain.tags.map((tag) => (
                    <span
                      key={tag}
                      className="text-[9px] font-mono px-2 py-0.5 rounded-sm border"
                      style={{
                        color: domain.color,
                        borderColor: domain.borderColor,
                        background: domain.glowColor,
                      }}
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                {/* PS count */}
                <div className="flex items-center justify-between pt-3 border-t border-border/50">
                  <span className="font-mono text-[10px] text-muted">Problem Statements</span>
                  <span
                    className={`font-mono ${isTentative ? 'text-[10px] uppercase tracking-widest' : 'text-sm font-bold'}`}
                    style={{ color: domain.color }}
                  >
                    {domain.count}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
