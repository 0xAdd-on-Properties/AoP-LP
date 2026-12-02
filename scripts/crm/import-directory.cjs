// Copies our hand-researched supplier_directory rows into crm_companies as source
// 'web_research' so the admin CRM shows everything in one place. Idempotent; never
// overwrites listed / listed_cities / stage / notes.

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

const PERSONA_BY_CATEGORY = {
  Architects: 'architect',
  'Civil Contractors': 'contractor',
  'Property Maintenance & Facility Management': 'maintenance',
  'Labour & Manpower Contractors': 'labour',
};

(async () => {
  const rows = await retry(() => sql`SELECT id, name, category, city, state, country, website, verified, claimed_by_sku_id FROM supplier_directory`);
  for (const r of rows) {
    const persona = PERSONA_BY_CATEGORY[r.category] || 'supplier';
    const section = classify(r.category, persona);
    const stage = r.claimed_by_sku_id ? 'ONBOARDED' : r.verified ? 'VERIFIED' : 'UNGRADED';
    await retry(() => sql`
      INSERT INTO crm_companies (external_id, name, persona, section, categories, city, state, website, source, source_ref, stage)
      VALUES (${'dir:' + r.id}, ${r.name}, ${persona}, ${section}, ${r.category}, ${canonicalCity(r.city)}, ${r.state}, ${r.website},
              'web_research', ${r.website}, ${stage})
      ON CONFLICT (external_id) DO UPDATE SET
        name = EXCLUDED.name, persona = EXCLUDED.persona, section = EXCLUDED.section, categories = EXCLUDED.categories,
        city = EXCLUDED.city, state = EXCLUDED.state, website = EXCLUDED.website, updated_at = NOW()`);
  }
  const s = await retry(() => sql`SELECT source, persona, COUNT(*)::int n FROM crm_companies GROUP BY 1, 2 ORDER BY 1, 2`);
  console.log(s.map((r) => `${r.n}\t${r.source}\t${r.persona}`).join('\n'));
})().catch((e) => { console.error('ERR', e.message); process.exit(1); });
