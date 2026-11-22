import { NextRequest, NextResponse } from 'next/server';
import { getDbUser, sql } from '@/lib/db-user';

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const dbUser = await getDbUser(req);
  if (!dbUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const requestRow = await sql`SELECT requester_id FROM quotation_requests WHERE id = ${params.id}`;
  if (!requestRow[0]) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  // Only the requester (sees all quotes) or a provider (sees just their own) can view.
  // Provider contact details are only revealed once their quote is accepted.
  const rows = requestRow[0].requester_id === dbUser.id
    ? await sql`
        SELECT q.id, q.amount, q.message, q.status, q.created_at, u.display_name AS provider_name,
               CASE WHEN q.status = 'accepted' THEN u.email END AS provider_email,
               CASE WHEN q.status = 'accepted' THEN u.phone END AS provider_phone
        FROM quotes q
        JOIN users u ON u.id = q.provider_id
        WHERE q.quotation_request_id = ${params.id} ORDER BY q.created_at ASC
      `
    : await sql`
        SELECT * FROM quotes WHERE quotation_request_id = ${params.id} AND provider_id = ${dbUser.id}
      `;

  return NextResponse.json({ quotes: rows });
}

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const dbUser = await getDbUser(req);
  if (!dbUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (!dbUser.is_admin && dbUser.role !== 'service_provider' && dbUser.role !== 'builder') {
    return NextResponse.json({ error: 'Only service providers and builders can submit quotes' }, { status: 403 });
  }

  const requestRow = await sql`SELECT status, requester_id FROM quotation_requests WHERE id = ${params.id}`;
  if (!requestRow[0]) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  if (requestRow[0].requester_id === dbUser.id) {
    return NextResponse.json({ error: "You can't quote on your own request" }, { status: 400 });
  }
  if (requestRow[0].status !== 'open' && requestRow[0].status !== 'quoted') {
    return NextResponse.json({ error: 'This request is no longer accepting quotes' }, { status: 409 });
  }

  const body = await req.json().catch(() => null);
  const amount = body?.amount;
  if (!amount || Number(amount) <= 0) {
    return NextResponse.json({ error: 'A positive amount is required' }, { status: 400 });
  }

  const rows = await sql`
    INSERT INTO quotes (quotation_request_id, provider_id, amount, message)
    VALUES (${params.id}, ${dbUser.id}, ${amount}, ${body.message ?? null})
    ON CONFLICT (quotation_request_id, provider_id)
      DO UPDATE SET amount = EXCLUDED.amount, message = EXCLUDED.message
    RETURNING *
  `;

  await sql`UPDATE quotation_requests SET status = 'quoted', updated_at = NOW() WHERE id = ${params.id} AND status = 'open'`;

  return NextResponse.json({ quote: rows[0] }, { status: 201 });
}

// Requester-only: accept one quote (closes the loop) or mark an accepted job completed.
export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const dbUser = await getDbUser(req);
  if (!dbUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const requestRow = await sql`SELECT requester_id, status FROM quotation_requests WHERE id = ${params.id}`;
  if (!requestRow[0]) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  if (requestRow[0].requester_id !== dbUser.id) {
    return NextResponse.json({ error: 'Only the person who posted this request can do that' }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const status = requestRow[0].status;

  if (body?.action === 'accept') {
    if (status !== 'open' && status !== 'quoted') {
      return NextResponse.json({ error: 'This request already has an accepted quote' }, { status: 409 });
    }
    const target = await sql`
      SELECT id FROM quotes WHERE id = ${body.quote_id} AND quotation_request_id = ${params.id}
    `;
    if (!target[0]) return NextResponse.json({ error: 'Quote not found on this request' }, { status: 404 });

    await sql`UPDATE quotes SET status = 'accepted', decided_at = NOW() WHERE id = ${body.quote_id}`;
    await sql`
      UPDATE quotes SET status = 'rejected', decided_at = NOW()
      WHERE quotation_request_id = ${params.id} AND id <> ${body.quote_id} AND status = 'pending'
    `;
    await sql`
      UPDATE quotation_requests
      SET status = 'accepted', accepted_quote_id = ${body.quote_id}, updated_at = NOW()
      WHERE id = ${params.id}
    `;
    return NextResponse.json({ ok: true, status: 'accepted' });
  }

  if (body?.action === 'complete') {
    if (status !== 'accepted') {
      return NextResponse.json({ error: 'Only an accepted job can be marked completed' }, { status: 409 });
    }
    await sql`
      UPDATE quotation_requests SET status = 'completed', completed_at = NOW(), updated_at = NOW()
      WHERE id = ${params.id}
    `;
    return NextResponse.json({ ok: true, status: 'completed' });
  }

  return NextResponse.json({ error: "action must be 'accept' or 'complete'" }, { status: 400 });
}
