'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Users, Upload, AlertCircle, Save, Plus, Trash2, Shield, ChevronRight, Image as ImageIcon } from 'lucide-react';

interface Member {
  id: string;
  name: string;
  phone: string;
  email: string;
  linkedin: string;
  photoUrl: string;
}

export default function RegisterPSPage({ params }: { params: { ps_id: string } }) {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [members, setMembers] = useState<Member[]>([
    { id: '1', name: '', phone: '', email: '', linkedin: '', photoUrl: '' }
  ]);
  const psId = params.ps_id;

  useEffect(() => {
    fetch('/api/auth/me', { credentials: 'include' })
      .then(r => { if (!r.ok) router.push('/login'); return r.json(); })
      .then(d => {
        if (d.role === 'JUDGE') { router.push('/judge-portal'); return; }
        if (d.role !== 'CL' && d.role !== 'DCL') { router.push('/login'); return; }
        setUser(d);
      })
      .catch(() => router.push('/login'));
  }, []);

  if (!user) return (
    <div className="min-h-screen bg-void flex items-center justify-center">
      <div className="w-6 h-6 border-2 border-accent/30 border-t-accent rounded-full animate-spin" />
    </div>
  );

  const addMember = () => {
    if (members.length >= 5) return;
    setMembers([...members, { id: Date.now().toString(), name: '', phone: '', email: '', linkedin: '', photoUrl: '' }]);
  };

  const removeMember = (id: string) => {
    if (members.length <= 1) return;
    setMembers(members.filter(m => m.id !== id));
  };

  const updateMember = (id: string, field: keyof Member, value: string) => {
    setMembers(members.map(m => m.id === id ? { ...m, [field]: value } : m));
  };

  const handlePhotoUpload = async (id: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Simulate S3 Pre-signed URL flow
    updateMember(id, 'photoUrl', 'uploading...');
    
    setTimeout(() => {
      // Mocked successful S3 upload path
      updateMember(id, 'photoUrl', `s3://interiit-assets/photos/${psId}/${id}-${file.name}`);
    }, 1500);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    // Simulate API save
    setTimeout(() => {
      setLoading(false);
      router.push('/contingent-portal');
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-void pt-20 pb-20 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-accent/5 rounded-full blur-[120px] pointer-events-none" />
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 relative z-10">
        
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs font-mono text-muted uppercase tracking-widest mb-8">
          <Link href="/contingent-portal" className="hover:text-accent transition-colors">Portal</Link>
          <ChevronRight size={12} />
          <Link href="/ps-registrations" className="hover:text-accent transition-colors">Categories</Link>
          <ChevronRight size={12} />
          <span className="text-accent">Register</span>
        </div>

        <div className="mb-10">
          <div className="flex items-center gap-3 mb-4">
            <h1 className="font-display text-3xl font-bold text-text-primary">
              Team Registration
            </h1>
            <span className="bg-surface border border-border px-3 py-1 rounded-sm text-xs font-mono text-text-secondary uppercase tracking-widest">
              {psId}
            </span>
          </div>
          <p className="text-text-muted text-sm leading-relaxed max-w-2xl mb-6">
            Enter the details of the contingent members participating in this problem statement. 
            Ensure photographs are clear and well-lit as they will be used for on-campus verification via the Security App.
          </p>

          <div className="bg-accent/10 border border-accent/20 rounded-sm p-4 flex items-start gap-3">
            <Shield size={16} className="text-accent mt-0.5" />
            <div>
              <h4 className="text-accent text-sm font-bold mb-1">Strict Modification Policy</h4>
              <p className="text-muted text-xs leading-relaxed">
                Once submitted, team compositions cannot be altered through this portal. Any emergency changes must be 
                communicated directly between the CL and the Host IIT via official channels.
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {members.map((member, index) => (
            <div key={member.id} className="bg-panel border border-border rounded-sm p-6 relative group transition-colors hover:border-border/80">
              
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-border/50">
                <h3 className="font-display text-lg font-bold text-text-primary flex items-center gap-2">
                  <Users size={18} className="text-accent" /> Member {index + 1}
                </h3>
                {members.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeMember(member.id)}
                    className="text-muted hover:text-red-400 transition-colors p-2"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block font-mono text-[10px] text-muted uppercase tracking-widest mb-2">Full Name</label>
                  <input
                    type="text"
                    required
                    value={member.name}
                    onChange={(e) => updateMember(member.id, 'name', e.target.value)}
                    className="input-field"
                    placeholder="Enter legal name"
                  />
                </div>
                
                <div>
                  <label className="block font-mono text-[10px] text-muted uppercase tracking-widest mb-2">Email Address</label>
                  <input
                    type="email"
                    required
                    value={member.email}
                    onChange={(e) => updateMember(member.id, 'email', e.target.value)}
                    className="input-field"
                    placeholder="Institute email preferred"
                  />
                </div>

                <div>
                  <label className="block font-mono text-[10px] text-muted uppercase tracking-widest mb-2">Phone Number</label>
                  <input
                    type="tel"
                    required
                    value={member.phone}
                    onChange={(e) => updateMember(member.id, 'phone', e.target.value)}
                    className="input-field"
                    placeholder="+91"
                  />
                </div>

                <div>
                  <label className="block font-mono text-[10px] text-muted uppercase tracking-widest mb-2">LinkedIn URL</label>
                  <input
                    type="url"
                    required
                    value={member.linkedin}
                    onChange={(e) => updateMember(member.id, 'linkedin', e.target.value)}
                    className="input-field"
                    placeholder="https://linkedin.com/in/..."
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block font-mono text-[10px] text-muted uppercase tracking-widest mb-2">Identity Photograph (Required for Verification App)</label>
                  <div className={`border-2 border-dashed ${member.photoUrl ? 'border-accent/50 bg-accent/5' : 'border-border bg-surface'} rounded-sm p-6 flex flex-col items-center justify-center text-center transition-colors`}>
                    
                    {member.photoUrl === 'uploading...' ? (
                      <div className="flex flex-col items-center">
                        <div className="w-8 h-8 border-2 border-accent/30 border-t-accent rounded-full animate-spin mb-3" />
                        <span className="text-sm text-text-secondary">Uploading to secure S3 bucket...</span>
                      </div>
                    ) : member.photoUrl ? (
                      <div className="flex flex-col items-center">
                        <div className="w-12 h-12 bg-accent/20 text-accent rounded-full flex items-center justify-center mb-3">
                          <ImageIcon size={20} />
                        </div>
                        <span className="text-sm text-text-primary mb-1">Photo Uploaded Successfully</span>
                        <span className="text-xs text-muted font-mono">{member.photoUrl.split('/').pop()}</span>
                        
                        <label className="mt-4 cursor-pointer text-xs font-medium text-accent hover:text-accent/80 transition-colors">
                          Replace Photo
                          <input type="file" className="hidden" accept="image/*" onChange={(e) => handlePhotoUpload(member.id, e)} />
                        </label>
                      </div>
                    ) : (
                      <>
                        <Upload size={24} className="text-muted mb-3" />
                        <p className="text-sm text-text-secondary mb-1">Click to upload or drag and drop</p>
                        <p className="text-xs text-muted mb-4">PNG, JPG up to 5MB. Must be a clear front-facing headshot.</p>
                        <label className="btn-outline cursor-pointer px-4 py-2 text-xs">
                          Select Image
                          <input type="file" required className="hidden" accept="image/*" onChange={(e) => handlePhotoUpload(member.id, e)} />
                        </label>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4">
            <button
              type="button"
              onClick={addMember}
              disabled={members.length >= 5}
              className="btn-outline w-full sm:w-auto flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Plus size={16} />
              Add Another Member
            </button>

            <button
              type="submit"
              disabled={loading || members.some(m => m.photoUrl === 'uploading...' || !m.photoUrl)}
              className="btn-primary w-full sm:w-auto flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-void/40 border-t-void rounded-full animate-spin" />
                  Saving Configuration...
                </>
              ) : (
                <>
                  <Save size={16} />
                  Submit Registration
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
