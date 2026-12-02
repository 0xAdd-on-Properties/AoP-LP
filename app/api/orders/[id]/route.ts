import { NextRequest, NextResponse } from 'next/server';
import { getDbUser, sql } from '@/lib/db-user';

// pending -> confirmed -> fulfilled, and cancellable until fulfilled. Fulfilled/cancelled are final.
const NEXT: Record<string, string[]> = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['fulfilled', 'cancelled'],
  fulfilled: [],
  cancelled: [],
};

async function supplierRelation(orderId: string, userId: number) {
  const items = await sql`
    SELECT s.supplier_id FROM order_items oi JOIN skus s ON s.id = oi.sku_id WHERE oi.order_id = ${orderId}`;
  const mine = items.filter((i) => i.supplier_id === userId).length;
  return { hasMine: mine > 0, allMine: items.length > 0 && mine === items.length };
}

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const dbUser = await getDbUser(req);
  if (!dbUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const orders = await sql`SELECT * FROM orders WHERE id = ${params.id}`;
  if (!orders[0]) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  if (orders[0].buyer_id !== dbUser.id && !dbUser.is_admin) {
    const rel = await supplierRelation(params.id, dbUser.id);
    if (!rel.hasMine) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const items = await sql`
    SELECT oi.*, s.name AS sku_name
    FROM order_items oi
    JOIN skus s ON s.id = oi.sku_id
    WHERE oi.order_id = ${params.id}
  `;

  return NextResponse.json({ order: { ...orders[0], order_items: items } });
}

/**
 * Update an order's status or payment.
 *  - The buyer can cancel their own order while it is still pending.
 *  - A supplier can move an order forward only when every item in it is theirs.
 *  - An admin can update any order, and is the only one who can mark a refund.
 */
export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const dbUser = await getDbUser(req);
  if (!dbUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const orders = await sql`SELECT id, buyer_id, status, payment_status FROM orders WHERE id = ${params.id}`;
  const order = orders[0];
  if (!order) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: 'Invalid body' }, { status: 400 });

  const isBuyer = order.buyer_id === dbUser.id;
  const rel = await supplierRelation(params.id, dbUser.id);
  const isSupplier = rel.allMine;
  if (!dbUser.is_admin && !isBuyer && !isSupplier) {
    return NextResponse.json({ error: rel.hasMine ? 'This order includes other suppliers\' items; please contact support to update it' : 'Forbidden' }, { status: 403 });
  }

  let status: string | null = null;
  if (typeof body.status === 'string') {
    if (!(body.status in NEXT)) return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
    if (!NEXT[order.status]?.includes(body.status)) {
      return NextResponse.json({ error: `An order that is ${order.status} cannot become ${body.status}` }, { status: 409 });
    }
    // A buyer may only cancel, and only before the supplier has confirmed it.
    if (!dbUser.is_admin && !isSupplier && !(isBuyer && body.status === 'cancelled' && order.status === 'pending')) {
      return NextResponse.json({ error: 'You can only cancel an order that is still pending' }, { status: 403 });
    }
    status = body.status;
  }

  let payment: string | null = null;
  if (typeof body.payment_status === 'string') {
    if (!['unpaid', 'paid', 'refunded'].includes(body.payment_status)) {
      return NextResponse.json({ error: 'Invalid payment status' }, { status: 400 });
    }
    if (body.payment_status === 'refunded' && !dbUser.is_admin) {
      return NextResponse.json({ error: 'Only an admin can record a refund' }, { status: 403 });
    }
    if (!dbUser.is_admin && !isSupplier) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    payment = body.payment_status;
  }

  if (!status && !payment) return NextResponse.json({ error: 'Nothing to update' }, { status: 400 });

  const rows = await sql`
    UPDATE orders SET status = COALESCE(${status}, status), payment_status = COALESCE(${payment}, payment_status)
    WHERE id = ${params.id} RETURNING id, status, payment_status`;
  return NextResponse.json({ order: rows[0] });
}
