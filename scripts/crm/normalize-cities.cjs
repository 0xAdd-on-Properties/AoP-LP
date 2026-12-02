// One-off / re-runnable: rewrites crm_companies.city to the canonical spelling.
// Usage: node scripts/crm/normalize-cities.cjs
const fs = require('fs');
const path = require('path');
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

(async () => {
  const distinct = await retry(() => sql`SELECT city, COUNT(*)::int AS n FROM crm_companies WHERE city IS NOT NULL GROUP BY city`);
  let changedRows = 0;
  const changes = [];
  for (const { city, n } of distinct) {
    const canon = canonicalCity(city);
    if (canon && canon !== city) {
      await retry(() => sql`UPDATE crm_companies SET city = ${canon}, updated_at = NOW() WHERE city = ${city}`);
      changedRows += n;
      changes.push(`${city} -> ${canon} (${n})`);
    }
  }
  console.log(`${changes.length} spellings merged, ${changedRows} rows updated`);
  console.log(changes.slice(0, 60).join('\n'));
  const v = await retry(() => sql`SELECT city, COUNT(*)::int n FROM crm_companies WHERE UPPER(city) IN ('VISAKHAPATNAM','VISHAKAPATTANAM','DELHI','NEW DELHI','RAJAHMUNDRY','RAJAMUNDRY') GROUP BY city ORDER BY n DESC`);
  console.log('check:', v.map((r) => `${r.city}=${r.n}`).join(', '));
})().catch((e) => { console.error('ERR', e.message); process.exit(1); });
