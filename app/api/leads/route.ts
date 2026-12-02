import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@/lib/db-user';

const VALID_LEAD_TYPES = ['architect_inquiry', 'mortgage_inquiry', 'ecozone_inquiry', 'trade_enquiry', 'property_enquiry', 'provider_enquiry'];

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
