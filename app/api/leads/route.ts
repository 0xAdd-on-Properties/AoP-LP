import { NextRequest, NextResponse } from 'next/server';
import { getDbUser, sql } from '@/lib/db-user';

const VALID_LEAD_TYPES = ['architect_inquiry', 'mortgage_inquiry', 'ecozone_inquiry', 'trade_enquiry', 'property_enquiry', 'provider_enquiry', 'general_enquiry', 'newsletter'];

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: 'Invalid body' }, { status: 400 });

  const { lead_type, name, email = null, phone = null, city = null, message = null, metadata = null } = body;

  if (!VALID_LEAD_TYPES.includes(lead_type) || !name) {
    return NextResponse.json({ error: 'lead_type and name are required' }, { status: 400 });
  }

  // Public endpoint: cap field sizes so it can't be used to stuff the table.
  const clip = (v: unknown, n: number) => (typeof v === 'string' ? v.trim().slice(0, n) || null : null);
  const rows = await sql`
    INSERT INTO service_leads (lead_type, name, email, phone, city, message, metadata)
    VALUES (${lead_type}, ${clip(name, 120)}, ${clip(email, 200)}, ${clip(phone, 30)}, ${clip(city, 80)}, ${clip(message, 1000)}, ${metadata ? JSON.stringify(metadata).slice(0, 2000) : null})
    RETURNING id
  `;

  return NextResponse.json({ ok: true, id: rows[0].id }, { status: 201 });
}

/** Admin-only: move a lead through new -> contacted -> converted / closed. */
export async function PATCH(req: NextRequest) {
  const dbUser = await getDbUser(req);
  if (!dbUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (!dbUser.is_admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const body = await req.json().catch(() => null);
  const id = Number(body?.id);
  if (!Number.isInteger(id) || !['new', 'contacted', 'converted', 'closed'].includes(body?.status)) {
    return NextResponse.json({ error: 'id and a valid status are required' }, { status: 400 });
  }
  const rows = await sql`UPDATE service_leads SET status = ${body.status} WHERE id = ${id} RETURNING id, status`;
  if (!rows[0]) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json({ lead: rows[0] });
}
