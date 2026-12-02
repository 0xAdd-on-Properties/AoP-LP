'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { X, Check } from 'lucide-react';

// Global handler for buttons across the showcase pages:
//   <button data-go="/buy">      -> navigates there
//   <button data-enquire="Get a quote">  -> opens a short enquiry form that lands in the admin leads list
// Using data attributes keeps those pages free of hooks and handlers.
export default function EnquiryHandler() {
  const router = useRouter();
  const [topic, setTopic] = useState<string | null>(null);
  const [form, setForm] = useState({ name: '', phone: '', message: '' });
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const pageRef = useRef('');

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = (e.target as HTMLElement | null)?.closest?.('[data-go], [data-enquire]') as HTMLElement | null;
      if (!el) return;
      const go = el.getAttribute('data-go');
      if (go) {
        e.preventDefault();
        router.push(go);
        return;
      }
      const label = el.getAttribute('data-enquire');
      if (label) {
        e.preventDefault();
        pageRef.current = window.location.pathname;
        setTopic(label);
        setState('idle');
      }
    };
    const onEvent = (e: Event) => {
      pageRef.current = window.location.pathname;
      setTopic(String((e as CustomEvent).detail ?? 'Enquiry'));
      setState('idle');
    };
    document.addEventListener('click', onClick);
    window.addEventListener('aop-enquire', onEvent);
    return () => {
      document.removeEventListener('click', onClick);
      window.removeEventListener('aop-enquire', onEvent);
    };
  }, [router]);

  useEffect(() => {
    if (!topic) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setTopic(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [topic]);

  if (!topic) return null;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState('sending');
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lead_type: 'general_enquiry',
          name: form.name,
          phone: form.phone,
          message: `[${topic}] on ${pageRef.current}${form.message ? ' - ' + form.message : ''}`,
          metadata: { topic, page: pageRef.current },
        }),
      });
      if (!res.ok) throw new Error('failed');
      setState('done');
      setForm({ name: '', phone: '', message: '' });
    } catch {
      setState('error');
    }
  };

  const input = 'w-full bg-white border border-black/10 rounded-xl px-3 py-2.5 text-sm text-[#1d1d1f] focus:outline-none focus:ring-2 focus:ring-emerald-600/30';

  return (
    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-4 bg-black/40" onClick={() => setTopic(null)} role="dialog" aria-modal="true">
      <div className="w-full max-w-md bg-white rounded-3xl p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-3 mb-4">
          <div>
            <h2 className="text-lg font-bold text-[#1d1d1f]">{topic}</h2>
            <p className="text-sm text-[#6e6e73] mt-0.5">Leave your number and our team will call you back.</p>
          </div>
          <button onClick={() => setTopic(null)} aria-label="Close" className="w-8 h-8 shrink-0 rounded-full flex items-center justify-center text-[#6e6e73] hover:bg-black/5">
            <X className="w-4 h-4" />
          </button>
        </div>

        {state === 'done' ? (
          <div className="text-center py-6">
            <div className="w-10 h-10 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto mb-3">
              <Check className="w-5 h-5" />
            </div>
            <p className="font-semibold text-[#1d1d1f]">Thanks, we've got it.</p>
            <p className="text-sm text-[#6e6e73] mt-1">We'll reach out shortly.</p>
            <button onClick={() => setTopic(null)} className="mt-4 px-5 py-2 rounded-full text-sm font-semibold bg-[#1d1d1f] text-white">Close</button>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-3">
            <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your name" className={input} />
            <input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="Phone number" inputMode="tel" className={input} />
            <textarea value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} rows={2} placeholder="Anything we should know? (optional)" className={input} />
            {state === 'error' && <p className="text-sm text-red-600">Could not send. Please try again.</p>}
            <button type="submit" disabled={state === 'sending'} className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white py-3 rounded-full font-semibold transition-colors">
              {state === 'sending' ? 'Sending...' : 'Request a call back'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
