import Link from 'next/link';
import { Star, Phone, ExternalLink } from 'lucide-react';
import type { ListedFirm } from '../../lib/public-listings';

// Public cards for companies the admin has listed. Only whitelisted public fields reach here.
export default function ListedFirms({
  firms,
  cities,
  activeCity,
  basePath,
}: {
  firms: ListedFirm[];
  cities: string[];
  activeCity?: string;
  basePath: string;
}) {
  if (firms.length === 0 && cities.length === 0) return null;
  const chip = (active: boolean) =>
    `px-3.5 py-1.5 rounded-full text-sm font-medium transition-colors whitespace-nowrap ${
      active ? 'bg-[#1d1d1f] text-white' : 'bg-white border border-black/10 text-[#1d1d1f] hover:bg-black/5'
    }`;

  return (
    <section>
      {cities.length > 1 && (
        <div className="flex flex-wrap gap-2 mb-5">
          <Link href={basePath} className={chip(!activeCity)}>All cities</Link>
          {cities.map((c) => (
            <Link key={c} href={`${basePath}?city=${encodeURIComponent(c)}`} className={chip(activeCity?.toLowerCase() === c.toLowerCase())}>
              {c}
            </Link>
          ))}
        </div>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {firms.map((f) => (
          <div key={f.id} className="bg-white rounded-2xl border border-black/5 p-5 min-w-0">
            <h3 className="font-semibold text-[#1d1d1f] break-words">{f.name}</h3>
            {f.categories && <p className="text-sm text-[#6e6e73] mt-0.5 break-words">{f.categories}</p>}
            <p className="text-xs text-emerald-700 mt-2">{f.listed_cities.join(' · ')}</p>
            <div className="flex items-center gap-x-4 gap-y-1 flex-wrap mt-3 text-xs text-[#6e6e73]">
              {f.rating && (
                <span className="inline-flex items-center gap-1">
                  <Star className="w-3 h-3 fill-amber-400 text-amber-400" /> {f.rating}
                  {f.review_count != null && <span className="text-[#86868b]">({f.review_count})</span>}
                </span>
              )}
              {f.phone && (
                <a href={`tel:${f.phone.replace(/\s/g, '')}`} className="inline-flex items-center gap-1 hover:text-emerald-700">
                  <Phone className="w-3 h-3" /> {f.phone}
                </a>
              )}
              {f.website && (
                <a
                  href={/^https?:/.test(f.website) ? f.website : `https://${f.website}`}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="inline-flex items-center gap-1 text-emerald-700 hover:underline"
                >
                  Website <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
