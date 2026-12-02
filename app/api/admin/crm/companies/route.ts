import { NextRequest, NextResponse } from 'next/server';
import { getDbUser, sql } from '@/lib/db-user';

export const maxDuration = 30;

const TWENTY_BASE = process.env.TWENTY_API_BASE_URL || 'http://127.0.0.1:9030';

const SOURCES = ['laya_dataset', 'google_maps', 'web_research', 'capabilitynet', 'govt_registry'];
const PERSONAS = ['supplier', 'architect', 'contractor', 'maintenance', 'labour', 'skilled_trade', 'specialization'];
const ENTITY_TYPES = ['company', 'person', 'startup'];
const STAGES = ['UNGRADED', 'CONTACTED', 'VERIFIED', 'ONBOARDED'];
const CONNECT_STATUSES = ['not_contacted', 'contacted', 'in_talks', 'connected', 'not_interested'];
const CONNECT_LABEL: Record<string, string> = {
  not_contacted: 'Not contacted',
  contacted: 'Contacted',
  in_talks: 'In talks',
  connected: 'Connected',
  not_interested: 'Not interested',
};

const displayName = (u: { display_name: string | null; email: string | null }) =>
  u.display_name?.trim() || u.email?.split('@')[0] || 'Admin';

const COLUMNS = `id, name, entity_type, country, d2c, relevance_score, persona, section, categories, city, state, address, phone, website, maps_url,
  rating, review_count, source, source_ref, grade, grade_score, stage, listed, listed_cities, notes`;

async function requireAdmin(req: NextRequest) {
  const dbUser = await getDbUser(req);
  if (!dbUser) return { error: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }) };
  if (!dbUser.is_admin) return { error: NextResponse.json({ error: 'Forbidden' }, { status: 403 }) };
  return { dbUser };
}

/**
 * Admin-only CRM list. Reads our own crm_companies mirror (Laya dataset from Twenty,
 * Google Maps and web research) so filtering, sections and paging are fast.
 * `?live=1` goes straight to Twenty through its read-only endpoint instead.
 */
