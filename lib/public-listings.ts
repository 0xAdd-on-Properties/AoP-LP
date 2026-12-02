// Server-only readers for the public listing pages. Only whitelisted, public-safe columns are
// selected here: never CRM notes, statuses, grades, sources or who set what.
import { neon } from '@neondatabase/serverless';

const sql = neon(process.env.DATABASE_URL!);

export type PublicProperty = {
  id: number;
  title: string;
  price: string | number;
  city: string;
  locality: string | null;
  property_type: string;
  listing_type: string;
  bedrooms: number | null;
  bathrooms: number | null;
  area_sqft: number | null;
  images: string[] | null;
};

export const PROPERTY_TYPES = ['villa', 'apartment', 'house', 'plot', 'commercial', 'builder_floor'] as const;

/** Broad groups used by the hero search: regular properties are first-class, not hidden behind "sustainable". */
export const PROPERTY_KINDS: Record<string, { label: string; types: string[] }> = {
  residential: { label: 'Residential', types: ['apartment', 'villa', 'house', 'builder_floor'] },
  plots: { label: 'Plots & land', types: ['plot'] },
  commercial: { label: 'Commercial', types: ['commercial'] },
};

export async function getActiveProperties(opts: {
  listing_type: 'buy' | 'rent';
  city?: string;
  property_type?: string;
  kind?: string;
  q?: string;
}): Promise<PublicProperty[]> {
  const single = opts.property_type && (PROPERTY_TYPES as readonly string[]).includes(opts.property_type) ? [opts.property_type] : null;
  const types: string[] | null = opts.kind && PROPERTY_KINDS[opts.kind] ? PROPERTY_KINDS[opts.kind].types : single;
  const city = opts.city?.trim().slice(0, 80) || null;
  const text = opts.q?.trim().slice(0, 80) || null;
  const pattern = text ? `%${text}%` : null;
  const rows = await sql`
    SELECT id, title, price, city, locality, property_type, listing_type, bedrooms, bathrooms, area_sqft, images
    FROM properties
    WHERE status = 'active' AND listing_type = ${opts.listing_type}
      AND (${city}::text IS NULL OR UPPER(city) = UPPER(${city}))
      AND (${types}::text[] IS NULL OR property_type = ANY(${types}::text[]))
      AND (${pattern}::text IS NULL OR title ILIKE ${pattern} OR locality ILIKE ${pattern} OR city ILIKE ${pattern})
    ORDER BY created_at DESC
    LIMIT 60`;
  return rows as PublicProperty[];
}

export async function getPropertyCities(listing_type: 'buy' | 'rent'): Promise<string[]> {
  const rows = await sql`
    SELECT city FROM properties WHERE status = 'active' AND listing_type = ${listing_type}
    GROUP BY city ORDER BY COUNT(*) DESC LIMIT 20`;
  return rows.map((r) => r.city as string);
}

export type ListedFirm = {
  id: number;
  name: string;
  persona: string;
  categories: string | null;
  listed_cities: string[];
  rating: string | null;
  review_count: number | null;
  phone: string | null;
  website: string | null;
};

/** Companies the admin has explicitly listed. Optionally narrowed to one of their listed cities. */
export async function getListedFirms(personas: string[], city?: string): Promise<ListedFirm[]> {
  const c = city?.trim().slice(0, 80) || null;
  const rows = await sql`
    SELECT id, name, persona, categories, listed_cities, rating, review_count, phone, website
    FROM crm_companies
    WHERE listed = TRUE AND cardinality(listed_cities) > 0 AND persona = ANY(${personas}::text[])
      AND (${c}::text IS NULL OR EXISTS (SELECT 1 FROM unnest(listed_cities) lc WHERE UPPER(lc) = UPPER(${c})))
    ORDER BY rating DESC NULLS LAST, review_count DESC NULLS LAST, name ASC
    LIMIT 100`;
  return rows as ListedFirm[];
}

export async function getListedFirmCities(personas: string[]): Promise<string[]> {
  const rows = await sql`
    SELECT lc AS city, COUNT(*)::int AS n
    FROM crm_companies, unnest(listed_cities) AS lc
    WHERE listed = TRUE AND persona = ANY(${personas}::text[])
    GROUP BY lc ORDER BY n DESC`;
  return rows.map((r) => r.city as string);
}
