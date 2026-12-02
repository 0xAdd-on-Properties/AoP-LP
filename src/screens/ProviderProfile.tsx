'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useStackApp, useUser } from '@hexclave/next';
import { CheckCircle2, Clock } from 'lucide-react';
import StandardNavbar from '../components/StandardNavbar';
import { PROVIDER_TRADE_OPTIONS, SERVICE_CITIES } from '../../lib/service-options';

type Profile = {
  business_name: string;
  trades: string[];
  cities: string[];
  phone: string;
  whatsapp: string;
  rate_note: string;
  experience_years: number | null;
  crew_size: number | null;
  about: string;
  verified: boolean;
  exists: boolean;
};

const inputClass =
  'w-full bg-white border border-black/10 rounded-xl px-4 py-2.5 text-[#1d1d1f] focus:outline-none focus:ring-2 focus:ring-emerald-600/30';
const labelClass = 'block text-sm font-medium text-[#1d1d1f] mb-1';

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`px-3.5 py-2 rounded-full text-sm font-medium transition-colors border ${
        active
          ? 'bg-emerald-600 text-white border-emerald-600'
          : 'bg-white text-[#1d1d1f] border-black/10 hover:bg-black/5'
      }`}
    >
      {children}
    </button>
  );
}

export default function ProviderProfile() {
  const app = useStackApp();
  const user = useUser({ or: 'return-null' });
  const [profile, setProfile] = useState<Profile | null>(null);
  const [forbidden, setForbidden] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      if (!user) return;
      try {
        const authHeaders = await app.getAuthHeaders();
        const res = await fetch('/api/user/provider-profile', { headers: authHeaders });
        if (res.status === 403) {
          setForbidden(true);
          return;
        }
        if (!res.ok) throw new Error('Failed to load');
        const data = await res.json();
        setProfile(data.profile);
      } catch {
        setError('Could not load your profile.');
      }
    };
    void load();
  }, [user?.id, app]);

  const update = <K extends keyof Profile>(key: K, value: Profile[K]) => {
    setSaved(false);
    setProfile((p) => (p ? { ...p, [key]: value } : p));
  };

  const toggle = (key: 'trades' | 'cities', value: string) => {
    if (!profile) return;
    const list = profile[key];
    update(key, list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setSaving(true);
    setError(null);
    try {
      const authHeaders = await app.getAuthHeaders();
      const res = await fetch('/api/user/provider-profile', {
        method: 'POST',
        headers: { ...authHeaders, 'Content-Type': 'application/json' },
        body: JSON.stringify(profile),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error || 'Could not save your profile');
      }
      setSaved(true);
      setProfile({ ...profile, exists: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save your profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f5f5f7]">
      <StandardNavbar />
      <main className="max-w-3xl mx-auto px-4 sm:px-6 pt-32 pb-16">
        <h1 className="text-3xl font-bold text-[#1d1d1f] mb-2">Your provider profile</h1>
        <p className="text-[#6e6e73] mb-8">
          Tell us what you do and where. This is how owners and our team find the right person for a job.
        </p>

        {forbidden && (
          <div className="text-center py-16 bg-white rounded-2xl border border-black/5">
            <p className="text-[#86868b] mb-4">Only service providers and builders have a provider profile.</p>
            <Link href="/onboarding" className="text-emerald-600 font-semibold hover:underline">
              Update your role
            </Link>
          </div>
        )}

        {error && !profile && !forbidden && <p className="text-red-600">{error}</p>}
        {!profile && !forbidden && !error && <p className="text-[#86868b]">Loading...</p>}

        {profile && (
          <form onSubmit={save} className="space-y-8">
            <div className="flex items-center gap-2 text-sm">
              {profile.verified ? (
                <span className="flex items-center gap-1.5 text-emerald-700 font-medium">
                  <CheckCircle2 className="w-4 h-4" /> Verified by AddonProp
                </span>
              ) : (
                <span className="flex items-center gap-1.5 text-[#86868b]">
                  <Clock className="w-4 h-4" /> Verification pending. We'll call to confirm your details.
                </span>
              )}
            </div>

            <section className="bg-white rounded-2xl border border-black/5 p-6 space-y-4">
              <h2 className="font-semibold text-[#1d1d1f]">About you</h2>
              <div>
                <label className={labelClass}>Business or crew name</label>
                <input
                  value={profile.business_name}
                  onChange={(e) => update('business_name', e.target.value)}
                  className={inputClass}
                  placeholder="e.g. Sri Sai Painting Works"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="min-w-0">
                  <label className={labelClass}>Phone</label>
                  <input value={profile.phone} onChange={(e) => update('phone', e.target.value)} className={inputClass} />
                </div>
                <div className="min-w-0">
                  <label className={labelClass}>WhatsApp (if different)</label>
                  <input value={profile.whatsapp} onChange={(e) => update('whatsapp', e.target.value)} className={inputClass} />
                </div>
                <div className="min-w-0">
                  <label className={labelClass}>Years of experience</label>
                  <input
                    type="number"
                    min="0"
                    value={profile.experience_years ?? ''}
                    onChange={(e) => update('experience_years', e.target.value === '' ? null : Number(e.target.value))}
                    className={inputClass}
                  />
                </div>
                <div className="min-w-0">
                  <label className={labelClass}>Crew size</label>
                  <input
                    type="number"
                    min="0"
                    value={profile.crew_size ?? ''}
                    onChange={(e) => update('crew_size', e.target.value === '' ? null : Number(e.target.value))}
                    className={inputClass}
                  />
                </div>
              </div>
              <div>
                <label className={labelClass}>Typical rates (optional)</label>
                <input
                  value={profile.rate_note}
                  onChange={(e) => update('rate_note', e.target.value)}
                  className={inputClass}
                  placeholder="e.g. Mason ₹900/day, tiles ₹60/sq ft"
                />
              </div>
              <div>
                <label className={labelClass}>A few lines about your work</label>
                <textarea
                  rows={3}
                  value={profile.about}
                  onChange={(e) => update('about', e.target.value)}
                  className={inputClass}
                  placeholder="Kinds of jobs you do, past work, anything owners should know"
                />
              </div>
            </section>

            <section className="bg-white rounded-2xl border border-black/5 p-6">
              <h2 className="font-semibold text-[#1d1d1f] mb-1">What do you do?</h2>
              <p className="text-sm text-[#86868b] mb-4">Pick every trade you work in.</p>
              <div className="flex flex-wrap gap-2">
                {PROVIDER_TRADE_OPTIONS.map((t) => (
                  <Chip key={t.value} active={profile.trades.includes(t.value)} onClick={() => toggle('trades', t.value)}>
                    {t.label}
                  </Chip>
                ))}
              </div>
            </section>

            <section className="bg-white rounded-2xl border border-black/5 p-6">
              <h2 className="font-semibold text-[#1d1d1f] mb-1">Where do you work?</h2>
              <p className="text-sm text-[#86868b] mb-4">Pick every city you can take jobs in.</p>
              <div className="flex flex-wrap gap-2">
                {SERVICE_CITIES.map((c) => (
                  <Chip key={c} active={profile.cities.includes(c)} onClick={() => toggle('cities', c)}>
                    {c}
                  </Chip>
                ))}
              </div>
            </section>

            {error && <p className="text-sm text-red-600">{error}</p>}

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="submit"
                disabled={saving}
                className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white px-6 py-3 rounded-full font-semibold transition-colors"
              >
                {saving ? 'Saving...' : profile.exists ? 'Save changes' : 'Save and continue'}
              </button>
              {saved && (
                <>
                  <span className="text-sm text-emerald-700 font-medium">Saved.</span>
                  <Link href="/dashboard/provider-quotes" className="text-sm font-semibold text-emerald-600 hover:underline">
                    Find jobs to quote →
                  </Link>
                </>
              )}
            </div>
          </form>
        )}
      </main>
    </div>
  );
}
