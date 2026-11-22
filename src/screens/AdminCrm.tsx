'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useStackApp, useUser } from '@hexclave/next';
import { ArrowLeft, Search, ExternalLink, ShieldCheck, Phone, MapPin, Star, Check } from 'lucide-react';
import StandardNavbar from '../components/StandardNavbar';
import { SERVICE_CITIES } from '../../lib/service-options';

type Company = {
  id: number;
  name: string;
  persona: string;
  section: string;
  categories: string | null;
  city: string | null;
  state: string | null;
  address: string | null;
  phone: string | null;
  website: string | null;
  maps_url: string | null;
  rating: string | null;
  review_count: number | null;
  source: string;
  source_ref: string | null;
  grade: string | null;
  stage: string;
  listed: boolean;
  listed_cities: string[];
  notes: string | null;
};

type Facets = {
  sections: { section: string; n: number }[];
  sources: { source: string; n: number }[];
  personas: { persona: string; n: number }[];
  cities: { city: string; n: number }[];
};

const SOURCE_LABEL: Record<string, string> = {
  laya_dataset: 'Laya dataset',
  google_maps: 'Google Maps',
  web_research: 'Web research',
};
const SOURCE_STYLE: Record<string, string> = {
  laya_dataset: 'bg-blue-50 text-blue-700',
  google_maps: 'bg-emerald-50 text-emerald-700',
  web_research: 'bg-amber-50 text-amber-700',
};
const PERSONA_LABEL: Record<string, string> = {
  supplier: 'Suppliers',
  architect: 'Architects',
  contractor: 'Contractors',
  maintenance: 'Maintenance',
  labour: 'Labour',
};
const STAGE_LABEL: Record<string, string> = {
  UNGRADED: 'Ungraded',
  CONTACTED: 'Contacted',
  VERIFIED: 'Verified',
  ONBOARDED: 'Onboarded',
};

const PAGE = 50;

