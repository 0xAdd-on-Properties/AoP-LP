// Imports Google Maps search results (architects + construction companies) into
// crm_companies with source = 'google_maps'. Input is a TSV with columns:
//   city, kind, name, place_id, rating, reviews, type, address, phone, website
// Idempotent on place id; never overwrites listed / listed_cities / stage / notes.
//
// Usage: node scripts/crm/import-maps.cjs path/to/maps-rows.tsv
//
// Note: Google Maps terms restrict bulk collection. This is a starter set read from
// public search results; for volume use the Places API with our own key instead.

const fs = require('fs');
const path = require('path');
const { classify } = require('./sections.cjs');
const { canonicalCity } = require('./cities.cjs');

const ROOT = path.resolve(__dirname, '..', '..');
const env = fs.readFileSync(path.join(ROOT, '.env.local'), 'utf8');
const url = env.match(/^DATABASE_URL=(.+)$/m)[1].trim().replace(/^"|"$/g, '');
const { neon } = require(path.join(ROOT, 'node_modules', '@neondatabase', 'serverless'));
const sql = neon(url);
const retry = async (fn) => {
  for (let i = 0; i < 6; i++) {
    try { return await fn(); } catch (e) { if (i === 5) throw e; await new Promise((r) => setTimeout(r, 2000)); }
  }
};

const STATE = {
  Hyderabad: 'Telangana', Warangal: 'Telangana', Karimnagar: 'Telangana', Nizamabad: 'Telangana',
  Visakhapatnam: 'Andhra Pradesh', Vijayawada: 'Andhra Pradesh', Guntur: 'Andhra Pradesh', Rajahmundry: 'Andhra Pradesh',
  Tirupati: 'Andhra Pradesh', Nellore: 'Andhra Pradesh', Kakinada: 'Andhra Pradesh',
};
const QUERY = { architects: (c) => `architects in ${c}`, construction: (c) => `construction companies in ${c}` };

const isArchitect = (name, type) =>
  /architect|interior|designer|design studio|\bdesigns?\b|planner/i.test(type) ||
  /architect|interior|design/i.test(name);

const cleanPhone = (p) => {
  const digits = String(p || '').replace(/\D/g, '');
  if (digits.length < 10 || digits.length > 13) return null;
  if (!/^(0|91|\+?91|[6-9]|1800)/.test(digits)) return null;
  return String(p).trim();
};
const cleanWeb = (w) => {
  if (!w) return null;
  try {
    const u = new URL(w);
    ['utm_source', 'utm_medium', 'utm_campaign', 'igsh', 'fbclid'].forEach((k) => u.searchParams.delete(k));
    return u.toString().replace(/\?$/, '');
  } catch { return null; }
};

(async () => {
  const file = process.argv[2];
  if (!file) { console.error('usage: node import-maps.cjs <tsv>'); process.exit(1); }
  const lines = fs.readFileSync(file, 'utf8').split('\n').filter(Boolean);
  const seen = new Set();
  const rows = [];
  for (const line of lines) {
    const [city, kind, name, pid, rating, reviews, type, address, phone, web] = line.split('\t');
    if (!pid || !name || seen.has(pid)) continue;
    seen.add(pid);
    const persona = isArchitect(name, type || '') ? 'architect' : 'contractor';
    rows.push({
      external_id: 'gmaps:' + pid, name: name.trim(), persona, section: classify('', persona),
      categories: type || null, city: canonicalCity(city), state: STATE[city] || null, address: address || null,
      phone: cleanPhone(phone), website: cleanWeb(web),
      maps_url: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(name + ' ' + city)}`,
      rating: rating ? Number(rating) : null, review_count: reviews ? Number(reviews) : null,
      source_ref: `google maps: "${QUERY[kind](city)}"`,
    });
  }
  console.log('unique places:', rows.length, '(from', lines.length, 'lines)');

  const col = (k) => rows.map((r) => r[k]);
  await retry(() => sql`
    INSERT INTO crm_companies
      (external_id, name, persona, section, categories, city, state, address, phone, website, maps_url, rating, review_count, source, source_ref)
    SELECT t.external_id, t.name, t.persona, t.section, t.categories, t.city, t.state, t.address, t.phone, t.website,
           t.maps_url, t.rating, t.review_count, 'google_maps', t.source_ref
    FROM unnest(${col('external_id')}::text[], ${col('name')}::text[], ${col('persona')}::text[], ${col('section')}::text[],
                ${col('categories')}::text[], ${col('city')}::text[], ${col('state')}::text[], ${col('address')}::text[],
                ${col('phone')}::text[], ${col('website')}::text[], ${col('maps_url')}::text[], ${col('rating')}::numeric[],
                ${col('review_count')}::int[], ${col('source_ref')}::text[])
      AS t(external_id, name, persona, section, categories, city, state, address, phone, website, maps_url, rating, review_count, source_ref)
    ON CONFLICT (external_id) DO UPDATE SET
      name = EXCLUDED.name, categories = EXCLUDED.categories, address = EXCLUDED.address, phone = EXCLUDED.phone,
      website = EXCLUDED.website, rating = EXCLUDED.rating, review_count = EXCLUDED.review_count, updated_at = NOW()`);

  const s = await retry(() => sql`
    SELECT city, persona, COUNT(*)::int n FROM crm_companies WHERE source = 'google_maps' GROUP BY 1, 2 ORDER BY 1, 2`);
  console.log(s.map((r) => `${r.n}\t${r.city}\t${r.persona}`).join('\n'));
})().catch((e) => { console.error('ERR', e.message); process.exit(1); });
