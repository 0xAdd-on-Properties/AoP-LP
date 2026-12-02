'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@hexclave/next';
import { X, ArrowRight, Search, Wrench } from 'lucide-react';
import { setIntent } from '../../../../lib/intent';
import { FEATURE_CONTEXTS, FALLBACK_CONTEXT, ROLE_DASHBOARD, ROLE_LABEL, type Action } from './featureContexts';

export type FeatureLike = {
  title: string;
  description: string;
  icon: React.ReactNode;
  image: string;
  details: { overview: string; features: string[]; benefits: string; process: string };
};

/**
 * A technology's detail popup. Two tabs by who is looking: someone who wants it gets ways to act,
 * someone who provides it gets a path into onboarding with the right role already chosen.
 */
export default function FeatureModal({ feature, onClose }: { feature: FeatureLike; onClose: () => void }) {
  const router = useRouter();
  const user = useUser({ or: 'return-null' });
  const ctx = FEATURE_CONTEXTS[feature.title] ?? FALLBACK_CONTEXT;
  const [tab, setTab] = useState<'seeker' | 'provider'>('seeker');

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [onClose]);

  const join = () => {
    const p = ctx.provider;
    if (!p.role) return; // handled by the enquire button below
    setIntent({ role: p.role, topic: feature.title, from: window.location.pathname });
    onClose();
    // Signed-in visitors pick their role straight away; new visitors sign up first and are brought back to it.
    router.push(user ? '/onboarding' : '/signup');
  };

  const run = (a: Action) => {
    if (a.go) { onClose(); router.push(a.go); }
  };

  const actionBtn = (a: Action, primary: boolean) => {
    const cls = primary
      ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
      : 'border border-black/10 hover:bg-black/5 text-[#1d1d1f]';
    const common = `flex-1 px-6 py-3 rounded-full font-medium transition-colors text-sm text-center ${cls}`;
    return a.enquire ? (
      <button key={a.text} type="button" data-enquire={a.enquire} className={common}>{a.text}</button>
    ) : (
      <button key={a.text} type="button" onClick={() => run(a)} className={common}>{a.text}</button>
    );
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-0 sm:p-4" onClick={onClose} role="dialog" aria-modal="true" aria-label={feature.title}>
      <div className="bg-white border border-black/10 rounded-t-3xl sm:rounded-3xl max-w-3xl w-full max-h-[92vh] overflow-y-auto shadow-2xl" onClick={(e) => e.stopPropagation()}>
        {/* header with the card's own image */}
        <div className="relative h-36 sm:h-44 overflow-hidden rounded-t-3xl">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={feature.image} alt="" className="absolute inset-0 w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
          <button onClick={onClose} aria-label="Close" className="absolute top-4 right-4 w-9 h-9 bg-white/90 hover:bg-white rounded-full flex items-center justify-center text-[#1d1d1f] transition-colors">
            <X className="w-4 h-4" />
          </button>
          <div className="absolute bottom-0 inset-x-0 p-5 sm:p-6 flex items-end gap-4">
            <div className="w-11 h-11 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center text-white shrink-0 [&>svg]:w-5 [&>svg]:h-5">{feature.icon}</div>
            <div className="min-w-0">
              <h3 className="text-xl sm:text-2xl font-bold text-white">{feature.title}</h3>
              <p className="text-white/80 text-sm line-clamp-2">{feature.description}</p>
            </div>
          </div>
        </div>

        <div className="p-5 sm:p-8">
          {ctx.preview && (
            <p className="text-xs font-medium text-amber-800 bg-amber-50 rounded-lg px-3 py-2 mb-5">
              In development. Join the waitlist and we will tell you when it launches.
            </p>
          )}

          <p className="text-[#1d1d1f] leading-relaxed mb-6">{feature.details.overview}</p>

          {/* who is looking? */}
          <div className="inline-flex rounded-full bg-[#f5f5f7] p-1 mb-5 w-full sm:w-auto">
            {([
              ['seeker', 'I want this', <Search key="s" className="w-3.5 h-3.5" />],
              ['provider', 'I provide this', <Wrench key="p" className="w-3.5 h-3.5" />],
            ] as const).map(([k, label, icon]) => (
              <button
                key={k}
                onClick={() => setTab(k)}
                className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-5 py-2 rounded-full text-sm font-medium transition-colors ${
                  tab === k ? 'bg-[#1d1d1f] text-white shadow-sm' : 'text-[#6e6e73] hover:text-[#1d1d1f]'
                }`}
              >
                {icon}{label}
              </button>
            ))}
          </div>

          {tab === 'seeker' ? (
            <div>
              <h4 className="text-lg font-bold text-[#1d1d1f] mb-1">{ctx.seeker.headline}</h4>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 my-4">
                {feature.details.features.slice(0, 4).map((f) => (
                  <li key={f} className="text-sm text-[#1d1d1f] flex items-start gap-2.5">
                    <span className="w-1.5 h-1.5 bg-emerald-600 rounded-full mt-2 shrink-0" />{f}
                  </li>
                ))}
              </ul>
              <p className="text-sm text-[#6e6e73] mb-5"><span className="font-medium text-[#1d1d1f]">How it works:</span> {feature.details.process}</p>
              <div className="flex flex-col sm:flex-row gap-3">
                {actionBtn(ctx.seeker.primary, true)}
                {ctx.seeker.secondary && actionBtn(ctx.seeker.secondary, false)}
              </div>
              <p className="text-xs text-[#86868b] mt-3">No account needed to ask. We call you back.</p>
            </div>
          ) : (
            <div>
              <h4 className="text-lg font-bold text-[#1d1d1f] mb-1">{ctx.provider.headline}</h4>
              <p className="text-[#6e6e73] text-sm leading-relaxed my-3 max-w-xl">{ctx.provider.text}</p>
              {ctx.provider.role && (
                <ol className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">
                  {['Create your account', `Pick "${ROLE_LABEL[ctx.provider.role]}" (already chosen for you)`, 'Set up your profile and start'].map((step, i) => (
                    <li key={step} className="rounded-xl bg-[#f5f5f7] p-3 text-sm text-[#1d1d1f]">
                      <span className="block text-xs font-semibold text-emerald-700 mb-0.5">Step {i + 1}</span>{step}
                    </li>
                  ))}
                </ol>
              )}
              <div className="flex flex-col sm:flex-row gap-3">
                {ctx.provider.role ? (
                  <button type="button" onClick={join} className="flex-1 inline-flex items-center justify-center gap-1.5 px-6 py-3 rounded-full font-medium text-white bg-emerald-600 hover:bg-emerald-700 transition-colors text-sm">
                    {ctx.provider.joinLabel} <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button type="button" data-enquire={ctx.provider.enquire} className="flex-1 px-6 py-3 rounded-full font-medium text-white bg-emerald-600 hover:bg-emerald-700 transition-colors text-sm">
                    {ctx.provider.joinLabel}
                  </button>
                )}
                {ctx.provider.role && user && (
                  <button type="button" onClick={() => { onClose(); router.push(ROLE_DASHBOARD[ctx.provider.role!]); }} className="flex-1 px-6 py-3 rounded-full font-medium text-[#1d1d1f] border border-black/10 hover:bg-black/5 transition-colors text-sm">
                    Open my dashboard
                  </button>
                )}
              </div>
              <p className="text-xs text-[#86868b] mt-3">{ctx.provider.role ? 'Free to join. We review profiles before listing them publicly.' : 'No commitment.'}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
