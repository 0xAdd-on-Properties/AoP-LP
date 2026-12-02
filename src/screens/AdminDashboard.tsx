'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useStackApp, useUser } from '@hexclave/next';
import { Check, Trash2, Plus, ShieldCheck, ExternalLink, Database } from 'lucide-react';
import StandardNavbar from '../components/StandardNavbar';
import { PERSONAS, getViewAs, setViewAs, subscribeViewAs } from '../../lib/view-as';

type PendingListing = {
  id: number;
  title: string;
  city: string;
  locality: string | null;
  price: string | number;
  listing_type: string;
  property_type: string;
  submitted_by: string;
  owner_contact_name: string | null;
  owner_contact_phone: string | null;
  created_at: string;
};

type PersonaStat = {
  id: string;
  label: string;
  mapped: number;
  verified: number;
  onboarded: number;
  in_connect: number;
};

type Stats = {
  personas: PersonaStat[];
  crm: { total: number; listed: number; bySource: { source: string; n: number }[] };
  totalUsers: number;
  usersByRole: { role: string; count: number }[];
  propertiesCount: number;
  projectsCount: number;
  skusCount: number;
  ordersByStatus: { status: string; count: number }[];
  quotationRequestsByStatus: { status: string; count: number }[];
  suppliersByScope: { scope: string; count: number; verified_count: number }[];
  recentLeads: {
    id: number;
    lead_type: string;
    name: string;
    email: string | null;
    phone: string | null;
    city: string | null;
    message: string | null;
    status?: string;
    created_at: string;
  }[];
};

const CRM_SOURCE_LABEL: Record<string, string> = {
  laya_dataset: 'Laya dataset',
  google_maps: 'Google Maps',
  web_research: 'Web research',
};

const LEAD_LABEL: Record<string, string> = {
  trade_enquiry: 'Trade enquiry',
  architect_inquiry: 'Architect',
  mortgage_inquiry: 'Mortgage',
  ecozone_inquiry: 'Ecozone',
  property_enquiry: 'Property enquiry',
  provider_enquiry: 'Provider enquiry',
  general_enquiry: 'Enquiry',
  newsletter: 'Newsletter',
};

type Supplier = {
  id: number;
  name: string;
  category: string;
  scope: 'vizag' | 'andhra' | 'india' | 'world';
  city: string | null;
  state: string | null;
  country: string;
  description: string | null;
  website: string | null;
  founded_year: number | null;
  verified: boolean;
};

const SCOPE_LABEL: Record<Supplier['scope'], string> = {
  vizag: 'Visakhapatnam',
  andhra: 'Andhra Pradesh',
  india: 'India-wide',
  world: 'Worldwide',
};

const SCOPES: Supplier['scope'][] = ['vizag', 'andhra', 'india', 'world'];

