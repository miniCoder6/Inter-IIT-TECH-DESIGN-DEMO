import { Shield, Cpu, Globe, Award } from 'lucide-react';

const pillars = [
  {
    icon: Cpu,
    title: 'Technical Excellence',
    description:
      'Cutting-edge problem statements crafted by industry leaders and academic experts to push the limits of engineering.',
  },
  {
    icon: Globe,
    title: '23 IITs United',
    description:
      "Every Indian Institute of Technology competing on a single platform — the nation's brightest minds in one arena.",
  },
  {
    icon: Shield,
    title: 'Zero-Trust Security',
    description:
      'Military-grade encrypted submissions, RSA-secured admin access, and immutable audit trails ensure absolute fairness.',
  },
  {
    icon: Award,
    title: 'Real Impact',
    description:
      'Winners gain recognition, industry connections, and the prestige of outperforming the best engineers in the country.',
  },
];

export default function AboutSection() {
  return (
    <section className="relative py-24 bg-surface overflow-hidden">
      {/* Top / bottom dividers */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-border to-transparent" />
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-border to-transparent" />

      {/* Subtle radial glow */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(232,197,71,0.04)_0%,transparent_70%)] pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6">
        {/* Two-col layout: text left, visual right */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 xl:gap-20 items-center mb-20">
          {/* Left text */}
          <div>
            <div className="font-mono text-[10px] text-accent uppercase tracking-[0.3em] mb-4">
              ◈ About The Meet ◈
            </div>
            <h2 className="section-title mb-6">
              Where India's Best
              <br />
              <span className="text-accent">Engineers Compete</span>
            </h2>
            <p className="text-text-secondary leading-relaxed mb-4">
              Inter IIT Tech Meet is the apex technical competition bringing together
              undergraduate engineers from all 23 Indian Institutes of Technology.
              Each edition is hosted by a different IIT, setting the stage for a fierce
              battle of intellect, creativity, and engineering prowess.
            </p>
            <p className="text-text-secondary leading-relaxed mb-8">
              Spanning five distinct domains — from intensive research challenges to
              on-the-spot hackathons — the meet tests every dimension of technical
              capability, from deep algorithmic thinking to hardware prototyping.
            </p>
            <div className="flex items-center gap-3">
              <div className="h-px flex-1 bg-border" />
              <span className="font-mono text-[10px] text-muted tracking-widest whitespace-nowrap">EST. ANNUALLY</span>
              <div className="h-px flex-1 bg-border" />
            </div>
          </div>

          {/* Right: hexagonal visual */}
          <div className="relative flex items-center justify-center h-72 lg:h-80">
            {/* Outer rings */}
            <div className="absolute w-64 h-64 border border-accent/10 rounded-full animate-pulse-slow" />
            <div className="absolute w-48 h-48 border border-accent/15 rounded-full" />

            {/* Center box */}
            <div className="relative w-36 h-36 bg-panel border border-border rounded-sm flex items-center justify-center shadow-deep hover:border-accent/40 transition-all duration-500">
              <div className="text-center">
                <div className="font-display text-5xl font-black text-accent leading-none">IIT</div>
                <div className="font-mono text-[9px] text-muted tracking-widest mt-1">TECH MEET</div>
              </div>
              {/* Corner accents */}
              <div className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-accent" />
              <div className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-accent" />
              <div className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-accent" />
              <div className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-accent" />
            </div>

            {/* Orbiting dots */}
            {[0, 72, 144, 216, 288].map((deg, i) => (
              <div
                key={i}
                className="absolute w-2 h-2 rounded-full bg-accent/40"
                style={{
                  transform: `rotate(${deg}deg) translateX(96px)`,
                  transformOrigin: 'center',
                }}
              />
            ))}
          </div>
        </div>

        {/* Pillars grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {pillars.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="bg-panel border border-border rounded-sm p-6 hover:border-accent/30 transition-all duration-300 group"
              >
                <div className="w-10 h-10 bg-accent/10 border border-accent/20 rounded-sm flex items-center justify-center mb-4 group-hover:bg-accent/15 transition-colors">
                  <Icon size={18} className="text-accent" />
                </div>
                <h3 className="font-display text-text-primary font-bold text-sm mb-2 tracking-wide">
                  {pillar.title}
                </h3>
                <p className="text-text-muted text-xs leading-relaxed">{pillar.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