export default function AdminCrm() {
  const router = useRouter();
  const app = useStackApp();
  const user = useUser({ or: 'return-null' });
  const [authorized, setAuthorized] = useState<boolean | null>(null);
  const [companies, setCompanies] = useState<Company[] | null>(null);
  const [total, setTotal] = useState(0);
  const [facets, setFacets] = useState<Facets | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);

  const [search, setSearch] = useState('');
  const [q, setQ] = useState('');
  const [section, setSection] = useState('');
  const [city, setCity] = useState('');
  const [source, setSource] = useState('');
  const [persona, setPersona] = useState('');
  const [listedOnly, setListedOnly] = useState(false);

  const [editing, setEditing] = useState<number | null>(null);
  const [draftCities, setDraftCities] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const reqId = useRef(0);

  useEffect(() => {
    if (user === null) router.replace('/login');
  }, [user, router]);

  // Debounce the search box.
  useEffect(() => {
    const t = setTimeout(() => setQ(search.trim()), 300);
    return () => clearTimeout(t);
  }, [search]);

  const buildParams = useCallback(
    (offset: number) => {
      const p = new URLSearchParams({ limit: String(PAGE), offset: String(offset) });
      if (q) p.set('q', q);
      if (section) p.set('section', section);
      if (city) p.set('city', city);
      if (source) p.set('source', source);
      if (persona) p.set('persona', persona);
      if (listedOnly) p.set('listed', 'true');
      return p;
    },
    [q, section, city, source, persona, listedOnly]
  );

  useEffect(() => {
    if (!user) return;
    const id = ++reqId.current;
    const load = async () => {
      try {
        const authHeaders = await app.getAuthHeaders();
        const res = await fetch(`/api/admin/crm/companies?${buildParams(0)}`, { headers: authHeaders });
        if (res.status === 403) {
          if (id === reqId.current) setAuthorized(false);
          return;
        }
        if (!res.ok) {
          const data = await res.json().catch(() => null);
          throw new Error(data?.error || 'Failed to load');
        }
        const data = await res.json();
        if (id !== reqId.current) return;
        setCompanies(data.companies);
        setTotal(data.total);
        setFacets(data.facets);
        setError(null);
        setAuthorized(true);
      } catch (e) {
        if (id !== reqId.current) return;
        setError(e instanceof Error ? e.message : 'Could not load CRM data.');
        setAuthorized(true);
      }
    };
    void load();
  }, [user?.id, app, buildParams]);

  const loadMore = async () => {
    if (!companies) return;
    setLoadingMore(true);
    try {
      const authHeaders = await app.getAuthHeaders();
      const res = await fetch(`/api/admin/crm/companies?${buildParams(companies.length)}`, { headers: authHeaders });
      if (!res.ok) throw new Error('Failed to load more');
      const data = await res.json();
      setCompanies((prev) => [...(prev ?? []), ...data.companies]);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load more.');
    } finally {
      setLoadingMore(false);
    }
  };

  const patch = async (id: number, body: Record<string, unknown>) => {
    const authHeaders = await app.getAuthHeaders();
    const res = await fetch('/api/admin/crm/companies', {
      method: 'PATCH',
      headers: { ...authHeaders, 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, ...body }),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) throw new Error(data?.error || 'Could not save');
    setCompanies((prev) => prev?.map((c) => (c.id === id ? { ...c, ...data.company } : c)) ?? null);
  };

  const openEditor = (c: Company) => {
    setEditing(c.id);
    setDraftCities(c.listed_cities.length ? c.listed_cities : c.city && (SERVICE_CITIES as readonly string[]).includes(c.city) ? [c.city] : []);
  };

  const saveListing = async (c: Company) => {
    setSaving(true);
    try {
      await patch(c.id, { listed: true, listed_cities: draftCities });
      setEditing(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save');
    } finally {
      setSaving(false);
    }
  };

  const unlist = async (c: Company) => {
    try {
      await patch(c.id, { listed: false });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save');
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

  const chip = (active: boolean) =>
    `px-3.5 py-1.5 rounded-full text-sm font-medium transition-colors whitespace-nowrap ${
      active ? 'bg-[#1d1d1f] text-white' : 'bg-white border border-black/10 text-[#1d1d1f] hover:bg-black/5'
    }`;
  const sectionTotal = facets?.sections.reduce((s, x) => s + x.n, 0) ?? 0;
  const listedCount = companies?.filter((c) => c.listed).length ?? 0;

  return (
    <div className="min-h-screen bg-[#f5f5f7]">
      <StandardNavbar />
      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-32 pb-16">
        <Link href="/admin" className="inline-flex items-center gap-2 text-sm text-[#6e6e73] hover:text-[#1d1d1f] transition-colors mb-6">
          <ArrowLeft className="w-4 h-4" />
          Back to Admin
        </Link>

        <h1 className="text-3xl font-bold text-[#1d1d1f] mb-2">Supplier &amp; Provider CRM</h1>
        <p className="text-[#6e6e73] mb-1">
          Admin only. Nothing here is public until you list a company in the cities you've agreed with them.
        </p>
        <p className="text-sm text-[#86868b] mb-6">
          {facets?.sources.map((s) => `${s.n.toLocaleString()} ${SOURCE_LABEL[s.source] ?? s.source}`).join(' · ')}
        </p>

        {/* Source + persona */}
        <div className="flex flex-wrap gap-2 mb-3">
          <button onClick={() => setSource('')} className={chip(source === '')}>All sources</button>
          {facets?.sources.map((s) => (
            <button key={s.source} onClick={() => setSource(source === s.source ? '' : s.source)} className={chip(source === s.source)}>
              {SOURCE_LABEL[s.source] ?? s.source} <span className="opacity-60">{s.n.toLocaleString()}</span>
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2 mb-4">
          <button onClick={() => setPersona('')} className={chip(persona === '')}>All types</button>
          {facets?.personas.map((p) => (
            <button key={p.persona} onClick={() => setPersona(persona === p.persona ? '' : p.persona)} className={chip(persona === p.persona)}>
              {PERSONA_LABEL[p.persona] ?? p.persona} <span className="opacity-60">{p.n.toLocaleString()}</span>
            </button>
          ))}
        </div>

        {/* Search, city, listed */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1 min-w-0">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#86868b] w-4 h-4" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name or category..."
              className="w-full pl-10 pr-3 py-2.5 bg-white border border-black/10 rounded-xl text-sm text-[#1d1d1f] focus:outline-none focus:ring-2 focus:ring-emerald-600/30"
            />
          </div>
          <select
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="bg-white border border-black/10 rounded-xl px-3 py-2.5 text-sm text-[#1d1d1f] focus:outline-none focus:ring-2 focus:ring-emerald-600/30"
          >
            <option value="">All cities</option>
            {facets?.cities.map((c) => (
              <option key={c.city} value={c.city}>{c.city} ({c.n})</option>
            ))}
          </select>
          <label className="inline-flex items-center gap-2 text-sm text-[#1d1d1f] px-1">
            <input type="checkbox" checked={listedOnly} onChange={(e) => setListedOnly(e.target.checked)} className="accent-emerald-600" />
            Listed only
          </label>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-100 text-red-700 text-sm rounded-2xl p-4 mb-6">{error}</div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-6">
          {/* Sections */}
          <aside className="min-w-0">
            <select
              value={section}
              onChange={(e) => setSection(e.target.value)}
              className="lg:hidden w-full bg-white border border-black/10 rounded-xl px-3 py-2.5 text-sm text-[#1d1d1f] mb-2"
            >
              <option value="">All sections ({sectionTotal.toLocaleString()})</option>
              {facets?.sections.map((s) => (
                <option key={s.section} value={s.section}>{s.section} ({s.n.toLocaleString()})</option>
              ))}
            </select>
            <div className="hidden lg:block bg-white rounded-2xl border border-black/5 p-2 sticky top-28">
              <p className="text-xs font-semibold text-[#86868b] uppercase tracking-wide px-3 pt-2 pb-1">Sections</p>
              {[{ section: '', n: sectionTotal }, ...(facets?.sections ?? [])].map((s) => (
                <button
                  key={s.section || 'all'}
                  onClick={() => setSection(s.section)}
                  className={`w-full flex items-center justify-between gap-2 text-left px-3 py-2 rounded-xl text-sm transition-colors ${
                    section === s.section ? 'bg-[#1d1d1f] text-white' : 'text-[#1d1d1f] hover:bg-black/5'
                  }`}
                >
                  <span className="truncate">{s.section || 'All sections'}</span>
                  <span className={section === s.section ? 'text-white/70' : 'text-[#86868b]'}>{s.n.toLocaleString()}</span>
                </button>
              ))}
            </div>
          </aside>

          {/* List */}
          <section className="min-w-0">
            <p className="text-sm text-[#86868b] mb-3">
              {companies === null ? 'Loading...' : `${total.toLocaleString()} companies${section ? ` in ${section}` : ''}`}
              {listedCount > 0 && ` · ${listedCount} listed on this page`}
            </p>

            {companies && companies.length === 0 && (
              <div className="text-center py-16 bg-white rounded-2xl border border-black/5">
                <p className="text-[#86868b]">No companies match these filters.</p>
              </div>
            )}

            {companies && companies.length > 0 && (
              <div className="bg-white rounded-2xl border border-black/5 overflow-hidden">
                {companies.map((c) => (
                  <div key={c.id} className="p-4 sm:p-5 border-b border-black/5 last:border-b-0">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <h4 className="font-semibold text-[#1d1d1f] break-words">{c.name}</h4>
                          <span className={`text-xs font-medium px-2 py-0.5 rounded-full shrink-0 ${SOURCE_STYLE[c.source] ?? 'bg-black/5 text-[#6e6e73]'}`}>
                            {SOURCE_LABEL[c.source] ?? c.source}
                          </span>
                          <span className="text-xs font-medium px-2 py-0.5 rounded-full shrink-0 bg-black/5 text-[#6e6e73]">
                            {PERSONA_LABEL[c.persona]?.replace(/s$/, '') ?? c.persona}
                          </span>
                          {c.grade && (
                            <span className="text-xs font-medium px-2 py-0.5 rounded-full shrink-0 bg-black/5 text-[#6e6e73]">Grade {c.grade}</span>
                          )}
                          {c.stage !== 'UNGRADED' && (
                            <span className="text-xs font-medium px-2 py-0.5 rounded-full shrink-0 bg-black/5 text-[#6e6e73]">
                              {STAGE_LABEL[c.stage] ?? c.stage}
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-[#6e6e73] break-words">
                          {[c.categories, c.city, c.state].filter(Boolean).join(' · ')}
                        </p>
                        <div className="flex items-center gap-x-4 gap-y-1 flex-wrap mt-1.5 text-xs text-[#6e6e73]">
                          {c.rating && (
                            <span className="inline-flex items-center gap-1">
                              <Star className="w-3 h-3 fill-amber-400 text-amber-400" /> {c.rating}
                              {c.review_count != null && <span className="text-[#86868b]">({c.review_count})</span>}
                            </span>
                          )}
                          {c.phone && (
                            <a href={`tel:${c.phone.replace(/\s/g, '')}`} className="inline-flex items-center gap-1 hover:text-emerald-700">
                              <Phone className="w-3 h-3" /> {c.phone}
                            </a>
                          )}
                          {c.website && (
                            <a
                              href={/^https?:/.test(c.website) ? c.website : `https://${c.website}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-emerald-700 hover:underline"
                            >
                              Website <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                          {c.maps_url && (
                            <a href={c.maps_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-emerald-700 hover:underline">
                              <MapPin className="w-3 h-3" /> Maps
                            </a>
                          )}
                        </div>
                        {c.listed && c.listed_cities.length > 0 && (
                          <p className="text-xs text-emerald-700 mt-1.5">Listed in {c.listed_cities.join(', ')}</p>
                        )}
                      </div>
                      <div className="shrink-0">
                        {c.listed ? (
                          <div className="flex flex-col items-end gap-1">
                            <button onClick={() => openEditor(c)} className="text-xs font-medium text-[#1d1d1f] hover:underline">Edit cities</button>
                            <button onClick={() => unlist(c)} className="text-xs font-medium text-red-600 hover:underline">Unlist</button>
                          </div>
                        ) : (
                          <button
                            onClick={() => openEditor(c)}
                            className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-[#f5f5f7] text-[#1d1d1f] hover:bg-black/10 transition-colors"
                          >
                            List…
                          </button>
                        )}
                      </div>
                    </div>

                    {editing === c.id && (
                      <div className="mt-3 rounded-xl bg-[#f5f5f7] p-3">
                        <p className="text-xs text-[#6e6e73] mb-2">Choose the cities this company may be listed in:</p>
                        <div className="flex flex-wrap gap-1.5 mb-3">
                          {SERVICE_CITIES.map((sc) => {
                            const on = draftCities.includes(sc);
                            return (
                              <button
                                key={sc}
                                onClick={() => setDraftCities((prev) => (on ? prev.filter((x) => x !== sc) : [...prev, sc]))}
                                className={`px-2.5 py-1 rounded-full text-xs font-medium transition-colors inline-flex items-center gap-1 ${
                                  on ? 'bg-emerald-600 text-white' : 'bg-white border border-black/10 text-[#1d1d1f] hover:bg-black/5'
                                }`}
                              >
                                {on && <Check className="w-3 h-3" />}
                                {sc}
                              </button>
                            );
                          })}
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => saveListing(c)}
                            disabled={saving || draftCities.length === 0}
                            className="px-4 py-1.5 rounded-full text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50 transition-colors"
                          >
                            {saving ? 'Saving...' : 'Save listing'}
                          </button>
                          <button onClick={() => setEditing(null)} className="px-4 py-1.5 rounded-full text-xs font-medium text-[#6e6e73] hover:bg-black/5">
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {companies && companies.length < total && (
              <div className="text-center mt-6">
                <button
                  onClick={loadMore}
                  disabled={loadingMore}
                  className="px-6 py-2.5 rounded-full text-sm font-medium bg-white border border-black/10 text-[#1d1d1f] hover:bg-black/5 disabled:opacity-50 transition-colors"
                >
                  {loadingMore ? 'Loading...' : `Load more (${(total - companies.length).toLocaleString()} left)`}
                </button>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