export async function GET(req: NextRequest) {
  const { error, dbUser } = await requireAdmin(req);
  if (error || !dbUser) return error!;

  const { searchParams } = new URL(req.url);
  if (searchParams.get('live') === '1') return liveFromTwenty(searchParams);

  // Comment thread for one company (oldest first), with who wrote each entry.
  const commentsFor = Number(searchParams.get('comments'));
  if (Number.isInteger(commentsFor) && commentsFor > 0) {
    const comments = await sql`
      SELECT id, author_id, author_name, kind, body, created_at
      FROM crm_comments WHERE company_id = ${commentsFor}
      ORDER BY created_at ASC LIMIT 200`;
    return NextResponse.json({ comments });
  }

  const q = (searchParams.get('q') ?? '').trim().slice(0, 100);
  const section = searchParams.get('section');
  const city = searchParams.get('city');
  const source = searchParams.get('source');
  const persona = searchParams.get('persona');
  const stage = searchParams.get('stage');
  const listed = searchParams.get('listed');
  const status = searchParams.get('status');
  const bookmarked = searchParams.get('bookmarked');
  const d2c = searchParams.get('d2c');
  const abroad = searchParams.get('abroad');
  const sort = searchParams.get('sort');
  const limit = Math.min(Math.max(Number(searchParams.get('limit')) || 50, 1), 100);
  const offset = Math.max(Number(searchParams.get('offset')) || 0, 0);

  const vals: unknown[] = [];
  const add = (v: unknown) => { vals.push(v); return `$${vals.length}`; };
  const base: string[] = [];
  if (q) base.push(`(name ILIKE ${add('%' + q + '%')} OR categories ILIKE ${add('%' + q + '%')})`);
  if (city) base.push(`UPPER(city) = UPPER(${add(city)})`);
  if (source && SOURCES.includes(source)) base.push(`source = ${add(source)}`);
  if (persona && PERSONAS.includes(persona)) base.push(`persona = ${add(persona)}`);
  if (stage && STAGES.includes(stage)) base.push(`stage = ${add(stage)}`);
  if (listed === 'true') base.push('listed = TRUE');
  if (d2c === 'true') base.push('d2c = TRUE');
  if (abroad === 'true') base.push("country <> 'India'");
  if (status && CONNECT_STATUSES.includes(status)) base.push(`connect_status = ${add(status)}`);
  if (bookmarked === 'true') {
    base.push(`EXISTS (SELECT 1 FROM crm_bookmarks bk WHERE bk.company_id = crm_companies.id AND bk.user_id = ${add(dbUser.id)})`);
  }
  const whereBase = base.length ? `WHERE ${base.join(' AND ')}` : '';
  const baseParamCount = vals.length; // params used by the filters above (section comes next)
  const whereList = section
    ? `${whereBase ? whereBase + ' AND' : 'WHERE'} section = ${add(section)}`
    : whereBase;

  // Map bubbles: per-city counts under every filter except the city itself (so the map
  // stays complete while you drill into one city).
  const mv: unknown[] = [];
  const ma = (v: unknown) => { mv.push(v); return `$${mv.length}`; };
  const mapWhere: string[] = ['city IS NOT NULL'];
  if (q) mapWhere.push(`(name ILIKE ${ma('%' + q + '%')} OR categories ILIKE ${ma('%' + q + '%')})`);
  if (section) mapWhere.push(`section = ${ma(section)}`);
  if (source && SOURCES.includes(source)) mapWhere.push(`source = ${ma(source)}`);
  if (persona && PERSONAS.includes(persona)) mapWhere.push(`persona = ${ma(persona)}`);
  if (stage && STAGES.includes(stage)) mapWhere.push(`stage = ${ma(stage)}`);
  if (listed === 'true') mapWhere.push('listed = TRUE');
  if (d2c === 'true') mapWhere.push('d2c = TRUE');
  if (abroad === 'true') mapWhere.push("country <> 'India'");
  if (status && CONNECT_STATUSES.includes(status)) mapWhere.push(`connect_status = ${ma(status)}`);
  if (bookmarked === 'true') {
    mapWhere.push(`EXISTS (SELECT 1 FROM crm_bookmarks bk WHERE bk.company_id = crm_companies.id AND bk.user_id = ${ma(dbUser.id)})`);
  }

  const listParamCount = vals.length; // params the WHERE clause uses
  const meParam = add(dbUser.id); // only used by the row query below
  const [rows, totalRows, sections, sources, personas, cities, mapCities, flags] = await Promise.all([
    sql.query(`SELECT ${COLUMNS}, connect_status, status_updated_at, last_contacted_at,
                 (SELECT COALESCE(u.display_name, split_part(u.email, '@', 1)) FROM users u WHERE u.id = crm_companies.status_updated_by) AS status_updated_by_name,
                 EXISTS (SELECT 1 FROM crm_bookmarks b WHERE b.company_id = crm_companies.id AND b.user_id = ${meParam}) AS bookmarked,
                 (SELECT COUNT(*)::int FROM crm_comments m WHERE m.company_id = crm_companies.id AND m.kind = 'note') AS comment_count,
                 (SELECT MAX(m.created_at) FROM crm_comments m WHERE m.company_id = crm_companies.id AND m.kind = 'note') AS last_comment_at
               FROM crm_companies ${whereList}
               ORDER BY ${sort === 'relevance' ? 'relevance_score DESC NULLS LAST, name ASC' : 'listed DESC, (rating IS NULL), rating DESC NULLS LAST, review_count DESC NULLS LAST, name ASC'}
               LIMIT ${limit} OFFSET ${offset}`, vals),
    sql.query(`SELECT COUNT(*)::int AS n FROM crm_companies ${whereList}`, vals.slice(0, listParamCount)),
    // Section counts respect every filter except the section itself.
    sql.query(`SELECT section, COUNT(*)::int AS n FROM crm_companies ${whereBase}
               GROUP BY section ORDER BY n DESC`, vals.slice(0, baseParamCount)),
    sql`SELECT source, COUNT(*)::int AS n FROM crm_companies GROUP BY source ORDER BY n DESC`,
    sql`SELECT persona, COUNT(*)::int AS n FROM crm_companies GROUP BY persona ORDER BY n DESC`,
    sql`SELECT city, COUNT(*)::int AS n FROM crm_companies WHERE city IS NOT NULL
        GROUP BY city ORDER BY n DESC LIMIT 40`,
    sql.query(`SELECT INITCAP(LOWER(city)) AS city, COUNT(*)::int AS n FROM crm_companies
               WHERE ${mapWhere.join(' AND ')} GROUP BY 1 ORDER BY n DESC LIMIT 500`, mv),
    sql`SELECT COUNT(*) FILTER (WHERE d2c)::int AS d2c, COUNT(*) FILTER (WHERE country <> 'India')::int AS abroad FROM crm_companies`,
  ]);

  return NextResponse.json({
    source: 'db',
    me_id: dbUser.id,
    companies: rows,
    total: totalRows[0]?.n ?? 0,
    facets: { sections, sources, personas, cities, mapCities, d2c: flags[0]?.d2c ?? 0, abroad: flags[0]?.abroad ?? 0 },
  });
}

