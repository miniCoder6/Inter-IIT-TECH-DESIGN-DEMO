'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { ArrowRight, ChevronDown } from 'lucide-react';

export default function HeroSection() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const particles: { x: number; y: number; vx: number; vy: number; size: number; opacity: number }[] = [];
    const count = 80;

    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        size: Math.random() * 1.5 + 0.5,
        opacity: Math.random() * 0.4 + 0.05,
      });
    }

    let animId: number;
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      particles.forEach((p, i) => {
        particles.slice(i + 1).forEach((p2) => {
          const dx = p.x - p2.x;
          const dy = p.y - p2.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 140) {
            ctx.beginPath();
            ctx.strokeStyle = `rgba(232, 197, 71, ${0.06 * (1 - dist / 140)})`;
            ctx.lineWidth = 0.5;
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
          }
        });
      });

      particles.forEach((p) => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(232, 197, 71, ${p.opacity})`;
        ctx.fill();

        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
      });

      animId = requestAnimationFrame(animate);
    };

    animate();

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <section className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden bg-void">
      {/* Canvas particle bg */}
      <canvas ref={canvasRef} className="absolute inset-0 z-0" />

      {/* Grid overlay */}
      <div
        className="absolute inset-0 z-0 opacity-30"
        style={{
          backgroundImage:
            'linear-gradient(rgba(232,197,71,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(232,197,71,0.04) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
        }}
      />

      {/* Radial gradient overlay */}
      <div className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_center,rgba(232,197,71,0.07)_0%,transparent_65%)]" />
      {/* Bottom fade so next section blends cleanly */}
      <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-void to-transparent z-0" />

      {/* Scan line effect – defined via globals.css @keyframes scan */}
      <div
        className="absolute left-0 right-0 h-px z-10 pointer-events-none animate-scan"
        style={{
          background: 'linear-gradient(90deg, transparent, rgba(232,197,71,0.4), transparent)',
        }}
      />

      {/* Main content — pt accounts for fixed navbar (~80px) */}
      <div className="relative z-10 text-center px-4 max-w-5xl mx-auto w-full pt-20">
        {/* Edition badge */}
        <div
          className="inline-flex items-center gap-2 bg-surface/80 border border-accent/30 rounded-sm px-4 py-2 mb-8"
          style={{ animation: 'fadeInDown 0.8s ease forwards', opacity: 0, animationDelay: '0.2s' }}
        >
          <div className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse-slow" />
          <span className="font-mono text-xs text-accent tracking-widest uppercase">
            Edition 2025 — Registration Open
          </span>
        </div>

        {/* Main title */}
        <h1
          className="font-display text-white mb-4"
          style={{ animation: 'fadeInUp 0.9s ease forwards', opacity: 0, animationDelay: '0.35s' }}
        >
          <span
            className="block text-5xl sm:text-7xl md:text-8xl lg:text-9xl font-black leading-none tracking-tight"
            style={{
              background: 'linear-gradient(180deg, #FFFFFF 0%, rgba(255,255,255,0.6) 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            INTER IIT
          </span>
          <span
            className="block text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-bold leading-none tracking-[0.15em] mt-2"
            style={{ color: '#E8C547' }}
          >
            TECH MEET
          </span>
        </h1>

        {/* Tagline */}
        <p
          className="text-text-muted text-base sm:text-lg md:text-xl font-light tracking-widest uppercase mb-2 font-mono"
          style={{ animation: 'fadeInUp 1s ease forwards', opacity: 0, animationDelay: '0.5s' }}
        >
          — Design to be filled by design team —
        </p>
        <p
          className="text-text-secondary text-sm sm:text-base max-w-2xl mx-auto leading-relaxed mb-10"
          style={{ animation: 'fadeInUp 1s ease forwards', opacity: 0, animationDelay: '0.6s' }}
        >
          The most prestigious inter-collegiate technical competition in India.
          23 IITs. 5 domains. One leaderboard.
        </p>

        {/* CTAs */}
        <div
          className="flex flex-col sm:flex-row items-center justify-center gap-4"
          style={{ animation: 'fadeInUp 1s ease forwards', opacity: 0, animationDelay: '0.75s' }}
        >
          <Link href="/problem-statement" className="btn-primary flex items-center gap-2">
            View Problem Statements
            <ArrowRight size={14} />
          </Link>
          <Link href="/login" className="btn-outline flex items-center gap-2">
            Contingent Login
          </Link>
        </div>

        {/* Mini stats strip */}
        <div
          className="flex flex-wrap items-center justify-center gap-6 sm:gap-10 mt-14 pt-10 border-t border-border/30"
          style={{ animation: 'fadeIn 1.2s ease forwards', opacity: 0, animationDelay: '1s' }}
        >
          {[
            { value: '23', label: 'IITs' },
            { value: '5', label: 'Domains' },
            { value: '100+', label: 'Problem Statements' },
            { value: '2025', label: 'Edition' },
          ].map((stat) => (
            <div key={stat.label} className="text-center">
              <div className="font-display text-2xl sm:text-3xl font-bold text-accent">{stat.value}</div>
              <div className="font-mono text-[10px] text-muted uppercase tracking-widest mt-1">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Scroll indicator — safely inside hero, above bottom fade */}
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2 animate-bounce">
        <span className="font-mono text-[10px] text-muted tracking-widest">SCROLL</span>
        <ChevronDown size={16} className="text-muted" />
      </div>

      <style>{`
        @keyframes fadeInDown {
          from { opacity: 0; transform: translateY(-20px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to   { opacity: 1; }
        }
      `}</style>
    </section>
  );
}
