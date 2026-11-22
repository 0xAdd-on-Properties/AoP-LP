import { NextRequest, NextResponse } from 'next/server';
import { getDbUser, sql } from '@/lib/db-user';
import { SERVICE_TYPE_VALUES } from '@/lib/service-options';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const mine = searchParams.get('mine') === 'true';
  const quoted = searchParams.get('quoted') === 'true';
  const dbUser = await getDbUser(req);
  if (!dbUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  if (mine) {
    const rows = await sql`
      SELECT qr.*, (SELECT COUNT(*)::int FROM quotes q WHERE q.quotation_request_id = qr.id) AS quote_count
      FROM quotation_requests qr
      WHERE qr.requester_id = ${dbUser.id}
      ORDER BY qr.created_at DESC
    `;
    return NextResponse.json({ requests: rows });
  }

  // Everything below is for providers/builders only.
  if (!dbUser.is_admin && dbUser.role !== 'service_provider' && dbUser.role !== 'builder') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  if (quoted) {
    // The provider's own quote history: pending, accepted (active jobs), rejected, completed.
    const rows = await sql`
      SELECT qr.id, qr.title, qr.service_type, qr.city, qr.locality, qr.status AS request_status,
             qr.completed_at, q.id AS quote_id, q.amount, q.status AS quote_status, q.decided_at,
             u.display_name AS requester_name,
             CASE WHEN q.status = 'accepted' THEN u.email END AS requester_email,
             CASE WHEN q.status = 'accepted' THEN u.phone END AS requester_phone
      FROM quotes q
      JOIN quotation_requests qr ON qr.id = q.quotation_request_id
      JOIN users u ON u.id = qr.requester_id
      WHERE q.provider_id = ${dbUser.id}
      ORDER BY q.created_at DESC
    `;
    return NextResponse.json({ quotes: rows });
  }

  const conditions = [`qr.status IN ('open', 'quoted')`];
  const values: unknown[] = [];
  const city = searchParams.get('city');
  const serviceType = searchParams.get('service_type');
  if (city) {
    values.push(city);
    conditions.push(`qr.city = $${values.length}`);
  }
  if (serviceType && SERVICE_TYPE_VALUES.includes(serviceType)) {
    values.push(serviceType);
    conditions.push(`qr.service_type = $${values.length}`);
  }

  const rows = await sql.query(
    `SELECT qr.*, u.display_name AS requester_name
     FROM quotation_requests qr
     JOIN users u ON u.id = qr.requester_id
     WHERE ${conditions.join(' AND ')}
     ORDER BY qr.created_at DESC`,
    values,
  );
  return NextResponse.json({ requests: rows });
}

export async function POST(req: NextRequest) {
  const dbUser = await getDbUser(req);
  if (!dbUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: 'Invalid body' }, { status: 400 });

  const {
    service_type, title, description,
    budget_min = null, budget_max = null,
    city = 'Visakhapatnam', locality = null,
  } = body;

  if (!title || !SERVICE_TYPE_VALUES.includes(service_type)) {
    return NextResponse.json({ error: 'title and a valid service_type are required' }, { status: 400 });
  }

  const rows = await sql`
    INSERT INTO quotation_requests (
      requester_id, service_type, title, description, budget_min, budget_max, city, locality
    ) VALUES (
      ${dbUser.id}, ${service_type}, ${title}, ${description ?? null}, ${budget_min}, ${budget_max}, ${city}, ${locality}
    )
    RETURNING *
  `;

  return NextResponse.json({ request: rows[0] }, { status: 201 });
}