/** Admin-only: list/unlist a company, choose the cities it is listed in, set stage or notes. */
export async function PATCH(req: NextRequest) {
  const { error, dbUser } = await requireAdmin(req);
  if (error || !dbUser) return error!;

  const body = await req.json().catch(() => null);
  const id = Number(body?.id);
  if (!body || !Number.isInteger(id)) return NextResponse.json({ error: 'id required' }, { status: 400 });

  // Per-admin bookmark.
  if (typeof body.bookmarked === 'boolean') {
    if (body.bookmarked) {
      await sql`INSERT INTO crm_bookmarks (company_id, user_id) VALUES (${id}, ${dbUser.id}) ON CONFLICT DO NOTHING`;
    } else {
      await sql`DELETE FROM crm_bookmarks WHERE company_id = ${id} AND user_id = ${dbUser.id}`;
    }
    return NextResponse.json({ company: { id, bookmarked: body.bookmarked } });
  }

  // Connection status: records who set it and when, and leaves a trail in the thread.
  if (typeof body.connect_status === 'string') {
    if (!CONNECT_STATUSES.includes(body.connect_status)) {
      return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
    }
    const touched = body.connect_status !== 'not_contacted' && body.connect_status !== 'not_interested';
    const rows = await sql`
      UPDATE crm_companies SET
        connect_status = ${body.connect_status},
        status_updated_by = ${dbUser.id},
        status_updated_at = NOW(),
        last_contacted_at = CASE WHEN ${touched} THEN NOW() ELSE last_contacted_at END,
        updated_at = NOW()
      WHERE id = ${id}
      RETURNING id, connect_status, status_updated_at, last_contacted_at`;
    if (!rows[0]) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    const name = displayName(dbUser);
    await sql`
      INSERT INTO crm_comments (company_id, author_id, author_name, kind, body)
      VALUES (${id}, ${dbUser.id}, ${name}, 'status', ${'Status set to ' + CONNECT_LABEL[body.connect_status]})`;
    return NextResponse.json({ company: { ...rows[0], status_updated_by_name: name } });
  }

  const listed = typeof body.listed === 'boolean' ? body.listed : null;
  const cities: string[] | null = Array.isArray(body.listed_cities)
    ? body.listed_cities.filter((c: unknown) => typeof c === 'string' && c.trim()).map((c: string) => c.trim().slice(0, 60)).slice(0, 40)
    : null;
  const stage = typeof body.stage === 'string' && STAGES.includes(body.stage) ? body.stage : null;
  const notes = typeof body.notes === 'string' ? body.notes.trim().slice(0, 2000) : null;

  // A company can only be listed once at least one city is chosen.
  if (listed === true && cities !== null && cities.length === 0) {
    return NextResponse.json({ error: 'Pick at least one city before listing' }, { status: 400 });
  }

  const rows = await sql`
    UPDATE crm_companies SET
      listed = COALESCE(${listed}, listed),
      listed_cities = COALESCE(${cities}::text[], listed_cities),
      stage = COALESCE(${stage}, stage),
      notes = COALESCE(${notes}, notes),
      updated_at = NOW()
    WHERE id = ${id}
    RETURNING id, listed, listed_cities, stage, notes`;
  if (!rows[0]) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  if (rows[0].listed && rows[0].listed_cities.length === 0) {
    await sql`UPDATE crm_companies SET listed = FALSE WHERE id = ${id}`;
    return NextResponse.json({ error: 'Pick at least one city before listing' }, { status: 400 });
  }
  return NextResponse.json({ company: rows[0] });
}

