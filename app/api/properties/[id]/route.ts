import { NextRequest, NextResponse } from 'next/server';
import { getDbUser, sql } from '@/lib/db-user';
import { PROPERTY_TYPES, cleanText, cleanNum, cleanImages, cleanFeatures } from '@/lib/property-input';

const STATUSES = ['draft', 'active', 'sold', 'rented', 'inactive'];
// A non-admin can take their own listing down or mark it closed, but never publish it.
const LISTER_STATUSES = ['draft', 'sold', 'rented', 'inactive'];
const PRIVATE_FIELDS = ['owner_contact_name', 'owner_contact_phone', 'internal_notes', 'reviewed_by', 'reviewed_at'] as const;

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  // Public: never expose the lister's email or the private owner contact. Unpublished listings
  // are only visible to their lister and to admins.
  const rows = await sql`
    SELECT p.*, u.display_name AS owner_name
    FROM properties p
    JOIN users u ON u.id = p.owner_id
    WHERE p.id = ${params.id}
  `;
  const property = rows[0];
  if (!property) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  const viewer = await getDbUser(req).catch(() => null);
  const privileged = !!viewer && (viewer.id === property.owner_id || viewer.is_admin);
  if (property.status !== 'active' && !privileged) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }
  if (!privileged) for (const k of PRIVATE_FIELDS) delete property[k];
  return NextResponse.json({ property });
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const dbUser = await getDbUser(req);
  if (!dbUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const existing = await sql`SELECT owner_id, status FROM properties WHERE id = ${params.id}`;
  if (!existing[0]) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  // Admins can edit any listing (e.g. details collected from owners).
  if (existing[0].owner_id !== dbUser.id && !dbUser.is_admin) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: 'Invalid body' }, { status: 400 });

  const updates: Record<string, unknown> = {};
  let contentChanged = false;
  const set = (k: string, v: unknown, content = true) => { updates[k] = v; if (content) contentChanged = true; };

  if ('title' in body) { const t = cleanText(body.title, 200); if (!t) return NextResponse.json({ error: 'title cannot be empty' }, { status: 400 }); set('title', t); }
  if ('description' in body) set('description', cleanText(body.description, 4000));
  if ('property_type' in body) { if (!PROPERTY_TYPES.includes(body.property_type)) return NextResponse.json({ error: 'invalid property_type' }, { status: 400 }); set('property_type', body.property_type); }
  if ('listing_type' in body) { if (!['buy', 'rent'].includes(body.listing_type)) return NextResponse.json({ error: 'invalid listing_type' }, { status: 400 }); set('listing_type', body.listing_type); }
  if ('price' in body) { const p = cleanNum(body.price); if (!p) return NextResponse.json({ error: 'invalid price' }, { status: 400 }); set('price', p); }
  if ('city' in body) { const c = cleanText(body.city, 80); if (c) set('city', c); }
  if ('locality' in body) set('locality', cleanText(body.locality, 120));
  if ('bedrooms' in body) set('bedrooms', cleanNum(body.bedrooms));
  if ('bathrooms' in body) set('bathrooms', cleanNum(body.bathrooms));
  if ('area_sqft' in body) set('area_sqft', cleanNum(body.area_sqft));
  if ('images' in body) set('images', JSON.stringify(cleanImages(body.images)));
  if ('features' in body) set('features', JSON.stringify(cleanFeatures(body.features)));
  if ('owner_contact_name' in body) set('owner_contact_name', cleanText(body.owner_contact_name, 120), false);
  if ('owner_contact_phone' in body) set('owner_contact_phone', cleanText(body.owner_contact_phone, 30), false);
  if ('internal_notes' in body) set('internal_notes', cleanText(body.internal_notes, 2000), false);

  if ('status' in body) {
    if (!STATUSES.includes(body.status)) return NextResponse.json({ error: 'invalid status' }, { status: 400 });
    if (!dbUser.is_admin && !LISTER_STATUSES.includes(body.status)) {
      return NextResponse.json({ error: 'Only an admin can publish a listing' }, { status: 403 });
    }
    set('status', body.status, false);
    if (dbUser.is_admin && body.status === 'active') {
      set('reviewed_by', dbUser.id, false);
      updates.reviewed_at = new Date().toISOString();
    }
  } else if (contentChanged && !dbUser.is_admin && existing[0].status === 'active') {
    // A lister changing a live listing sends it back for review, so approved details can't be swapped silently.
    set('status', 'draft', false);
  }

  if (Object.keys(updates).length === 0) {
    return NextResponse.json({ error: 'No updatable fields provided' }, { status: 400 });
  }

  const setClauses = Object.keys(updates).map((key, i) => `${key} = $${i + 2}`).join(', ');
  const rows = await sql.query(
    `UPDATE properties SET ${setClauses}, updated_at = NOW() WHERE id = $1 RETURNING *`,
    [params.id, ...Object.values(updates)],
  );

  return NextResponse.json({ property: rows[0] });
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const dbUser = await getDbUser(req);
  if (!dbUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const existing = await sql`SELECT owner_id FROM properties WHERE id = ${params.id}`;
  if (!existing[0]) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  if (existing[0].owner_id !== dbUser.id && !dbUser.is_admin) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  await sql`DELETE FROM properties WHERE id = ${params.id}`;
  return NextResponse.json({ ok: true });
}
