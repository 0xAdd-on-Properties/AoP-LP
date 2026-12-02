'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useStackApp, useUser } from '@hexclave/next';
import { Plus, X, Rocket, Building2, User, ArrowLeft, Search, ExternalLink, ShieldCheck, Phone, MapPin, Star, Check, Bookmark, MessageSquare, Trash2 } from 'lucide-react';
import dynamic from 'next/dynamic';
import StandardNavbar from '../components/StandardNavbar';
import { cityCoords } from '../../lib/india-cities';

// Leaflet needs the browser, so the map is loaded client-side only.
const IndiaMap = dynamic(() => import('../components/IndiaMap'), {
  ssr: false,
  loading: () => <div className="w-full h-[460px] sm:h-[520px] rounded-2xl bg-[#eef1f4] animate-pulse" />,
});
import { SERVICE_CITIES, PROVIDER_TRADE_OPTIONS } from '../../lib/service-options';
import { ALL_SPECIALIZATIONS } from '../../lib/specializations';

type Company = {
  id: number;
  name: string;
  persona: string;
  entity_type?: string;
  country?: string;
  d2c?: boolean;
  relevance_score?: number | null;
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
  connect_status: string;
  status_updated_at: string | null;
  status_updated_by_name: string | null;
  last_contacted_at: string | null;
  bookmarked: boolean;
  comment_count: number;
  last_comment_at: string | null;
};

type Comment = {
  id: number;
  author_id: number | null;
  author_name: string;
  kind: 'note' | 'status';
  body: string;
  created_at: string;
};

type Facets = {
  sections: { section: string; n: number }[];
  sources: { source: string; n: number }[];
  personas: { persona: string; n: number }[];
  cities: { city: string; n: number }[];
  mapCities: { city: string; n: number }[];
  d2c?: number;
  abroad?: number;
};

const SOURCE_LABEL: Record<string, string> = {
  laya_dataset: 'Laya dataset',
  google_maps: 'Google Maps',
  web_research: 'Web research',
  capabilitynet: 'CapabilityNet',
  govt_registry: 'Govt registry',
};
const SOURCE_STYLE: Record<string, string> = {
  laya_dataset: 'bg-blue-50 text-blue-700',
  google_maps: 'bg-emerald-50 text-emerald-700',
  web_research: 'bg-amber-50 text-amber-700',
  capabilitynet: 'bg-violet-50 text-violet-700',
  govt_registry: 'bg-sky-50 text-sky-700',
};
const PERSONA_LABEL: Record<string, string> = {
  supplier: 'Suppliers',
  architect: 'Architects',
  contractor: 'Contractors',
  maintenance: 'Maintenance',
  labour: 'Labour',
  skilled_trade: 'Skilled trades',
  specialization: 'Specializations',
};
const ENTITY_LABEL: Record<string, string> = { company: 'Company', person: 'Person', startup: 'Startup' };
const STAGE_LABEL: Record<string, string> = {
  UNGRADED: 'Ungraded',
  CONTACTED: 'Contacted',
  VERIFIED: 'Verified',
  ONBOARDED: 'Onboarded',
};

const CONNECT_LABEL: Record<string, string> = {
  not_contacted: 'Not contacted',
  contacted: 'Contacted',
  in_talks: 'In talks',
  connected: 'Connected',
  not_interested: 'Not interested',
};
const CONNECT_STYLE: Record<string, string> = {
  not_contacted: 'bg-black/5 text-[#6e6e73]',
  contacted: 'bg-blue-50 text-blue-700',
  in_talks: 'bg-amber-50 text-amber-700',
  connected: 'bg-emerald-50 text-emerald-700',
  not_interested: 'bg-red-50 text-red-700',
};

