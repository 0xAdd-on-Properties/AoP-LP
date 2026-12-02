import Link from 'next/link';
import { Bed, Bath, Square, MapPin, ImageOff, ArrowRight } from 'lucide-react';
import StandardNavbar from '../components/StandardNavbar';
import Footer from '../components/Footer';
import { PROPERTY_TYPES, PROPERTY_KINDS, type PublicProperty } from '../../lib/public-listings';

type Props = {
  kind: 'buy' | 'rent';
  properties: PublicProperty[];
  cities: string[];
  activeCity?: string;
  activeType?: string;
  activeKind?: string;
  q?: string;
};

const formatPrice = (p: string | number, kind: 'buy' | 'rent') => {
  const n = Number(p);
  if (!Number.isFinite(n)) return String(p);
  const s = n >= 1e7 ? `₹${(n / 1e7).toFixed(2).replace(/\.?0+$/, '')} Cr` : n >= 1e5 ? `₹${(n / 1e5).toFixed(2).replace(/\.?0+$/, '')} L` : `₹${n.toLocaleString('en-IN')}`;
  return kind === 'rent' ? `${s} / month` : s;
};

const label = (t: string) => t.replace('_', ' ').replace(/^./, (c) => c.toUpperCase());

export default function PropertyListing({ kind, properties, cities, activeCity, activeType, activeKind, q }: Props) {
  const base = `/${kind}`;
  // Builds a filter link that keeps the other filters. Choosing a specific type replaces a broad kind.
  const href = (city?: string, type?: string, group?: string, keepQ = true) => {
    const p = new URLSearchParams();
    if (city) p.set('city', city);
    if (type) p.set('type', type);
    if (group) p.set('kind', group);
    if (keepQ && q) p.set('q', q);
    const s = p.toString();
    return s ? `${base}?${s}` : base;
  };
  const chip = (active: boolean) =>
    `px-3.5 py-1.5 rounded-full text-sm font-medium transition-colors whitespace-nowrap ${
      active ? 'bg-[#1d1d1f] text-white' : 'bg-white border border-black/10 text-[#1d1d1f] hover:bg-black/5'
    }`;

  return (
    <div className="min-h-screen bg-[#f5f5f7]">
      <StandardNavbar />
      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-28 sm:pt-32 pb-16">
        <p className="text-sm font-medium text-emerald-600 mb-3">{kind === 'buy' ? 'For sale' : 'For rent'}</p>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#1d1d1f] mb-3 tracking-tight">
          {kind === 'buy' ? 'Properties to buy' : 'Properties to rent'}
        </h1>
        <p className="text-lg text-[#6e6e73] max-w-2xl mb-8">
          Listings are verified with the owner by our team before they go live.
        </p>

        {q && (
          <p className="text-sm text-[#6e6e73] mb-4">
            Showing results for <span className="font-semibold text-[#1d1d1f]">"{q}"</span>{' '}
            <Link href={href(activeCity, activeType, activeKind, false)} className="text-emerald-700 font-medium hover:underline">Clear search</Link>
          </p>
        )}
        <div className="flex flex-wrap gap-2 mb-3">
          <Link href={href(undefined, activeType, activeKind)} className={chip(!activeCity)}>All cities</Link>
          {cities.map((c) => (
            <Link key={c} href={href(c, activeType, activeKind)} className={chip(activeCity?.toLowerCase() === c.toLowerCase())}>{c}</Link>
          ))}
        </div>
        <div className="flex flex-wrap gap-2 mb-3">
          <Link href={href(activeCity)} className={chip(!activeKind && !activeType)}>All properties</Link>
          {Object.entries(PROPERTY_KINDS).map(([k, v]) => (
            <Link key={k} href={href(activeCity, undefined, k)} className={chip(activeKind === k)}>{v.label}</Link>
          ))}
        </div>
        <div className="flex flex-wrap gap-2 mb-8">
          {PROPERTY_TYPES.map((t) => (
            <Link key={t} href={href(activeCity, t)} className={chip(activeType === t && !activeKind)}>{label(t)}</Link>
          ))}
        </div>

        {properties.length === 0 ? (
          <div className="bg-white rounded-3xl border border-black/5 p-8 sm:p-12 text-center">
            <h2 className="text-xl font-bold text-[#1d1d1f] mb-2">No listings here yet</h2>
            <p className="text-[#6e6e73] max-w-md mx-auto mb-6">
              We're adding verified properties city by city. Tell us what you're looking for and we'll match you personally.
            </p>
            <Link href="/get-a-quote" className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 hover:text-emerald-800">
              Tell us what you need <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {properties.map((p) => {
              const img = p.images && p.images.length > 0 ? p.images[0] : null;
              return (
                <Link
                  key={p.id}
                  href={`/property/${p.id}`}
                  className="group bg-white rounded-2xl border border-black/5 overflow-hidden hover:shadow-lg transition-shadow min-w-0"
                >
                  <div className="aspect-[4/3] bg-[#f5f5f7] flex items-center justify-center overflow-hidden">
                    {img ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={img} alt={p.title} className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300" />
                    ) : (
                      <ImageOff className="w-8 h-8 text-[#86868b]" />
                    )}
                  </div>
                  <div className="p-4">
                    <p className="text-lg font-bold text-[#1d1d1f]">{formatPrice(p.price, kind)}</p>
                    <h3 className="font-semibold text-[#1d1d1f] truncate mt-0.5">{p.title}</h3>
                    <p className="text-sm text-[#6e6e73] flex items-center gap-1 mt-1 truncate">
                      <MapPin className="w-3.5 h-3.5 shrink-0" />
                      {[p.locality, p.city].filter(Boolean).join(', ')}
                    </p>
                    <div className="flex items-center gap-4 mt-3 text-xs text-[#6e6e73]">
                      <span className="px-2 py-0.5 rounded-full bg-black/5 font-medium">{label(p.property_type)}</span>
                      {p.bedrooms != null && <span className="inline-flex items-center gap-1"><Bed className="w-3.5 h-3.5" />{p.bedrooms}</span>}
                      {p.bathrooms != null && <span className="inline-flex items-center gap-1"><Bath className="w-3.5 h-3.5" />{p.bathrooms}</span>}
                      {p.area_sqft != null && <span className="inline-flex items-center gap-1"><Square className="w-3.5 h-3.5" />{p.area_sqft} sqft</span>}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
