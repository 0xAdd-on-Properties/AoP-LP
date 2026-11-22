import { NextRequest, NextResponse } from 'next/server';
import { getDbUser, sql } from '@/lib/db-user';

export const maxDuration = 30;

const TWENTY_BASE = process.env.TWENTY_API_BASE_URL || 'http://127.0.0.1:9030';

const SOURCES = ['laya_dataset', 'google_maps', 'web_research'];
const PERSONAS = ['supplier', 'architect', 'contractor', 'maintenance', 'labour'];
const STAGES = ['UNGRADED', 'CONTACTED', 'VERIFIED', 'ONBOARDED'];

const COLUMNS = `id, name, persona, section, categories, city, state, address, phone, website, maps_url,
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
  const { error } = await requireAdmin(req);
  if (error) return error;

  const { searchParams } = new URL(req.url);
  if (searchParams.get('live') === '1') return liveFromTwenty(searchParams);

  const q = (searchParams.get('q') ?? '').trim().slice(0, 100);
  const section = searchParams.get('section');
  const city = searchParams.get('city');
  const source = searchParams.get('source');
  const persona = searchParams.get('persona');
  const stage = searchParams.get('stage');
  const listed = searchParams.get('listed');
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
  const whereBase = base.length ? `WHERE ${base.join(' AND ')}` : '';
  const baseParamCount = vals.length; // params used by the filters above (section comes next)
  const whereList = section
    ? `${whereBase ? whereBase + ' AND' : 'WHERE'} section = ${add(section)}`
    : whereBase;

  const [rows, totalRows, sections, sources, personas, cities] = await Promise.all([
    sql.query(`SELECT ${COLUMNS} FROM crm_companies ${whereList}
               ORDER BY listed DESC, (rating IS NULL), rating DESC NULLS LAST, review_count DESC NULLS LAST, name ASC
               LIMIT ${limit} OFFSET ${offset}`, vals),
    sql.query(`SELECT COUNT(*)::int AS n FROM crm_companies ${whereList}`, vals),
    // Section counts respect every filter except the section itself.
    sql.query(`SELECT section, COUNT(*)::int AS n FROM crm_companies ${whereBase}
               GROUP BY section ORDER BY n DESC`, vals.slice(0, baseParamCount)),
    sql`SELECT source, COUNT(*)::int AS n FROM crm_companies GROUP BY source ORDER BY n DESC`,
    sql`SELECT persona, COUNT(*)::int AS n FROM crm_companies GROUP BY persona ORDER BY n DESC`,
    sql`SELECT city, COUNT(*)::int AS n FROM crm_companies WHERE city IS NOT NULL
        GROUP BY city ORDER BY n DESC LIMIT 40`,
  ]);

  return NextResponse.json({
    source: 'db',
    companies: rows,
    total: totalRows[0]?.n ?? 0,
    facets: { sections, sources, personas, cities },
  });
}

/** Admin-only: list/unlist a company, choose the cities it is listed in, set stage or notes. */
export async function PATCH(req: NextRequest) {
  const { error } = await requireAdmin(req);
  if (error) return error;

  const body = await req.json().catch(() => null);
  const id = Number(body?.id);
  if (!body || !Number.isInteger(id)) return NextResponse.json({ error: 'id required' }, { status: 400 });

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
