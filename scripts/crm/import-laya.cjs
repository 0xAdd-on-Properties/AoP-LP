// Imports the Laya dataset (the companies stored in Twenty CRM on the RackNerd box)
// into crm_companies. Idempotent: re-running updates names/categories/grades but never
// resets the admin's "listed" / "listed_cities" / stage / notes.
//
// Usage:  node scripts/crm/import-laya.cjs                (exports over SSH, then imports)
//         node scripts/crm/import-laya.cjs path/to/file.jsonl   (import an existing export)
//
// Reads DATABASE_URL from .env.local. SSH uses the box in TWENTY_SSH_HOST (default below).

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { classify } = require('./sections.cjs');
const { canonicalCity } = require('./cities.cjs');

const ROOT = path.resolve(__dirname, '..', '..');
const env = fs.readFileSync(path.join(ROOT, '.env.local'), 'utf8');
const url = env.match(/^DATABASE_URL=(.+)$/m)[1].trim().replace(/^"|"$/g, '');
const { neon } = require(path.join(ROOT, 'node_modules', '@neondatabase', 'serverless'));
const sql = neon(url);

// SSH target for the box running Twenty, e.g. TWENTY_SSH_HOST=root@your-server (set in your shell, not committed).
const HOST = process.env.TWENTY_SSH_HOST;
const REMOTE_DIR = process.env.TWENTY_REMOTE_DIR || '/opt/addonprop-twenty';
const retry = async (fn) => {
  for (let i = 0; i < 6; i++) {
    try { return await fn(); } catch (e) { if (i === 5) throw e; await new Promise((r) => setTimeout(r, 2000)); }
  }
};

function exportFromTwenty() {
  if (!HOST) {
    console.error('Set TWENTY_SSH_HOST (e.g. root@your-server) or pass an existing .jsonl export as the first argument.');
    process.exit(1);
  }
  const psql = 'docker exec addonprop-twenty-db psql -U $U -d $D -tA';
  const remote = [
    `cd ${REMOTE_DIR}`,
    'U=$(grep -E "^PG_DATABASE_USER=" .env | cut -d= -f2-)',
    'D=$(grep -E "^PG_DATABASE_NAME=" .env | cut -d= -f2-)',
    // Twenty keeps each workspace in its own schema; use the first one.
    `S=$(${psql} -c "select schema_name from information_schema.schemata where schema_name like 'workspace_%' limit 1")`,
    `${psql} -c "select json_build_object('id',id,'name',name,'domain',\\"domainNamePrimaryLinkUrl\\",'city',\\"addressAddressCity\\",'state',\\"addressAddressState\\",'country',\\"addressAddressCountry\\",'street',\\"addressAddressStreet1\\",'cats',\\"materialCategories\\",'grade',\\"supplierGrade\\"::text,'stage',\\"pipelineStage\\"::text,'score',\\"gradeScore\\") from $S.company where \\"deletedAt\\" is null"`,
  ].join(' && ');
  // Send the commands on stdin so Windows/PowerShell argument quoting can't mangle them.
  return execFileSync('ssh', ['-o', 'BatchMode=yes', HOST, 'bash -s'], {
    input: remote + '\n',
    maxBuffer: 512 * 1024 * 1024,
  }).toString('utf8');
}

(async () => {
  const file = process.argv[2];
  const raw = file ? fs.readFileSync(file, 'utf8') : exportFromTwenty();
  const rows = raw.split('\n').filter(Boolean).map((l) => JSON.parse(l));
  console.log('rows exported:', rows.length);

  const clean = (s) => (s == null || String(s).trim() === '' ? null : String(s).trim());
  const titleCase = (s) => (s ? s.toLowerCase().replace(/\b[a-z]/g, (m) => m.toUpperCase()) : null);

  const BATCH = 400;
  let done = 0;
  for (let i = 0; i < rows.length; i += BATCH) {
    const b = rows.slice(i, i + BATCH);
    const cols = {
      external_id: b.map((r) => r.id),
      name: b.map((r) => clean(r.name) || '(unnamed)'),
      section: b.map((r) => classify(r.cats, 'supplier')),
      categories: b.map((r) => clean(r.cats)),
      city: b.map((r) => canonicalCity(clean(r.city))),
      state: b.map((r) => clean(r.state)),
      address: b.map((r) => clean(r.street)),
      website: b.map((r) => clean(r.domain)),
      grade: b.map((r) => clean(r.grade)),
      grade_score: b.map((r) => (r.score == null ? null : Number(r.score))),
      stage: b.map((r) => clean(r.stage) || 'UNGRADED'),
    };
    await retry(() => sql`
      INSERT INTO crm_companies
        (external_id, name, persona, section, categories, city, state, address, website, source, source_ref, grade, grade_score, stage)
      SELECT t.external_id, t.name, 'supplier', t.section, t.categories, t.city, t.state, t.address, t.website,
             'laya_dataset', 'twenty-crm', t.grade, t.grade_score, t.stage
      FROM unnest(${cols.external_id}::text[], ${cols.name}::text[], ${cols.section}::text[], ${cols.categories}::text[],
                  ${cols.city}::text[], ${cols.state}::text[], ${cols.address}::text[], ${cols.website}::text[],
                  ${cols.grade}::text[], ${cols.grade_score}::float8[], ${cols.stage}::text[])
        AS t(external_id, name, section, categories, city, state, address, website, grade, grade_score, stage)
      ON CONFLICT (external_id) DO UPDATE SET
        name = EXCLUDED.name, section = EXCLUDED.section, categories = EXCLUDED.categories,
        city = EXCLUDED.city, state = EXCLUDED.state, address = EXCLUDED.address, website = EXCLUDED.website,
        grade = EXCLUDED.grade, grade_score = EXCLUDED.grade_score, updated_at = NOW()`);
    done += b.length;
    process.stdout.write(`\rimported ${done}/${rows.length}`);
  }
  console.log('\ndone');
  const s = await retry(() => sql`SELECT section, COUNT(*)::int n FROM crm_companies WHERE source = 'laya_dataset' GROUP BY 1 ORDER BY 2 DESC`);
  console.log(s.map((r) => `${r.n}\t${r.section}`).join('\n'));
})().catch((e) => { console.error('ERR', e.message); process.exit(1); });
