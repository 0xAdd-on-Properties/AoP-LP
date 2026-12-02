import { NextRequest, NextResponse } from 'next/server';
import { getDbUser, sql } from '@/lib/db-user';
import { PROPERTY_TYPES, cleanText, cleanNum, cleanImages, cleanFeatures } from '@/lib/property-input';

const LISTER_ROLES = ['dealer_broker', 'property_owner', 'builder'];

// Columns that are safe to show anyone. owner_contact_*, internal_notes and review fields stay private.
const PUBLIC_COLUMNS = `id, owner_id, project_id, title, description, property_type, listing_type, status,
  price, city, locality, bedrooms, bathrooms, area_sqft, images, features, created_at, updated_at`;

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const mine = searchParams.get('mine') === 'true';
  const pending = searchParams.get('pending') === 'true';
  const city = searchParams.get('city');

  if (mine) {
    const dbUser = await getDbUser(req);
    if (!dbUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    // A lister sees all their own columns, including the private owner contact they entered.
    const rows = await sql`SELECT * FROM properties WHERE owner_id = ${dbUser.id} ORDER BY created_at DESC`;
    return NextResponse.json({ properties: rows });
  }

  // Admin review queue: listings waiting for approval, with who submitted them.
  if (pending) {
    const dbUser = await getDbUser(req);
    if (!dbUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    if (!dbUser.is_admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    const rows = await sql`
      SELECT p.*, COALESCE(u.display_name, split_part(u.email, '@', 1)) AS submitted_by
      FROM properties p JOIN users u ON u.id = p.owner_id
      WHERE p.status = 'draft' ORDER BY p.created_at ASC LIMIT 100`;
    return NextResponse.json({ properties: rows });
  }

  const rows = city
    ? await sql.query(`SELECT ${PUBLIC_COLUMNS} FROM properties WHERE status = 'active' AND UPPER(city) = UPPER($1) ORDER BY created_at DESC`, [city])
    : await sql.query(`SELECT ${PUBLIC_COLUMNS} FROM properties WHERE status = 'active' ORDER BY created_at DESC`);

  return NextResponse.json({ properties: rows });
}

export async function POST(req: NextRequest) {
  const dbUser = await getDbUser(req);
  if (!dbUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (!dbUser.is_admin && (!dbUser.role || !LISTER_ROLES.includes(dbUser.role))) {
    return NextResponse.json({ error: 'Only dealers/brokers, property owners and builders can list properties' }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: 'Invalid body' }, { status: 400 });

  const title = cleanText(body.title, 200);
  const price = cleanNum(body.price);
  if (!title || !PROPERTY_TYPES.includes(body.property_type) || !['buy', 'rent'].includes(body.listing_type) || !price) {
    return NextResponse.json({ error: 'title, a valid property type, listing type and price are required' }, { status: 400 });
  }

  // Admins publish straight away; everyone else's listing waits in the review queue.
  const status = dbUser.is_admin ? 'active' : 'draft';

  const rows = await sql`
    INSERT INTO properties (
      owner_id, project_id, title, description, property_type, listing_type, status,
      price, city, locality, bedrooms, bathrooms, area_sqft, images, features,
      owner_contact_name, owner_contact_phone, internal_notes
    ) VALUES (
      ${dbUser.id}, ${body.project_id ?? null}, ${title}, ${cleanText(body.description, 4000)}, ${body.property_type}, ${body.listing_type}, ${status},
      ${price}, ${cleanText(body.city, 80) ?? 'Visakhapatnam'}, ${cleanText(body.locality, 120)},
      ${cleanNum(body.bedrooms)}, ${cleanNum(body.bathrooms)}, ${cleanNum(body.area_sqft)},
      ${JSON.stringify(cleanImages(body.images))}, ${JSON.stringify(cleanFeatures(body.features))},
      ${cleanText(body.owner_contact_name, 120)}, ${cleanText(body.owner_contact_phone, 30)}, ${cleanText(body.internal_notes, 2000)}
    )
    RETURNING *
  `;

  return NextResponse.json({ property: rows[0] }, { status: 201 });
}