const ago = (iso: string | null) => {
  if (!iso) return '';
  const s = Math.max(1, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (s < 3600) return Math.max(1, Math.floor(s / 60)) + 'm ago';
  if (s < 86400) return Math.floor(s / 3600) + 'h ago';
  if (s < 86400 * 30) return Math.floor(s / 86400) + 'd ago';
  return new Date(iso).toLocaleDateString();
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
  const [viewMode, setViewMode] = useState<'map' | 'list'>('map');
  const [statusFilter, setStatusFilter] = useState('');
  const [bookmarkedOnly, setBookmarkedOnly] = useState(false);
  const [d2cOnly, setD2cOnly] = useState(false);
  const [abroadOnly, setAbroadOnly] = useState(false);
  const [byFit, setByFit] = useState(false);
  const [meId, setMeId] = useState<number | null>(null);
  const [openThread, setOpenThread] = useState<number | null>(null);
  const [threads, setThreads] = useState<Record<number, Comment[]>>({});
  const [draft, setDraft] = useState('');
  const [posting, setPosting] = useState(false);

  const [editing, setEditing] = useState<number | null>(null);
  const [draftCities, setDraftCities] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const reqId = useRef(0);
  const [refreshKey, setRefreshKey] = useState(0);
  const [addOpen, setAddOpen] = useState(false);
  const [dialOpen, setDialOpen] = useState(false);
  const blankNew = { name: '', entity_type: 'company', country: 'India', d2c: false, persona: 'supplier', section: '', city: '', state: '', phone: '', website: '', address: '', categories: '', notes: '' };
  const [newCo, setNewCo] = useState(blankNew);
  const [adding, setAdding] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);

  const addCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdding(true);
    setAddError(null);
    try {
      const authHeaders = await app.getAuthHeaders();
      const res = await fetch('/api/admin/crm/companies', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders },
        body: JSON.stringify({ action: 'create', ...newCo }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error || 'Could not add the company');
      }
      setAddOpen(false);
      setNewCo(blankNew);
      setRefreshKey((k) => k + 1);
    } catch (err) {
      setAddError(err instanceof Error ? err.message : 'Could not add the company');
    } finally {
      setAdding(false);
    }
  };

  useEffect(() => {
    if (user === null) router.replace('/login');
  }, [user, router]);

  // Deep links such as /admin/crm?persona=architect (from My AoP Network).
  useEffect(() => {
    const p = new URLSearchParams(window.location.search).get('persona');
    if (p) setPersona(p);
  }, []);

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
      if (statusFilter) p.set('status', statusFilter);
      if (bookmarkedOnly) p.set('bookmarked', 'true');
      if (d2cOnly) p.set('d2c', 'true');
      if (abroadOnly) p.set('abroad', 'true');
      if (byFit) p.set('sort', 'relevance');
      return p;
    },
    [q, section, city, source, persona, listedOnly, statusFilter, bookmarkedOnly, d2cOnly, abroadOnly, byFit]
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
        setMeId(data.me_id ?? null);
        setError(null);
        setAuthorized(true);
      } catch (e) {
        if (id !== reqId.current) return;
        setError(e instanceof Error ? e.message : 'Could not load CRM data.');
        setAuthorized(true);
      }
    };
    void load();
  }, [user?.id, app, buildParams, refreshKey]);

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

  const toggleBookmark = async (c: Company) => {
    try {
      await patch(c.id, { bookmarked: !c.bookmarked });
      if (bookmarkedOnly && c.bookmarked) setCompanies((prev) => prev?.filter((x) => x.id !== c.id) ?? null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save');
    }
  };

  const changeStatus = async (c: Company, connect_status: string) => {
    try {
      await patch(c.id, { connect_status });
      if (openThread === c.id) await loadThread(c.id);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save');
    }
  };

  const loadThread = async (id: number) => {
    const authHeaders = await app.getAuthHeaders();
    const res = await fetch(`/api/admin/crm/companies?comments=${id}`, { headers: authHeaders });
    if (!res.ok) throw new Error('Could not load comments');
    const data = await res.json();
    setThreads((prev) => ({ ...prev, [id]: data.comments }));
  };

  const toggleThread = async (c: Company) => {
    if (openThread === c.id) { setOpenThread(null); return; }
    setOpenThread(c.id);
    setDraft('');
    try { await loadThread(c.id); } catch (e) { setError(e instanceof Error ? e.message : 'Could not load comments'); }
  };

  const addComment = async (c: Company) => {
    const text = draft.trim();
    if (!text) return;
    setPosting(true);
    try {
      const authHeaders = await app.getAuthHeaders();
      const res = await fetch('/api/admin/crm/companies', {
        method: 'POST',
        headers: { ...authHeaders, 'Content-Type': 'application/json' },
        body: JSON.stringify({ company_id: c.id, body: text }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.error || 'Could not post');
      setThreads((prev) => ({ ...prev, [c.id]: [...(prev[c.id] ?? []), data.comment] }));
      setCompanies((prev) => prev?.map((x) => (x.id === c.id ? { ...x, comment_count: x.comment_count + 1, last_comment_at: data.comment.created_at } : x)) ?? null);
      setDraft('');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not post');
    } finally {
      setPosting(false);
    }
  };

  const deleteComment = async (c: Company, commentId: number) => {
    try {
      const authHeaders = await app.getAuthHeaders();
      const res = await fetch(`/api/admin/crm/companies?comment=${commentId}`, { method: 'DELETE', headers: authHeaders });
      if (!res.ok) throw new Error((await res.json().catch(() => null))?.error || 'Could not delete');
      setThreads((prev) => ({ ...prev, [c.id]: (prev[c.id] ?? []).filter((x) => x.id !== commentId) }));
      setCompanies((prev) => prev?.map((x) => (x.id === c.id ? { ...x, comment_count: Math.max(0, x.comment_count - 1) } : x)) ?? null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not delete');
    }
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
  const mapRows = facets?.mapCities ?? [];
  const plotted = mapRows.filter((c) => cityCoords(c.city)).reduce((sum, c) => sum + c.n, 0);
  const plottedCities = mapRows.filter((c) => cityCoords(c.city)).length;
  const unplotted = mapRows.reduce((sum, c) => sum + c.n, 0) - plotted;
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

        <div className="flex items-start justify-between gap-4 flex-wrap mb-2">
          <h1 className="text-3xl font-bold text-[#1d1d1f]">Supplier &amp; Provider CRM</h1>
          <div className="inline-flex rounded-full bg-white border border-black/10 p-1">
            {(['map', 'list'] as const).map((m) => (
              <button
                key={m}
                onClick={() => { setViewMode(m); setCity(''); }}
                className={`px-4 py-1.5 rounded-full text-sm font-medium capitalize transition-colors ${
                  viewMode === m ? 'bg-[#1d1d1f] text-white' : 'text-[#1d1d1f] hover:bg-black/5'
                }`}
              >
                {m} view
              </button>
            ))}
          </div>
        </div>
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
          {[...(facets?.personas ?? []), ...['skilled_trade', 'specialization'].filter((k) => !facets?.personas.some((p) => p.persona === k)).map((k) => ({ persona: k, n: 0 }))].map((p) => (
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
            {city && !facets?.cities.some((c) => c.city.toLowerCase() === city.toLowerCase()) && (
              <option value={city}>{city}</option>
            )}
            {facets?.cities.map((c) => (
              <option key={c.city} value={c.city}>{c.city} ({c.n})</option>
            ))}
          </select>
          <label className="inline-flex items-center gap-2 text-sm text-[#1d1d1f] px-1">
            <input type="checkbox" checked={listedOnly} onChange={(e) => setListedOnly(e.target.checked)} className="accent-emerald-600" />
            Listed only
          </label>
          <label className="inline-flex items-center gap-2 text-sm text-[#1d1d1f] px-1">
            <input type="checkbox" checked={bookmarkedOnly} onChange={(e) => setBookmarkedOnly(e.target.checked)} className="accent-emerald-600" />
            My bookmarks
          </label>
          <label className="inline-flex items-center gap-2 text-sm text-[#1d1d1f] px-1">
            <input type="checkbox" checked={d2cOnly} onChange={(e) => setD2cOnly(e.target.checked)} className="accent-emerald-600" />
            D2C{facets?.d2c ? <span className="opacity-60">{facets.d2c}</span> : null}
          </label>
          <label className="inline-flex items-center gap-2 text-sm text-[#1d1d1f] px-1">
            <input type="checkbox" checked={abroadOnly} onChange={(e) => setAbroadOnly(e.target.checked)} className="accent-emerald-600" />
            Outside India{facets?.abroad ? <span className="opacity-60">{facets.abroad}</span> : null}
          </label>
          <label className="inline-flex items-center gap-2 text-sm text-[#1d1d1f] px-1">
            <input type="checkbox" checked={byFit} onChange={(e) => setByFit(e.target.checked)} className="accent-emerald-600" />
            Best fit first
          </label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-white border border-black/10 rounded-xl px-3 py-2.5 text-sm text-[#1d1d1f] focus:outline-none focus:ring-2 focus:ring-emerald-600/30"
          >
            <option value="">Any status</option>
            {Object.entries(CONNECT_LABEL).map(([v, l]) => (
              <option key={v} value={v}>{l}</option>
            ))}
          </select>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-100 text-red-700 text-sm rounded-2xl p-4 mb-6">{error}</div>
        )}

        {viewMode === 'map' && (
          <div className="mb-6">
            <IndiaMap cities={facets?.mapCities ?? []} selectedCity={city} onSelect={setCity} />
            <div className="flex items-center justify-between gap-3 flex-wrap mt-3 text-sm text-[#6e6e73]">
              <span>
                {plotted.toLocaleString()} companies plotted across {plottedCities} cities
                {unplotted > 0 && ` · ${unplotted.toLocaleString()} in towns not on the map`}
              </span>
              <span className="text-xs text-[#86868b]">Bubble size = number of companies. Click a city to see them.</span>
            </div>
            {city && (
              <div className="mt-4 flex items-center gap-2">
                <span className="text-sm font-semibold text-[#1d1d1f]">Showing {city}</span>
                <button onClick={() => setCity('')} className="text-xs font-medium text-emerald-700 hover:underline">Clear city</button>
              </div>
            )}
            {!city && (
              <p className="mt-4 text-sm text-[#86868b]">Pick a city on the map, or switch to List to browse everything.</p>
            )}
          </div>
        )}

        {(viewMode === 'list' || city) && (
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
                            {PERSONA_LABEL[c.persona]?.replace(/s$/, '') ?? c.persona}{c.entity_type && c.entity_type !== 'company' ? ` · ${ENTITY_LABEL[c.entity_type]}` : ''}
                          </span>
                          {c.d2c && <span className="text-xs font-semibold px-2 py-0.5 rounded-full shrink-0 bg-emerald-600 text-white">D2C</span>}
                          {c.country && c.country !== 'India' && <span className="text-xs font-medium px-2 py-0.5 rounded-full shrink-0 bg-black/5 text-[#6e6e73]">{c.country}</span>}
                          {c.relevance_score != null && (
                            <span title="How well this firm fits AddonProp, 0 to 100" className={`text-xs font-semibold px-2 py-0.5 rounded-full shrink-0 ${c.relevance_score >= 70 ? 'bg-emerald-50 text-emerald-700' : c.relevance_score >= 45 ? 'bg-amber-50 text-amber-700' : 'bg-black/5 text-[#6e6e73]'}`}>
                              Fit {c.relevance_score}
                            </span>
                          )}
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

                    {/* Bookmark, connection status, comments */}
                    <div className="flex items-center gap-2 flex-wrap mt-3">
                      <button
                        onClick={() => toggleBookmark(c)}
                        title={c.bookmarked ? 'Remove bookmark' : 'Bookmark'}
                        className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
                          c.bookmarked ? 'bg-amber-100 text-amber-700' : 'bg-[#f5f5f7] text-[#86868b] hover:bg-black/10'
                        }`}
                      >
                        <Bookmark className={`w-3.5 h-3.5 ${c.bookmarked ? 'fill-amber-500' : ''}`} />
                      </button>
                      <select
                        value={c.connect_status}
                        onChange={(e) => changeStatus(c, e.target.value)}
                        className={`rounded-full px-3 py-1.5 text-xs font-medium border-0 focus:outline-none focus:ring-2 focus:ring-emerald-600/30 ${CONNECT_STYLE[c.connect_status] ?? 'bg-black/5'}`}
                      >
                        {Object.entries(CONNECT_LABEL).map(([v, l]) => (
                          <option key={v} value={v}>{l}</option>
                        ))}
                      </select>
                      <button
                        onClick={() => toggleThread(c)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-[#f5f5f7] text-[#1d1d1f] hover:bg-black/10 transition-colors"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        {c.comment_count > 0 ? `${c.comment_count} comment${c.comment_count === 1 ? '' : 's'}` : 'Comment'}
                      </button>
                      <span className="text-xs text-[#86868b]">
                        {c.status_updated_at
                          ? `${CONNECT_LABEL[c.connect_status]} · set by ${c.status_updated_by_name ?? 'an admin'} ${ago(c.status_updated_at)}`
                          : 'No contact logged yet'}
                        {c.last_comment_at && ` · last comment ${ago(c.last_comment_at)}`}
                      </span>
                    </div>

                    {openThread === c.id && (
                      <div className="mt-3 rounded-xl bg-[#f5f5f7] p-3">
                        {(threads[c.id] ?? []).length === 0 && (
                          <p className="text-xs text-[#86868b] mb-2">No comments yet.</p>
                        )}
                        <div className="space-y-2 mb-3">
                          {(threads[c.id] ?? []).map((m) => (
                            <div key={m.id} className={`text-sm ${m.kind === 'status' ? 'text-[#6e6e73] italic' : 'text-[#1d1d1f]'}`}>
                              <div className="flex items-center gap-2 text-xs text-[#86868b]">
                                <span className="font-semibold text-[#1d1d1f] not-italic">{m.author_name}</span>
                                <span>{ago(m.created_at)}</span>
                                {m.kind === 'note' && m.author_id === meId && (
                                  <button onClick={() => deleteComment(c, m.id)} title="Delete your comment" className="text-red-600 hover:text-red-700">
                                    <Trash2 className="w-3 h-3" />
                                  </button>
                                )}
                              </div>
                              <p className="whitespace-pre-wrap break-words">{m.body}</p>
                            </div>
                          ))}
                        </div>
                        <div className="flex gap-2">
                          <textarea
                            value={draft}
                            onChange={(e) => setDraft(e.target.value)}
                            rows={2}
                            maxLength={2000}
                            placeholder="Add a comment, e.g. spoke to owner, wants Hyderabad only..."
                            className="flex-1 min-w-0 bg-white border border-black/10 rounded-xl px-3 py-2 text-sm text-[#1d1d1f] focus:outline-none focus:ring-2 focus:ring-emerald-600/30"
                          />
                          <button
                            onClick={() => addComment(c)}
                            disabled={posting || !draft.trim()}
                            className="self-end px-4 py-2 rounded-full text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50 transition-colors"
                          >
                            {posting ? 'Posting...' : 'Post'}
                          </button>
                        </div>
                      </div>
                    )}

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
        )}
      </main>
      {/* Floating add button: hover (or tap) to choose what to add */}
      <div
        className="fixed bottom-6 right-6 z-40 flex flex-col items-end gap-2"
        onMouseEnter={() => setDialOpen(true)}
        onMouseLeave={() => setDialOpen(false)}
        onFocus={() => setDialOpen(true)}
        onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setDialOpen(false); }}
      >
        {dialOpen && (
          <div className="flex flex-col items-end gap-2 pb-1">
            {([['startup', 'Startup', Rocket], ['company', 'Company', Building2], ['person', 'Person', User]] as const).map(([kind, label, Icon]) => (
              <button
                key={kind}
                type="button"
                onClick={() => { setNewCo({ ...blankNew, entity_type: kind, persona: persona || 'supplier', section: section && persona ? section : '' }); setAddError(null); setAddOpen(true); setDialOpen(false); }}
                className="inline-flex items-center gap-2 rounded-full bg-white hover:bg-emerald-50 text-[#1d1d1f] border border-black/10 shadow-lg pl-3 pr-4 py-2.5 text-sm font-semibold transition-colors"
              >
                <Icon className="w-4 h-4 text-emerald-600" /> Add a {label.toLowerCase()}
              </button>
            ))}
          </div>
        )}
        <button
          type="button"
          onClick={() => setDialOpen((o) => !o)}
          aria-label="Add to the CRM"
          aria-expanded={dialOpen}
          className="inline-flex items-center gap-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white pl-4 pr-5 py-3.5 font-semibold text-sm shadow-xl transition-colors"
        >
          <Plus className={`w-5 h-5 transition-transform ${dialOpen ? 'rotate-45' : ''}`} /> Add
        </button>
      </div>

      {addOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/40" onClick={() => setAddOpen(false)} role="dialog" aria-modal="true">
          <form onSubmit={addCompany} onClick={(e) => e.stopPropagation()} className="w-full max-w-lg max-h-[90vh] overflow-y-auto bg-white rounded-3xl p-6 shadow-2xl space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-[#1d1d1f]">Add a {ENTITY_LABEL[newCo.entity_type].toLowerCase()}</h2>
                <p className="text-sm text-[#6e6e73]">It starts unlisted. Nothing appears publicly until you list it.</p>
              </div>
              <button type="button" onClick={() => setAddOpen(false)} aria-label="Close" className="w-8 h-8 shrink-0 rounded-full flex items-center justify-center text-[#6e6e73] hover:bg-black/5"><X className="w-4 h-4" /></button>
            </div>
            {(() => {
              const inp = 'w-full bg-white border border-black/10 rounded-xl px-3 py-2.5 text-sm text-[#1d1d1f] focus:outline-none focus:ring-2 focus:ring-emerald-600/30';
              const set = (k: keyof typeof newCo) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setNewCo({ ...newCo, [k]: e.target.value });
              return (
                <>
                  <input required value={newCo.name} onChange={set('name')} placeholder={newCo.entity_type === 'person' ? 'Full name' : newCo.entity_type === 'startup' ? 'Startup name' : 'Company name'} className={inp} />
                  <div className="grid grid-cols-2 gap-3">
                    <select value={newCo.persona} onChange={set('persona')} className={inp}>
                      {['supplier', 'architect', 'contractor', 'skilled_trade', 'specialization'].map((p) => <option key={p} value={p}>{PERSONA_LABEL[p].replace(/s$/, '')}</option>)}
                    </select>
                    <input list="crm-sections" value={newCo.section} onChange={set('section')} placeholder={newCo.persona === 'skilled_trade' ? 'Trade (e.g. Plumber)' : newCo.persona === 'specialization' ? 'Specialization' : 'Section'} className={inp} />
                  </div>
                  <datalist id="crm-sections">
                    {(newCo.persona === 'skilled_trade' ? PROVIDER_TRADE_OPTIONS.map((t) => t.label) : newCo.persona === 'specialization' ? ALL_SPECIALIZATIONS : (facets?.sections.map((x) => x.section) ?? [])).map((v) => <option key={v} value={v} />)}
                  </datalist>
                  <div className="grid grid-cols-2 gap-3">
                    <input list="crm-cities" value={newCo.city} onChange={set('city')} placeholder="City" className={inp} />
                    <input value={newCo.state} onChange={set('state')} placeholder="State" className={inp} />
                  </div>
                  <datalist id="crm-cities">{facets?.cities.map((c) => <option key={c.city} value={c.city} />)}</datalist>
                  <div className="grid grid-cols-2 gap-3">
                    <input value={newCo.phone} onChange={set('phone')} placeholder="Phone" inputMode="tel" className={inp} />
                    <input value={newCo.website} onChange={set('website')} placeholder="Website" className={inp} />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <input value={newCo.country} onChange={set('country')} placeholder="Country" className={inp} />
                    <label className="inline-flex items-center gap-2 text-sm text-[#1d1d1f] px-1">
                      <input type="checkbox" checked={newCo.d2c} onChange={(e) => setNewCo({ ...newCo, d2c: e.target.checked })} className="accent-emerald-600" />
                      Sells direct to consumers
                    </label>
                  </div>
                  <input value={newCo.address} onChange={set('address')} placeholder="Address" className={inp} />
                  <input value={newCo.categories} onChange={set('categories')} placeholder="What they supply or do" className={inp} />
                  <textarea value={newCo.notes} onChange={set('notes')} rows={2} placeholder="Notes (optional)" className={inp} />
                </>
              );
            })()}
            {addError && <p className="text-sm text-red-600">{addError}</p>}
            <button type="submit" disabled={adding} className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white py-3 rounded-full font-semibold transition-colors">
              {adding ? 'Adding...' : `Add ${ENTITY_LABEL[newCo.entity_type].toLowerCase()}`}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
