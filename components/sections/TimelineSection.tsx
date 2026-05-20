import { CheckCircle, Clock, Lock } from 'lucide-react';

const timeline = [
  {
    phase: '01',
    date: 'Mid June',
    title: 'Wireframing Complete',
    desc: 'All portal wireframes finalized and handed to design team.',
    status: 'done',
  },
  {
    phase: '02',
    date: 'End Aug – Sep 1',
    title: 'Main Site Launch',
    desc: 'Public-facing website deployed. Problem Statements visible.',
    status: 'active',
  },
  {
    phase: '03',
    date: 'Oct',
    title: 'PS Registration Portal',
    desc: 'Contingent Leaders can register teams for problem statements.',
    status: 'upcoming',
  },
  {
    phase: '04',
    date: 'Oct',
    title: 'Contingent Portal',
    desc: 'Full CL/DCL dashboard for managing contingent operations.',
    status: 'upcoming',
  },
  {
    phase: '05',
    date: 'End Oct',
    title: 'Submission Portal',
    desc: 'Stress-tested, S3 multipart upload system goes live.',
    status: 'upcoming',
  },
  {
    phase: '06',
    date: 'End Nov',
    title: 'Contention Portal',
    desc: 'Real-time WebSocket-powered dispute resolution system.',
    status: 'upcoming',
  },
  {
    phase: '07',
    date: 'Dec 11–15',
    title: 'Event Day',
    desc: 'Inter IIT Tech Meet 2025 — Live competition begins.',
    status: 'upcoming',
  },
];

const statusConfig = {
  done: { icon: CheckCircle, color: '#34D399', label: 'Completed' },
  active: { icon: Clock, color: '#E8C547', label: 'In Progress' },
  upcoming: { icon: Lock, color: '#6B7280', label: 'Upcoming' },
};

export default function TimelineSection() {
  return (
    <section className="py-24 bg-void">
      <div className="max-w-4xl mx-auto px-4">
        <div className="text-center mb-14">
          <div className="font-mono text-[10px] text-accent uppercase tracking-[0.3em] mb-3">
            ◈ Deployment Timeline ◈
          </div>
          <h2 className="section-title">Portal Rollout Schedule</h2>
          <p className="text-text-muted text-sm mt-4 max-w-xl mx-auto">
            Each portal is stress-tested and security-audited before release. No portal launches without passing all automated checks.
          </p>
        </div>

        {/* Timeline */}
        <div className="relative">
          {/* Vertical line */}
          <div className="absolute left-6 top-0 bottom-0 w-px bg-gradient-to-b from-accent/40 via-border to-transparent" />

          <div className="space-y-8">
            {timeline.map((item) => {
              const { icon: Icon, color, label } = statusConfig[item.status as keyof typeof statusConfig];
              return (
                <div key={item.phase} className="relative flex gap-8 pl-16">
                  {/* Circle on line */}
                  <div
                    className="absolute left-4 top-1 w-5 h-5 rounded-full border-2 flex items-center justify-center z-10"
                    style={{
                      borderColor: color,
                      backgroundColor: item.status === 'active' ? color : '#030508',
                    }}
                  >
                    {item.status === 'active' && (
                      <div className="w-2 h-2 rounded-full bg-void" />
                    )}
                    {item.status === 'done' && (
                      <div className="w-2 h-2 rounded-full" style={{ background: color }} />
                    )}
                  </div>

                  {/* Card */}
                  <div
                    className={`flex-1 bg-panel border rounded-sm p-5 transition-all duration-300 ${
                      item.status === 'active'
                        ? 'border-accent/40 shadow-accent'
                        : item.status === 'done'
                        ? 'border-border/50 opacity-70'
                        : 'border-border/30'
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[10px] text-muted">PHASE {item.phase}</span>
                        <span className="font-mono text-[10px] text-muted">·</span>
                        <span className="font-mono text-[10px]" style={{ color }}>
                          {item.date}
                        </span>
                      </div>
                      <div
                        className="flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded-sm border"
                        style={{
                          color,
                          borderColor: `${color}40`,
                          background: `${color}10`,
                        }}
                      >
                        <Icon size={10} />
                        {label}
                      </div>
                    </div>
                    <h3 className="font-display text-text-primary font-bold text-sm tracking-wide mb-1">
                      {item.title}
                    </h3>
                    <p className="text-text-muted text-xs">{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
