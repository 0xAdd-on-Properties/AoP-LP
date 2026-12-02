'use client';

import { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';

// Footer newsletter signup: stored as a lead so the team can see and export subscribers.
export default function NewsletterForm() {
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState('sending');
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lead_type: 'newsletter', name: email.split('@')[0] || 'Subscriber', email }),
      });
      if (!res.ok) throw new Error('failed');
      setState('done');
      setEmail('');
    } catch {
      setState('error');
    }
  };

  if (state === 'done') {
    return (
      <p className="flex items-center justify-center gap-2 text-emerald-400 text-sm font-medium">
        <Check className="w-4 h-4" /> You're on the list. Thank you!
      </p>
    );
  }

  return (
    <form onSubmit={submit} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
      <input
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Enter your email"
        aria-label="Email address"
        className="flex-1 min-w-0 bg-white/10 border border-white/10 rounded-full px-5 py-3 text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 transition-all text-sm"
      />
      <button
        type="submit"
        disabled={state === 'sending'}
        className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 px-6 py-3 rounded-full font-medium text-white transition-colors flex items-center justify-center gap-2 text-sm flex-shrink-0"
      >
        <span>{state === 'sending' ? 'Subscribing...' : 'Subscribe'}</span>
        <ArrowRight className="w-4 h-4" />
      </button>
      {state === 'error' && <p className="text-red-400 text-xs sm:basis-full">Could not subscribe. Please try again.</p>}
    </form>
  );
}
