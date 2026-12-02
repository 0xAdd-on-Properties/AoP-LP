'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useStackApp, useUser } from '@hexclave/next';
import { Home, Building2, PencilRuler, Handshake, TrendingUp, ShoppingBag, ArrowRight } from 'lucide-react';
import StandardNavbar from '../components/StandardNavbar';
import Footer from '../components/Footer';

type Group = { key: string; label: string; onboarded: number; mapped: number | null; connected: number | null };

const META: Record<string, { icon: typeof Home; blurb: string; href: string; cta: string; adminHref?: string }> = {
  property_owners: { icon: Home, blurb: 'People listing their own homes, plots and rentals.', href: '/dashboard/properties', cta: 'Listings' },
  builders: { icon: Building2, blurb: 'Construction firms and developers building with us.', href: '/builders', cta: 'Builders page', adminHref: '/admin/crm?persona=contractor' },
  architects: { icon: PencilRuler, blurb: 'Architects and planners for design and approvals.', href: '/architects', cta: 'Architects page', adminHref: '/admin/crm?persona=architect' },
  agents: { icon: Handshake, blurb: 'Dealers and brokers listing on behalf of owners.', href: '/dashboard/properties', cta: 'Listings' },
  investors: { icon: TrendingUp, blurb: 'People tracking opportunities and returns.', href: '/buy', cta: 'Browse properties' },
  buyers: { icon: ShoppingBag, blurb: 'People looking to buy, rent or build.', href: '/buy', cta: 'Browse properties' },
};

const SETS: { title: string; keys: string[] }[] = [
  { title: 'Supply side', keys: ['property_owners', 'builders', 'architects'] },
  { title: 'Market side', keys: ['agents', 'investors', 'buyers'] },
];

export default function MyNetwork() {
  const router = useRouter();
  const app = useStackApp();
  const user = useUser({ or: 'return-null' });
  const [groups, setGroups] = useState<Group[] | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user === null) router.replace('/login');
  }, [user, router]);

  useEffect(() => {
    if (!user) return;
    (async () => {
      try {
        const authHeaders = await app.getAuthHeaders();
        const res = await fetch('/api/user/network', { headers: authHeaders });
        if (!res.ok) throw new Error('Failed to load');
        const data = await res.json();
        setGroups(data.network);
        setIsAdmin(!!data.is_admin);
      } catch {
        setError('Could not load your network.');
      }
    })();
  }, [user?.id, app]);

  if (!user) return null;

  return (
    <div className="min-h-screen bg-[#f5f5f7]">
      <StandardNavbar />
      <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-28 sm:pt-32 pb-16">
        <p className="text-sm font-medium text-emerald-600 mb-3">Community</p>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#1d1d1f] mb-3 tracking-tight">My AoP Network</h1>
        <p className="text-lg text-[#6e6e73] max-w-2xl mb-10">
          Everyone building, selling and buying on AddonProp, at a glance.
          {isAdmin && ' As an admin you also see how many we have mapped and how many are connected.'}
        </p>

        {error && <p className="text-red-600 mb-6">{error}</p>}
        {!groups && !error && <p className="text-[#86868b]">Loading...</p>}

        {groups &&
          SETS.map((set) => (
            <section key={set.title} className="mb-10">
              <h2 className="text-sm font-semibold text-[#86868b] uppercase tracking-wide mb-3">{set.title}</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {set.keys.map((key) => {
                  const g = groups.find((x) => x.key === key);
                  const m = META[key];
                  if (!g || !m) return null;
                  const Icon = m.icon;
                  return (
                    <div key={key} id={key} className="bg-white rounded-2xl border border-black/5 p-5 scroll-mt-28 min-w-0">
                      <div className="w-9 h-9 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center mb-3">
                        <Icon className="w-4 h-4" />
                      </div>
                      <p className="text-3xl font-bold text-[#1d1d1f] leading-none">{g.onboarded}</p>
                      <h3 className="font-semibold text-[#1d1d1f] mt-1">{g.label}</h3>
                      <p className="text-sm text-[#6e6e73] mt-1 mb-3">{m.blurb}</p>
                      {isAdmin && g.mapped !== null && (
                        <p className="text-xs text-[#6e6e73] mb-3">
                          <span className="font-semibold text-[#1d1d1f]">{g.mapped.toLocaleString()}</span> mapped ·{' '}
                          <span className="font-semibold text-[#1d1d1f]">{g.connected}</span> connected
                        </p>
                      )}
                      <div className="flex flex-col gap-1">
                        <Link href={m.href} className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-700 hover:text-emerald-800">
                          {m.cta} <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                        {isAdmin && m.adminHref && (
                          <Link href={m.adminHref} className="inline-flex items-center gap-1 text-xs font-medium text-[#6e6e73] hover:text-[#1d1d1f]">
                            Open in CRM <ArrowRight className="w-3 h-3" />
                          </Link>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
      </main>
      <Footer />
    </div>
  );
}
