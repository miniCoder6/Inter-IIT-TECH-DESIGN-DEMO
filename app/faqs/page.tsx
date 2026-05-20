'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

const faqs = [
  {
    q: 'Who can participate in Inter IIT Tech Meet?',
    a: 'All undergraduate students enrolled at any of the 23 Indian Institutes of Technology are eligible. Teams are organized by IIT contingents, managed by Contingent Leaders (CLs) and Deputy CLs (DCLs).',
  },
  {
    q: 'How does team registration work?',
    a: 'The Contingent Leader (CL) of each IIT logs into the portal using their assigned credentials and registers team members for specific Problem Statements. Individual participants cannot create their own accounts.',
  },
  {
    q: 'What are the five competition domains?',
    a: 'The five domains are: High Prep (intensive, weeks of preparation required), Mid Prep (balanced preparation), Low Prep (quick turnaround challenges), No Prep (on-the-spot problems), and Research & Innovation (academic research problems).',
  },
  {
    q: 'What is the submission file size limit?',
    a: 'Submissions can be large — up to 100GB ZIP files for some problem statements. The portal uses AWS S3 Multipart Upload to handle massive files safely. Never submit via email; always use the portal.',
  },
  {
    q: 'What happens if I miss the submission deadline?',
    a: 'The portal hard-locks at the deadline with millisecond precision. Any late submissions (if system-allowed at all) are timestamped to the second, and rulebook penalties apply. Always submit well before the deadline.',
  },
  {
    q: 'How do I raise a contention after results are announced?',
    a: 'Use the Contention Portal (available after results announcement). It provides a real-time queue system where you can submit your dispute. Judges process contentions live using the admin control panel.',
  },
  {
    q: 'How do I arrange accommodation for my contingent?',
    a: 'After registering your team members in the registration portal, use the Accommodation Portal to declare gender ratios and dietary preferences. Accommodation is assigned based on this validated data.',
  },
  {
    q: 'Is my team\'s submission data secure?',
    a: 'Yes. All submission files are stored in encrypted AWS S3 buckets. Even Host IIT administrators cannot access submission files before the official judging window opens. AWS IAM time-locks enforce this.',
  },
  {
    q: 'How do I contact the organizing team for technical issues?',
    a: 'Reach out via the Contact Us page or the official outreach email. For urgent portal issues during competition, use the emergency contact listed on the contingent portal dashboard.',
  },
];

export default function FAQsPage() {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <div className="min-h-screen bg-void pt-20">
      <div className="relative py-16 bg-deep border-b border-border">
        <div className="relative max-w-4xl mx-auto px-4 text-center">
          <div className="font-mono text-[10px] text-accent uppercase tracking-[0.3em] mb-3">◈ Help ◈</div>
          <h1 className="section-title mb-3">Frequently Asked Questions</h1>
          <p className="text-text-muted text-sm">Everything you need to know about the competition.</p>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-16">
        <div className="space-y-3">
          {faqs.map((faq, i) => (
            <div
              key={i}
              className={`bg-panel border rounded-sm overflow-hidden transition-all duration-300 ${
                open === i ? 'border-accent/40' : 'border-border hover:border-border/80'
              }`}
            >
              <button
                onClick={() => setOpen(open === i ? null : i)}
                className="w-full flex items-center justify-between px-5 py-4 text-left"
              >
                <span className="font-display text-text-primary text-sm font-semibold tracking-wide pr-4">
                  {faq.q}
                </span>
                <ChevronDown
                  size={16}
                  className={`text-accent flex-shrink-0 transition-transform duration-300 ${
                    open === i ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {open === i && (
                <div className="px-5 pb-5 border-t border-border/50">
                  <p className="text-text-secondary text-sm leading-relaxed pt-4">{faq.a}</p>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="mt-12 bg-panel border border-accent/20 rounded-sm p-6 text-center">
          <div className="font-display text-text-primary font-bold text-sm mb-2 tracking-wide">
            Still have questions?
          </div>
          <p className="text-text-muted text-xs mb-4">
            Our team is available throughout the competition period.
          </p>
          <a href="/contact-us" className="btn-outline py-2 px-6 text-xs">
            Contact Us
          </a>
        </div>
      </div>
    </div>
  );
}