export default function AdminDashboard() {
  const router = useRouter();
  const app = useStackApp();
  const user = useUser({ or: 'return-null' });
  const [viewAs, setViewAsState] = useState<string | null>(null);

  useEffect(() => {
    const sync = () => setViewAsState(getViewAs());
    sync();
    return subscribeViewAs(sync);
  }, []);
  const [authorized, setAuthorized] = useState<boolean | null>(null);
  const [stats, setStats] = useState<Stats | null>(null);
  const [pending, setPending] = useState<PendingListing[] | null>(null);
  const [reviewing, setReviewing] = useState<number | null>(null);
  const [suppliers, setSuppliers] = useState<Supplier[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeScope, setActiveScope] = useState<Supplier['scope']>('vizag');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newSupplier, setNewSupplier] = useState({
    name: '', category: '', city: '', state: '', country: 'India', description: '', website: '', founded_year: '',
  });

  useEffect(() => {
    if (user === null) router.replace('/login');
  }, [user, router]);

  useEffect(() => {
    const load = async () => {
      if (!user) return;
      try {
        const authHeaders = await app.getAuthHeaders();
        const [statsRes, suppliersRes] = await Promise.all([
          fetch('/api/admin/stats', { headers: authHeaders }),
          fetch('/api/admin/suppliers', { headers: authHeaders }),
        ]);
        if (statsRes.status === 403 || suppliersRes.status === 403) {
          setAuthorized(false);
          return;
        }
        if (!statsRes.ok || !suppliersRes.ok) throw new Error('Failed to load');
        setStats(await statsRes.json());
        const data = await suppliersRes.json();
        setSuppliers(data.suppliers);
        setAuthorized(true);
      } catch {
        setError('Could not load admin data.');
      }
    };
    void load();
  }, [user?.id, app]);

  // Listings from owners and agents wait here until an admin approves them.
  useEffect(() => {
    if (!authorized) return;
    (async () => {
      try {
        const authHeaders = await app.getAuthHeaders();
        const res = await fetch('/api/properties?pending=true', { headers: authHeaders });
        if (res.ok) setPending((await res.json()).properties);
      } catch {
        setPending([]);
      }
    })();
  }, [authorized, app]);

  const setLeadStatus = async (id: number, status: string) => {
    const authHeaders = await app.getAuthHeaders();
    const res = await fetch('/api/leads', {
      method: 'PATCH',
      headers: { ...authHeaders, 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      setStats((prev) => (prev ? { ...prev, recentLeads: prev.recentLeads.map((l) => (l.id === id ? { ...l, status } : l)) } : prev));
    }
  };

  const reviewListing = async (id: number, status: 'active' | 'inactive') => {
    setReviewing(id);
    try {
      const authHeaders = await app.getAuthHeaders();
      const res = await fetch(`/api/properties/${id}`, {
        method: 'PATCH',
        headers: { ...authHeaders, 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error('failed');
      setPending((prev) => prev?.filter((p) => p.id !== id) ?? null);
    } catch {
      setError('Could not update that listing.');
    } finally {
      setReviewing(null);
    }
  };

  const toggleVerified = async (id: number, verified: boolean) => {
    const authHeaders = await app.getAuthHeaders();
    const res = await fetch(`/api/admin/suppliers/${id}`, {
      method: 'PATCH',
      headers: { ...authHeaders, 'Content-Type': 'application/json' },
      body: JSON.stringify({ verified: !verified }),
    });
    if (res.ok) {
      setSuppliers((prev) => prev?.map((s) => (s.id === id ? { ...s, verified: !verified } : s)) ?? null);
    }
  };

  const deleteSupplier = async (id: number) => {
    if (!confirm('Remove this supplier from the directory?')) return;
    const authHeaders = await app.getAuthHeaders();
    const res = await fetch(`/api/admin/suppliers/${id}`, { method: 'DELETE', headers: authHeaders });
    if (res.ok) setSuppliers((prev) => prev?.filter((s) => s.id !== id) ?? null);
  };

  const addSupplier = async (e: React.FormEvent) => {
    e.preventDefault();
    const authHeaders = await app.getAuthHeaders();
    const res = await fetch('/api/admin/suppliers', {
      method: 'POST',
      headers: { ...authHeaders, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...newSupplier,
        scope: activeScope,
        founded_year: newSupplier.founded_year ? Number(newSupplier.founded_year) : null,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setSuppliers((prev) => (prev ? [...prev, data.supplier] : [data.supplier]));
      setNewSupplier({ name: '', category: '', city: '', state: '', country: 'India', description: '', website: '', founded_year: '' });
      setShowAddForm(false);
    }
  };

  if (!user || authorized === null) return null;

  if (authorized === false) {
    return (
      <div className="min-h-screen bg-[#f5f5f7]">
        <StandardNavbar />
        <main className="max-w-2xl mx-auto px-4 sm:px-6 pt-32 pb-16 text-center">
          <ShieldCheck className="w-8 h-8 text-[#86868b] mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-[#1d1d1f] mb-2">Admin access required</h1>
          <p className="text-[#6e6e73]">This account doesn't have admin access on AddonProp.</p>
        </main>
      </div>
    );
  }

  const inputClass = 'w-full bg-white border border-black/10 rounded-xl px-3 py-2 text-sm text-[#1d1d1f] focus:outline-none focus:ring-2 focus:ring-emerald-600/30';
  const scopedSuppliers = suppliers?.filter((s) => s.scope === activeScope) ?? [];

  return (
    <div className="min-h-screen bg-[#f5f5f7]">
      <StandardNavbar />
      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-32 pb-16">
        <div className="flex items-start justify-between gap-4 flex-wrap mb-2">
          <h1 className="text-3xl font-bold text-[#1d1d1f]">Admin</h1>
          <Link
            href="/admin/crm"
            className="inline-flex items-center gap-2 bg-[#1d1d1f] hover:bg-black text-white px-4 py-2 rounded-full text-sm font-medium transition-colors"
          >
            <Database className="w-3.5 h-3.5" />
            Supplier CRM
          </Link>
        </div>
        <p className="text-[#6e6e73] mb-10">Platform overview, supplier directory review, and persona test links.</p>

        {error && <p className="text-red-600 mb-6">{error}</p>}

        {/* Stats */}
        {stats && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-black/5 rounded-2xl overflow-hidden border border-black/5 mb-10">
            <div className="bg-white p-5 min-w-0">
              <p className="text-2xl font-bold text-[#1d1d1f]">{stats.totalUsers}</p>
              <p className="text-xs text-[#86868b]">Users</p>
            </div>
            <div className="bg-white p-5 min-w-0">
              <p className="text-2xl font-bold text-[#1d1d1f]">{stats.propertiesCount}</p>
              <p className="text-xs text-[#86868b]">Properties</p>
            </div>
            <div className="bg-white p-5 min-w-0">
              <p className="text-2xl font-bold text-[#1d1d1f]">{stats.projectsCount}</p>
              <p className="text-xs text-[#86868b]">Builder Projects</p>
            </div>
            <div className="bg-white p-5 min-w-0">
              <p className="text-2xl font-bold text-[#1d1d1f]">{stats.skusCount}</p>
              <p className="text-xs text-[#86868b]">Material SKUs</p>
            </div>
          </div>
        )}

        {stats && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-10">
            <div className="bg-white rounded-2xl border border-black/5 p-5 min-w-0">
              <h3 className="text-sm font-semibold text-[#1d1d1f] mb-3">Users by role</h3>
              <div className="space-y-1.5">
                {stats.usersByRole.map((r) => (
                  <div key={r.role} className="flex items-center justify-between text-sm">
                    <span className="text-[#6e6e73] capitalize truncate">{r.role.replace(/_/g, ' ')}</span>
                    <span className="text-[#1d1d1f] font-medium shrink-0">{r.count}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-white rounded-2xl border border-black/5 p-5 min-w-0">
              <h3 className="text-sm font-semibold text-[#1d1d1f] mb-3">Orders by status</h3>
              <div className="space-y-1.5">
                {stats.ordersByStatus.length === 0 && <p className="text-sm text-[#86868b]">No orders yet.</p>}
                {stats.ordersByStatus.map((o) => (
                  <div key={o.status} className="flex items-center justify-between text-sm">
                    <span className="text-[#6e6e73] capitalize truncate">{o.status}</span>
                    <span className="text-[#1d1d1f] font-medium shrink-0">{o.count}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-white rounded-2xl border border-black/5 p-5 min-w-0">
              <h3 className="text-sm font-semibold text-[#1d1d1f] mb-3">Quote requests by status</h3>
              <div className="space-y-1.5">
                {stats.quotationRequestsByStatus.length === 0 && <p className="text-sm text-[#86868b]">None yet.</p>}
                {stats.quotationRequestsByStatus.map((q) => (
                  <div key={q.status} className="flex items-center justify-between text-sm">
                    <span className="text-[#6e6e73] capitalize truncate">{q.status}</span>
                    <span className="text-[#1d1d1f] font-medium shrink-0">{q.count}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Listings awaiting approval */}
        <div className="mb-10">
          <h2 className="text-xl font-bold text-[#1d1d1f] mb-1">Listings awaiting approval</h2>
          <p className="text-sm text-[#6e6e73] mb-4">Properties submitted by owners and agents. Nothing is public until you approve it.</p>
          {pending === null && <p className="text-[#86868b] text-sm">Loading...</p>}
          {pending && pending.length === 0 && (
            <p className="bg-white rounded-2xl border border-black/5 p-5 text-sm text-[#86868b]">Nothing waiting. New submissions will show up here.</p>
          )}
          {pending && pending.length > 0 && (
            <div className="bg-white rounded-2xl border border-black/5 overflow-hidden">
              {pending.map((p) => (
                <div key={p.id} className="flex items-start justify-between gap-4 p-4 sm:p-5 border-b border-black/5 last:border-b-0">
                  <div className="min-w-0">
                    <h4 className="font-semibold text-[#1d1d1f] break-words">{p.title}</h4>
                    <p className="text-sm text-[#6e6e73]">
                      {[p.locality, p.city].filter(Boolean).join(', ')} · {p.property_type.replace('_', ' ')} · for {p.listing_type === 'buy' ? 'sale' : 'rent'} · ₹{Number(p.price).toLocaleString('en-IN')}
                    </p>
                    <p className="text-xs text-[#86868b] mt-1">
                      Submitted by {p.submitted_by}
                      {p.owner_contact_name && ` · owner ${p.owner_contact_name}${p.owner_contact_phone ? ' ' + p.owner_contact_phone : ''}`}
                    </p>
                    <Link href={`/dashboard/properties/${p.id}/edit`} className="inline-block text-xs font-medium text-emerald-700 hover:underline mt-1">
                      Review and edit
                    </Link>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <button
                      onClick={() => reviewListing(p.id, 'active')}
                      disabled={reviewing === p.id}
                      className="px-4 py-1.5 rounded-full text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50 transition-colors"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => reviewListing(p.id, 'inactive')}
                      disabled={reviewing === p.id}
                      className="px-4 py-1.5 rounded-full text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-50 transition-colors"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent leads */}
        {stats && (
          <div className="mb-10">
            <h2 className="text-xl font-bold text-[#1d1d1f] mb-4">Recent leads</h2>
            <div className="bg-white rounded-2xl border border-black/5 overflow-hidden">
              {stats.recentLeads.length === 0 && (
                <p className="text-[#86868b] text-sm p-6">No enquiries yet. They'll show up here as people use the forms.</p>
              )}
              {stats.recentLeads.map((l) => (
                <div key={l.id} className="p-4 sm:p-5 border-b border-black/5 last:border-b-0">
                  <div className="flex items-center gap-2 flex-wrap mb-0.5">
                    <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                      {LEAD_LABEL[l.lead_type] ?? l.lead_type}
                    </span>
                    <h4 className="font-semibold text-[#1d1d1f]">{l.name}</h4>
                    <span className="text-xs text-[#86868b]">{new Date(l.created_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</span>
                  </div>
                  <p className="text-sm text-[#6e6e73]">
                    {[l.city, l.phone, l.email].filter(Boolean).join(' · ') || 'No contact details'}
                  </p>
                  {l.message && <p className="text-sm text-[#86868b] mt-1">{l.message}</p>}
                  <div className="flex items-center gap-3 mt-2">
                    {l.phone && (
                      <a href={`tel:${l.phone.replace(/s/g, '')}`} className="text-xs font-medium text-emerald-700 hover:underline">Call</a>
                    )}
                    <select
                      value={l.status ?? 'new'}
                      onChange={(e) => setLeadStatus(l.id, e.target.value)}
                      className={`rounded-full px-3 py-1 text-xs font-medium border-0 focus:outline-none focus:ring-2 focus:ring-emerald-600/30 ${
                        (l.status ?? 'new') === 'new' ? 'bg-amber-50 text-amber-700' : (l.status === 'converted' ? 'bg-emerald-50 text-emerald-700' : 'bg-black/5 text-[#6e6e73]')
                      }`}
                    >
                      <option value="new">New</option>
                      <option value="contacted">Contacted</option>
                      <option value="converted">Converted</option>
                      <option value="closed">Closed</option>
                    </select>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CRM overview */}
        <div className="bg-white rounded-2xl border border-black/5 p-5 sm:p-6 mb-10">
          <div className="flex items-start justify-between gap-4 flex-wrap mb-4">
            <div>
              <h2 className="text-xl font-bold text-[#1d1d1f]">Supplier &amp; provider CRM</h2>
              <p className="text-sm text-[#6e6e73] mt-1">
                Every supplier, architect and contractor we've mapped, grouped into sections. Admin only; nothing is public until you list it.
              </p>
            </div>
            <Link
              href="/admin/crm"
              className="inline-flex items-center gap-2 bg-[#1d1d1f] hover:bg-black text-white px-5 py-2.5 rounded-full text-sm font-medium transition-colors"
            >
              <Database className="w-3.5 h-3.5" />
              Open the CRM
            </Link>
          </div>
          {stats ? (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-px bg-black/5 rounded-xl overflow-hidden border border-black/5">
              <div className="bg-white p-4">
                <p className="text-2xl font-bold text-[#1d1d1f]">{stats.crm.total.toLocaleString()}</p>
                <p className="text-xs text-[#86868b]">Companies</p>
              </div>
              {stats.crm.bySource.map((s) => (
                <div key={s.source} className="bg-white p-4 min-w-0">
                  <p className="text-2xl font-bold text-[#1d1d1f]">{s.n.toLocaleString()}</p>
                  <p className="text-xs text-[#86868b] truncate">{CRM_SOURCE_LABEL[s.source] ?? s.source}</p>
                </div>
              ))}
              <div className="bg-white p-4">
                <p className="text-2xl font-bold text-emerald-700">{stats.crm.listed}</p>
                <p className="text-xs text-[#86868b]">Listed publicly</p>
              </div>
            </div>
          ) : (
            <p className="text-[#86868b] text-sm">Loading...</p>
          )}
        </div>

        {/* Persona quick-links */}
        <div className="flex items-end justify-between gap-3 mb-1">
          <h2 className="text-xl font-bold text-[#1d1d1f]">View as a persona</h2>
          {viewAs && (
            <button onClick={() => setViewAs(null)} className="text-sm font-medium text-emerald-700 hover:text-emerald-800">
              Exit persona view
            </button>
          )}
        </div>
        <p className="text-sm text-[#6e6e73] mb-4">
          You keep full admin access in every persona, so you can list properties, post quotes, add SKUs and create projects from any of these.
          Mapped = prospects in our directory, onboarded = signed-up users in that role, in connect = onboarded users with real activity
          (SKUs, quotes, listings, requests or orders).
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {PERSONAS.map((p) => {
            const active = viewAs === p.id;
            const ps = stats?.personas?.find((x) => x.id === p.id);
            return (
              <div key={p.id} className={`bg-white rounded-2xl border px-4 py-4 min-w-0 ${active ? 'border-emerald-600' : 'border-black/5'}`}>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-sm font-semibold text-[#1d1d1f] truncate">{p.label}</span>
                  <button
                    onClick={() => { setViewAs(p.id); router.push(p.landing); }}
                    className={`shrink-0 px-3 py-1 rounded-full text-xs font-semibold transition-colors ${active ? 'bg-emerald-600 text-white' : 'bg-[#f5f5f7] text-[#1d1d1f] hover:bg-black/10'}`}
                  >
                    {active ? 'Viewing' : 'Switch'}
                  </button>
                </div>
                {ps && (
                  <>
                    <div className="grid grid-cols-3 gap-px bg-black/5 rounded-xl overflow-hidden border border-black/5 mb-2">
                      {[
                        { n: ps.mapped, l: 'Mapped' },
                        { n: ps.onboarded, l: 'Onboarded' },
                        { n: ps.in_connect, l: 'In connect' },
                      ].map((m) => (
                        <div key={m.l} className="bg-white py-2 text-center min-w-0">
                          <p className="text-lg font-bold text-[#1d1d1f] leading-none">{m.n}</p>
                          <p className="text-[10px] text-[#86868b] mt-1">{m.l}</p>
                        </div>
                      ))}
                    </div>
                    <p className="text-[11px] text-[#86868b] mb-2 break-words">
                      #{p.id} #mapped:{ps.mapped} #onboarded:{ps.onboarded} #connect:{ps.in_connect}
                    </p>
                  </>
                )}
                <div className="flex flex-wrap gap-x-3 gap-y-1">
                  {p.links.map((l) => (
                    <Link key={l.href + l.label} href={l.href} onClick={() => setViewAs(p.id)} className="text-xs text-[#6e6e73] hover:text-emerald-700">
                      {l.label}
                    </Link>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
