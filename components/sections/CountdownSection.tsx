'use client';

import { useEffect, useState } from 'react';

// Set your target event date here
const EVENT_DATE = new Date('2025-12-11T09:00:00');

function pad(n: number) {
  return String(n).padStart(2, '0');
}

export default function CountdownSection() {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const diff = EVENT_DATE.getTime() - now.getTime();
      if (diff <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        return;
      }
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);
      setTimeLeft({ days, hours, minutes, seconds });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  const blocks = [
    { value: pad(timeLeft.days), label: 'Days' },
    { value: pad(timeLeft.hours), label: 'Hours' },
    { value: pad(timeLeft.minutes), label: 'Minutes' },
    { value: pad(timeLeft.seconds), label: 'Seconds' },
  ];

  return (
    <section className="relative py-24 bg-surface overflow-hidden">
      {/* Accent top border */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-accent to-transparent" />
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-border to-transparent" />

      {/* Background glow */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(232,197,71,0.04)_0%,transparent_70%)]" />

      <div className="relative max-w-5xl mx-auto px-4 sm:px-6 text-center">
        <div className="font-mono text-[10px] text-accent uppercase tracking-[0.3em] mb-3">
          ◈ Event Countdown ◈
        </div>
        <h2 className="section-title mb-14">
          The Clock Is Ticking
        </h2>

        {/* Countdown blocks */}
        <div className="flex items-stretch justify-center gap-3 sm:gap-6">
          {blocks.map((block, i) => (
            <div key={block.label} className="flex items-center gap-3 sm:gap-6">
              {/* Block */}
              <div className="flex flex-col items-center gap-2">
                <div className="relative">
                  <div className="bg-panel border border-border rounded-sm w-20 sm:w-28 h-20 sm:h-28 flex items-center justify-center shadow-deep">
                    <span className="font-mono text-4xl sm:text-5xl font-bold text-accent tabular-nums leading-none">
                      {block.value}
                    </span>
                  </div>
                  {/* Corner accents */}
                  <div className="absolute top-0 left-0 w-2 h-2 border-t border-l border-accent" />
                  <div className="absolute top-0 right-0 w-2 h-2 border-t border-r border-accent" />
                  <div className="absolute bottom-0 left-0 w-2 h-2 border-b border-l border-accent" />
                  <div className="absolute bottom-0 right-0 w-2 h-2 border-b border-r border-accent" />
                </div>
                <div className="font-mono text-[10px] text-muted uppercase tracking-widest">
                  {block.label}
                </div>
              </div>

              {/* Separator colon — vertically centred to the block height, hidden after last */}
              {i < blocks.length - 1 && (
                <span className="font-mono text-2xl sm:text-3xl text-accent/40 font-bold self-start mt-4 sm:mt-6 select-none">
                  :
                </span>
              )}
            </div>
          ))}
        </div>

        <p className="text-text-muted text-sm font-mono mt-10 tracking-wider">
          Dec 11 – 15, 2025 &nbsp;•&nbsp; IIT [Host] Campus
        </p>
      </div>
    </section>
  );
}
