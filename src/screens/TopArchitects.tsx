'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Send, ArrowRight } from 'lucide-react';
import StandardNavbar from '../components/StandardNavbar';
import Footer from '../components/Footer';
import { SERVICE_CITIES } from '../../lib/service-options';

export default function TopArchitects({
  listedSection = null,
  listedCount = 0,
}: {
  listedSection?: React.ReactNode;
  listedCount?: number;
}) {
  const [form, setForm] = useState({ name: '', email: '', phone: '', city: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const update = (field: string, value: string) => setForm((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lead_type: 'architect_inquiry', ...form }),
      });
      if (!res.ok) throw new Error('Failed');
      setDone(true);
    } catch {
      setError('Could not submit your request. Try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    'w-full bg-white border border-black/10 rounded-xl px-4 py-2.5 text-[#1d1d1f] focus:outline-none focus:ring-2 focus:ring-emerald-600/30';
  const labelClass = 'block text-sm font-medium text-[#1d1d1f] mb-1';

  return (
    <div className="min-h-screen bg-[#f5f5f7]">
      <StandardNavbar />
      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-28 sm:pt-32 pb-16">
        <div className="max-w-2xl mb-10">
          <p className="text-sm font-medium text-emerald-600 mb-3">Design Partners</p>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#1d1d1f] mb-4 tracking-tight">Top Architects</h1>
          <p className="text-lg text-[#6e6e73] leading-relaxed">
            Architects for Vastu-aligned homes, plan approvals, and earthship and natural building across
            Andhra Pradesh and Hyderabad.
          </p>
        </div>

        {listedCount > 0 && (
          <div className="mb-12">
            <h2 className="text-xl font-bold text-[#1d1d1f] mb-4">Architects we work with</h2>
            {listedSection}
          </div>
        )}

        <div className="bg-white rounded-3xl border border-black/5 p-6 sm:p-8 mb-16">
          <h2 className="text-xl font-bold text-[#1d1d1f] mb-2">
            {listedCount > 0 ? 'More architects are joining' : "We're onboarding architects now"}
          </h2>
          <p className="text-[#6e6e73] leading-relaxed max-w-2xl mb-5">
            We're building the network city by city, starting with Rajahmundry and Hyderabad. Each architect is checked for
            Council of Architecture registration, the ability to handle municipal plan approvals, and completed residential
            work before they're listed. Until then, tell us your project and we'll match you personally.
          </p>
          <div className="flex flex-wrap gap-2 mb-6">
            {SERVICE_CITIES.map((c) => (
              <span key={c} className="px-3 py-1.5 rounded-full text-sm bg-[#f5f5f7] text-[#1d1d1f]">{c}</span>
            ))}
          </div>
          <Link href="/signup" className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 hover:text-emerald-800">
            Are you an architect? Join as a provider <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="max-w-2xl mx-auto bg-white rounded-3xl border border-black/5 p-6 sm:p-10">
          {done ? (
            <div className="text-center py-8">
              <h3 className="text-xl font-bold text-[#1d1d1f] mb-2">Request received</h3>
              <p className="text-[#6e6e73]">We'll match you with an architect and reach out shortly.</p>
            </div>
          ) : (
            <>
              <h2 className="text-xl font-bold text-[#1d1d1f] mb-1">Looking for an architect?</h2>
              <p className="text-[#6e6e73] text-sm mb-6">Tell us about your project and we'll connect you with the right studio.</p>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={labelClass}>Name</label>
                    <input required value={form.name} onChange={(e) => update('name', e.target.value)} className={inputClass} />
                  </div>
                  <div>
                    <label className={labelClass}>City</label>
                    <input value={form.city} onChange={(e) => update('city', e.target.value)} className={inputClass} placeholder="Visakhapatnam" />
                  </div>
                  <div>
                    <label className={labelClass}>Email</label>
                    <input type="email" value={form.email} onChange={(e) => update('email', e.target.value)} className={inputClass} />
                  </div>
                  <div>
                    <label className={labelClass}>Phone</label>
                    <input value={form.phone} onChange={(e) => update('phone', e.target.value)} className={inputClass} />
                  </div>
                </div>
                <div>
                  <label className={labelClass}>Project details</label>
                  <textarea rows={4} value={form.message} onChange={(e) => update('message', e.target.value)} className={inputClass} placeholder="Plot size, budget, style you're after..." />
                </div>
                {error && <p className="text-sm text-red-600">{error}</p>}
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white py-3 rounded-full font-semibold transition-colors"
                >
                  <Send className="w-4 h-4" />
                  {submitting ? 'Sending...' : 'Request an architect'}
                </button>
              </form>
            </>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
