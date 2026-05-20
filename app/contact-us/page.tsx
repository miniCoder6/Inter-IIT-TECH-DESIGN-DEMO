import { Mail, Linkedin, Instagram, MapPin, Phone } from 'lucide-react';

const contacts = [
  { label: 'General Inquiries', email: 'outreach@interiit-tech.com', icon: Mail },
  { label: 'Technical Support', email: 'tech@interiit-tech.com', icon: Mail },
  { label: 'Media & Partnerships', email: 'media@interiit-tech.com', icon: Mail },
];

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-void pt-20">
      <div className="relative py-16 bg-deep border-b border-border">
        <div className="relative max-w-4xl mx-auto px-4 text-center">
          <div className="font-mono text-[10px] text-accent uppercase tracking-[0.3em] mb-3">◈ Get In Touch ◈</div>
          <h1 className="section-title mb-3">Contact Us</h1>
          <p className="text-text-muted text-sm">Reach out to the Inter IIT Tech Meet organizing team.</p>
        </div>
      </div>
      <div className="max-w-4xl mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-4">
            <h2 className="font-display text-text-primary font-bold text-lg tracking-wide mb-6">Contact Points</h2>
            {contacts.map((c) => {
              const Icon = c.icon;
              return (
                <div key={c.label} className="bg-panel border border-border rounded-sm p-5 hover:border-accent/30 transition-all group">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 bg-accent/10 border border-accent/20 rounded-sm flex items-center justify-center flex-shrink-0">
                      <Icon size={14} className="text-accent" />
                    </div>
                    <div>
                      <div className="font-mono text-[10px] text-muted mb-1">{c.label}</div>
                      <a href={`mailto:${c.email}`} className="text-text-secondary hover:text-accent text-sm transition-colors">
                        {c.email}
                      </a>
                    </div>
                  </div>
                </div>
              );
            })}
            <div className="bg-panel border border-border rounded-sm p-5">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-accent/10 border border-accent/20 rounded-sm flex items-center justify-center flex-shrink-0">
                  <MapPin size={14} className="text-accent" />
                </div>
                <div>
                  <div className="font-mono text-[10px] text-muted mb-1">Host Campus</div>
                  <div className="text-text-secondary text-sm">IIT [Host], India</div>
                  <div className="text-muted text-xs mt-1">Dec 11–15, 2025</div>
                </div>
              </div>
            </div>
          </div>
          <div className="bg-panel border border-border rounded-sm p-6">
            <h3 className="font-display text-text-primary font-bold text-sm tracking-wide mb-5">Send a Message</h3>
            <div className="space-y-4">
              <div>
                <label className="block font-mono text-[10px] text-muted uppercase tracking-widest mb-1.5">Your Name</label>
                <input type="text" className="input-field" placeholder="Full name" />
              </div>
              <div>
                <label className="block font-mono text-[10px] text-muted uppercase tracking-widest mb-1.5">Email</label>
                <input type="email" className="input-field" placeholder="you@iit.ac.in" />
              </div>
              <div>
                <label className="block font-mono text-[10px] text-muted uppercase tracking-widest mb-1.5">Message</label>
                <textarea className="input-field h-28 resize-none" placeholder="Your message..." />
              </div>
              <button className="btn-primary w-full">Send Message</button>
            </div>
            <p className="text-muted text-[10px] font-mono mt-4">This form is for general inquiries. For portal-related issues, email the tech support address directly.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
