'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useStackApp, useUser } from '@hexclave/next';
import { Package, MapPin, Phone } from 'lucide-react';
import StandardNavbar from '../components/StandardNavbar';

type OrderItem = {
  id: number;
  sku_id: number;
  quantity: number;
  price_at_purchase: string;
  sku_name?: string;
};

type Order = {
  id: number;
  total_amount: string;
  status: string;
  payment_status?: string;
  shipping_address?: string;
  created_at: string;
  order_items: OrderItem[];
  buyer_name?: string;
  buyer_phone?: string | null;
  can_update?: boolean;
};

const NEXT_ACTIONS: Record<string, { to: string; label: string; tone: string }[]> = {
  pending: [
    { to: 'confirmed', label: 'Confirm order', tone: 'bg-emerald-600 text-white hover:bg-emerald-700' },
    { to: 'cancelled', label: 'Decline', tone: 'text-red-600 hover:bg-red-50' },
  ],
  confirmed: [
    { to: 'fulfilled', label: 'Mark delivered', tone: 'bg-emerald-600 text-white hover:bg-emerald-700' },
    { to: 'cancelled', label: 'Cancel', tone: 'text-red-600 hover:bg-red-50' },
  ],
};

const statusClass = (status: string) => {
  if (status === 'fulfilled') return 'bg-emerald-50 text-emerald-700';
  if (status === 'confirmed') return 'bg-amber-100 text-amber-700';
  if (status === 'cancelled') return 'bg-red-50 text-red-700';
  return 'bg-black/5 text-[#6e6e73]';
};
const statusLabel = (s: string) => (s === 'fulfilled' ? 'delivered' : s);

