'use client';

import { useEffect, useRef, useState } from 'react';

const stats = [
  { value: 23, suffix: '+', label: 'Participating IITs', desc: 'From across India' },
  { value: 5000, suffix: '+', label: 'Participants', desc: 'Brightest engineers' },
  { value: 100, suffix: '+', label: 'Problem Statements', desc: 'Across 5 domains' },
  { value: 48, suffix: 'h', label: 'Competition Window', desc: 'Intense challenge' },
];

function Counter({ target, suffix }: { target: number; suffix: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true;
          const duration = 2000;
          const steps = 60;
          const increment = target / steps;
          let current = 0;
          const timer = setInterval(() => {
            current = Math.min(current + increment, target);
            setCount(Math.floor(current));
            if (current >= target) clearInterval(timer);
          }, duration / steps);
        }
      },
      { threshold: 0.3 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [target]);

  return (
    <span ref={ref} className="font-display text-4xl sm:text-5xl font-bold text-accent tabular-nums">
      {count}{suffix}
    </span>
  );
}

export default function StatsSection() {
  return (
    <section className="relative py-20 bg-void overflow-hidden">
      {/* Subtle separator lines */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-border/60 to-transparent" />
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-border/60 to-transparent" />

      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Section label */}
        <div className="font-mono text-[10px] text-accent uppercase tracking-[0.3em] text-center mb-10">
          ◈ By The Numbers ◈
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="relative bg-panel border border-border rounded-sm p-6 text-center group hover:border-accent/40 transition-all duration-300"
            >
              {/* Top accent line */}
              <div className="absolute top-0 left-8 right-8 h-px bg-gradient-to-r from-transparent via-accent/40 to-transparent" />

              <Counter target={stat.value} suffix={stat.suffix} />
              <div className="text-text-primary text-sm font-semibold mt-2 font-display tracking-wide">
                {stat.label}
              </div>
              <div className="text-muted text-xs mt-1">{stat.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
