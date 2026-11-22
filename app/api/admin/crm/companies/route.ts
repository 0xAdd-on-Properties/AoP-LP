import { NextRequest, NextResponse } from 'next/server';
import { getDbUser, sql } from '@/lib/db-user';

export const maxDuration = 30;

const SERVICE_CATEGORIES = [
  'Architects',
  'Property Maintenance & Facility Management',
  'Civil Contractors',
  'Labour & Manpower Contractors',
];

const TWENTY_BASE = process.env.TWENTY_API_BASE_URL || 'http://127.0.0.1:9030';

function fieldValue(v: unknown): string {
  if (v == null) return '';
  if (typeof v === 'string') return v;
  if (typeof v === 'object' && 'value' in (v as Record<string, unknown>)) {
    return String((v as Record<string, unknown>).value ?? '');
  }
  return String(v);
}

export async function GET(req: NextRequest) {
  const dbUser = await getDbUser(req);
  if (!dbUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (!dbUser.is_admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const { searchParams } = new URL(req.url);
  // Twenty's REST API costs roughly 0.1-0.2s per record, so keep pages small.
  const limit = String(Math.min(Math.max(Number(searchParams.get('limit')) || 25, 1), 50));
  const cursor = searchParams.get('cursor');
  const search = searchParams.get('search') ?? '';
  const grade = searchParams.get('grade');
  const stage = searchParams.get('stage');

  // Twenty CRM lives on the RackNerd box (127.0.0.1:9030 behind an SSH tunnel), so it is
  // only reachable when that tunnel is up. When it isn't, serve our own supplier directory
  // so the admin can still see lists without SSH.
  const localFallback = async (reason: string) => {
    const rows = await sql`
      SELECT id, name, category, city, state, website, verified, claimed_by_sku_id, scope
      FROM supplier_directory
      WHERE (${search} = '' OR name ILIKE ${'%' + search + '%'})
      ORDER BY verified DESC, name ASC
      LIMIT 500`;
    const companies = rows
      .map((c: any) => {
        const stageValue = c.claimed_by_sku_id ? 'ONBOARDED' : c.verified ? 'VERIFIED' : 'UNGRADED';
        const persona = SERVICE_CATEGORIES.includes(c.category) ? 'service_provider' : 'materials_supplier';
        return {
          id: String(c.id),
          name: c.name,
          domain: c.website ? String(c.website).replace(/^https?:\/\//, '').replace(/\/.*$/, '') : '',
          categories: c.category,
          city: c.city ?? c.state ?? null,
          supplierGrade: '',
          pipelineStage: stageValue,
          gradeScore: null,
          persona,
        };
      })
      .filter((c: any) => !stage || c.pipelineStage === stage);
    return NextResponse.json({
      companies,
      pageInfo: { hasNextPage: false, endCursor: null },
      source: 'local',
      crmNote: reason,
    });
  };

  const apiKey = process.env.TWENTY_API_KEY;
  if (!apiKey) return localFallback('CRM is not configured on this server (TWENTY_API_KEY missing).');

  const filters: string[] = [];
  if (search) filters.push(`name[ilike]:%25${encodeURIComponent(search)}%25`);
  if (grade) filters.push(`supplierGrade[eq]:${encodeURIComponent(grade)}`);
  if (stage) filters.push(`pipelineStage[eq]:${encodeURIComponent(stage)}`);

  const url = new URL(`${TWENTY_BASE}/rest/companies`);
  url.searchParams.set('limit', limit);
  url.searchParams.set('depth', '0');
  if (cursor) url.searchParams.set('starting_after', cursor);
  if (filters.length === 1) {
    url.searchParams.set('filter', filters[0]);
  } else if (filters.length > 1) {
    url.searchParams.set('filter', `and(${filters.join(',')})`);
  }

  let upstream: Response;
  try {
    upstream = await fetch(url, {
      headers: { Authorization: `Bearer ${apiKey}` },
      cache: 'no-store',
      signal: AbortSignal.timeout(20000),
    });
  } catch (e) {
    const timedOut = e instanceof Error && (e.name === 'TimeoutError' || e.name === 'AbortError');
    return localFallback(
      timedOut
        ? 'Twenty CRM took longer than 20s to answer.'
        : 'Twenty CRM is not reachable from here.'
    );
  }

  if (!upstream.ok) {
    return localFallback(`Twenty CRM answered ${upstream.status}.`);
  }

  const json = await upstream.json();
  const companies = (json?.data?.companies ?? []).map((c: Record<string, unknown>) => ({
    id: c.id,
    name: c.name,
    domain: fieldValue(c.domainName && (c.domainName as Record<string, unknown>).primaryLinkUrl),
    categories: c.materialCategories ?? '',
    city: c.address && (c.address as Record<string, unknown>).addressCity,
    supplierGrade: fieldValue(c.supplierGrade),
    pipelineStage: fieldValue(c.pipelineStage) || 'UNGRADED',
    gradeScore: c.gradeScore ?? null,
    persona: 'materials_supplier',
  }));

  return NextResponse.json({
    source: 'crm',
    companies,
    pageInfo: json?.pageInfo ?? { hasNextPage: false, endCursor: null },
  });
}