export default function MyOrders() {
  const router = useRouter();
  const app = useStackApp();
  const user = useUser({ or: 'return-null' });
  const [tab, setTab] = useState<'mine' | 'fulfil'>('mine');
  const [canFulfil, setCanFulfil] = useState(false);
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<number | null>(null);

  useEffect(() => {
    if (user === null) router.replace('/login');
  }, [user, router]);

  useEffect(() => {
    if (!user) return;
    (async () => {
      try {
        const authHeaders = await app.getAuthHeaders();
        const me = await fetch('/api/user/me', { headers: authHeaders });
        if (me.ok) {
          const d = await me.json();
          const ok = !!d.is_admin || d.role === 'materials_supplier';
          setCanFulfil(ok);
          if (ok) setTab('fulfil'); // suppliers care about incoming orders first
        }
      } catch {
        // tabs simply stay buyer-only
      }
    })();
  }, [user?.id, app]);

  const load = useCallback(async () => {
    if (!user) return;
    setOrders(null);
    setError(null);
    try {
      const authHeaders = await app.getAuthHeaders();
      const res = await fetch(tab === 'fulfil' ? '/api/orders?as=supplier' : '/api/orders', { headers: authHeaders });
      if (!res.ok) throw new Error('Failed to load');
      setOrders((await res.json()).orders);
    } catch {
      setError('Could not load orders.');
    }
  }, [user?.id, app, tab]);

  useEffect(() => { void load(); }, [load]);

  const update = async (id: number, body: Record<string, string>) => {
    setBusy(id);
    setError(null);
    try {
      const authHeaders = await app.getAuthHeaders();
      const res = await fetch(`/api/orders/${id}`, {
        method: 'PATCH',
        headers: { ...authHeaders, 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.error || 'Could not update the order');
      setOrders((prev) => prev?.map((o) => (o.id === id ? { ...o, ...data.order } : o)) ?? null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not update the order');
    } finally {
      setBusy(null);
    }
  };

  if (!user) return null;
  const fulfilView = tab === 'fulfil';

  return (
    <div className="min-h-screen bg-[#f5f5f7]">
      <StandardNavbar />
      <main className="max-w-3xl mx-auto px-4 sm:px-6 pt-32 pb-16">
        <h1 className="text-3xl font-bold text-[#1d1d1f] mb-6">Orders</h1>

        {canFulfil && (
          <div className="inline-flex rounded-full bg-white border border-black/10 p-1 mb-6">
            {([['fulfil', 'Orders to fulfil'], ['mine', 'My purchases']] as const).map(([k, l]) => (
              <button
                key={k}
                onClick={() => setTab(k)}
                className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${tab === k ? 'bg-[#1d1d1f] text-white' : 'text-[#1d1d1f] hover:bg-black/5'}`}
              >
                {l}
              </button>
            ))}
          </div>
        )}

        {error && <p className="text-red-600 mb-4">{error}</p>}
        {orders === null && !error && <p className="text-[#86868b]">Loading...</p>}

        {orders?.length === 0 && (
          <div className="text-center py-16 bg-white rounded-2xl border border-black/5">
            <p className="text-[#86868b] mb-4">
              {fulfilView ? 'No orders for your products yet. They will appear here as buyers check out.' : "You haven't placed any orders yet."}
            </p>
            <Link href={fulfilView ? '/dashboard/materials' : '/materials'} className="text-emerald-600 font-semibold hover:underline">
              {fulfilView ? 'Manage your SKUs' : 'Browse materials'}
            </Link>
          </div>
        )}

        {orders && orders.length > 0 && (
          <div className="space-y-4">
            {orders.map((o) => {
              const actions = NEXT_ACTIONS[o.status] ?? [];
              const buyerCanCancel = !fulfilView && o.status === 'pending';
              return (
                <div key={o.id} className="bg-white rounded-2xl border border-black/5 p-5">
                  <div className="flex items-start justify-between mb-2 gap-3">
                    <div className="flex items-center gap-2 min-w-0">
                      <Package className="w-4 h-4 text-[#86868b] shrink-0" />
                      <h3 className="font-semibold text-[#1d1d1f]">Order #{o.id}</h3>
                    </div>
                    <span className={`shrink-0 text-xs font-medium px-2 py-1 rounded-full ${statusClass(o.status)}`}>{statusLabel(o.status)}</span>
                  </div>
                  <p className="text-sm text-[#86868b] mb-3">
                    {new Date(o.created_at).toLocaleDateString()}
                    {o.payment_status && ` · payment ${o.payment_status}`}
                  </p>

                  <ul className="text-sm text-[#1d1d1f] space-y-1 mb-3">
                    {o.order_items.map((i) => (
                      <li key={i.id} className="flex justify-between gap-3">
                        <span className="min-w-0 break-words">{i.sku_name ?? `Item #${i.sku_id}`} × {i.quantity}</span>
                        <span className="text-[#6e6e73] shrink-0">₹{(Number(i.price_at_purchase) * i.quantity).toLocaleString('en-IN')}</span>
                      </li>
                    ))}
                  </ul>

                  {fulfilView && (
                    <div className="rounded-xl bg-[#f5f5f7] p-3 mb-3 text-sm space-y-1">
                      <p className="font-medium text-[#1d1d1f]">{o.buyer_name}</p>
                      {o.buyer_phone && (
                        <a href={`tel:${o.buyer_phone}`} className="flex items-center gap-1.5 text-[#6e6e73] hover:text-emerald-700">
                          <Phone className="w-3.5 h-3.5" /> {o.buyer_phone}
                        </a>
                      )}
                      {o.shipping_address && (
                        <p className="flex items-start gap-1.5 text-[#6e6e73]">
                          <MapPin className="w-3.5 h-3.5 mt-0.5 shrink-0" /> <span className="break-words">{o.shipping_address}</span>
                        </p>
                      )}
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-3 flex-wrap">
                    <span className="text-lg font-bold text-[#1d1d1f]">₹{Number(o.total_amount).toLocaleString('en-IN')}</span>
                    <div className="flex items-center gap-2 flex-wrap">
                      {fulfilView && o.can_update === false && (
                        <span className="text-xs text-[#86868b]">Includes other suppliers' items, so our team will update this one.</span>
                      )}
                      {fulfilView && o.can_update !== false && actions.map((a) => (
                        <button key={a.to} disabled={busy === o.id} onClick={() => update(o.id, { status: a.to })} className={`px-4 py-1.5 rounded-full text-xs font-semibold disabled:opacity-50 transition-colors ${a.tone}`}>
                          {a.label}
                        </button>
                      ))}
                      {fulfilView && o.can_update !== false && o.status === 'fulfilled' && o.payment_status === 'unpaid' && (
                        <button disabled={busy === o.id} onClick={() => update(o.id, { payment_status: 'paid' })} className="px-4 py-1.5 rounded-full text-xs font-semibold bg-[#1d1d1f] text-white hover:bg-black disabled:opacity-50 transition-colors">
                          Mark payment received
                        </button>
                      )}
                      {buyerCanCancel && (
                        <button disabled={busy === o.id} onClick={() => update(o.id, { status: 'cancelled' })} className="px-4 py-1.5 rounded-full text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-50 transition-colors">
                          Cancel order
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