/** Admin-only: add a comment to a company. The author is always the signed-in admin. */
export async function POST(req: NextRequest) {
  const { error, dbUser } = await requireAdmin(req);
  if (error || !dbUser) return error!;

  const body = await req.json().catch(() => null);

  // Add a company by hand: it starts unlisted, so nothing shows publicly until it is listed.
  if (body?.action === 'create') {
    const clean = (v: unknown, n: number) => (typeof v === 'string' && v.trim() ? v.trim().slice(0, n) : null);
    const name = clean(body.name, 200);
    if (!name) return NextResponse.json({ error: 'A company name is required' }, { status: 400 });
    const persona = PERSONAS.includes(body.persona) ? body.persona : 'supplier';
    const section = clean(body.section, 80) ?? 'Other';
    const phone = clean(body.phone, 40);
    const website = clean(body.website, 300);
    const city = clean(body.city, 80);
    const state = clean(body.state, 80);
    const address = clean(body.address, 300);
    const categories = clean(body.categories, 300);
    const notes = clean(body.notes, 2000);
    const country = clean(body.country, 80) ?? 'India';
    const d2cFlag = body.d2c === true;
    const entityType = ENTITY_TYPES.includes(body.entity_type) ? body.entity_type : 'company';
    const externalId = `manual:${crypto.randomUUID()}`;
    const rows = await sql`
      INSERT INTO crm_companies (external_id, name, entity_type, country, d2c, persona, section, categories, city, state, address, phone, website, source, source_ref, notes)
      VALUES (${externalId}, ${name}, ${entityType}, ${country}, ${d2cFlag}, ${persona}, ${section}, ${categories}, ${city}, ${state}, ${address}, ${phone}, ${website},
              'web_research', ${'Added by ' + displayName(dbUser)}, ${notes})
      RETURNING id`.catch(() => null);
    if (!rows) return NextResponse.json({ error: 'Could not add the company' }, { status: 500 });
    return NextResponse.json({ ok: true });
  }

  const companyId = Number(body?.company_id);
  const text = typeof body?.body === 'string' ? body.body.trim().slice(0, 2000) : '';
  if (!Number.isInteger(companyId) || !text) {
    return NextResponse.json({ error: 'company_id and a comment are required' }, { status: 400 });
  }
  const exists = await sql`SELECT 1 FROM crm_companies WHERE id = ${companyId}`;
  if (!exists[0]) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  const rows = await sql`
    INSERT INTO crm_comments (company_id, author_id, author_name, kind, body)
    VALUES (${companyId}, ${dbUser.id}, ${displayName(dbUser)}, 'note', ${text})
    RETURNING id, author_id, author_name, kind, body, created_at`;
  return NextResponse.json({ comment: rows[0] });
}

/** Admin-only: delete one of your own comments (?comment=<id>). Status entries are a permanent trail. */
export async function DELETE(req: NextRequest) {
  const { error, dbUser } = await requireAdmin(req);
  if (error || !dbUser) return error!;

  const id = Number(new URL(req.url).searchParams.get('comment'));
  if (!Number.isInteger(id)) return NextResponse.json({ error: 'comment id required' }, { status: 400 });
  const rows = await sql`
    DELETE FROM crm_comments WHERE id = ${id} AND author_id = ${dbUser.id} AND kind = 'note' RETURNING id`;
  if (!rows[0]) return NextResponse.json({ error: 'You can only delete your own comments' }, { status: 403 });
  return NextResponse.json({ ok: true });
}

function fieldValue(v: unknown): string {
  if (v == null) return '';
  if (typeof v === 'string') return v;
  if (typeof v === 'object' && 'value' in (v as Record<string, unknown>)) {
    return String((v as Record<string, unknown>).value ?? '');
  }
  return String(v);
}

async function liveFromTwenty(searchParams: URLSearchParams) {
  const apiKey = process.env.TWENTY_API_KEY;
  if (!apiKey) return NextResponse.json({ error: 'TWENTY_API_KEY is not set on this server.' }, { status: 503 });

  const limit = String(Math.min(Math.max(Number(searchParams.get('limit')) || 25, 1), 50));
  const cursor = searchParams.get('cursor');
  const search = searchParams.get('q') ?? '';
  const url = new URL(`${TWENTY_BASE}/rest/companies`);
  url.searchParams.set('limit', limit);
  url.searchParams.set('depth', '0');
  if (cursor) url.searchParams.set('starting_after', cursor);
  if (search) url.searchParams.set('filter', `name[ilike]:%25${encodeURIComponent(search)}%25`);

  try {
    const upstream = await fetch(url, {
      headers: { Authorization: `Bearer ${apiKey}` },
      cache: 'no-store',
      signal: AbortSignal.timeout(20000),
    });
    if (!upstream.ok) return NextResponse.json({ error: `Twenty answered ${upstream.status}` }, { status: 502 });
    const json = await upstream.json();
    const companies = (json?.data?.companies ?? []).map((c: Record<string, unknown>) => ({
      id: c.id,
      name: c.name,
      categories: c.materialCategories ?? '',
      city: c.address && (c.address as Record<string, unknown>).addressCity,
      grade: fieldValue(c.supplierGrade),
      stage: fieldValue(c.pipelineStage) || 'UNGRADED',
    }));
    return NextResponse.json({ source: 'live', companies, pageInfo: json?.pageInfo ?? null });
  } catch {
    return NextResponse.json({ error: 'Could not reach Twenty CRM (timeout or network).' }, { status: 502 });
  }
}
