'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useStackApp, useUser } from '@hexclave/next';
import { Plus, MapPin, Briefcase, ChevronDown, ChevronUp, CheckCircle2, Phone, Mail } from 'lucide-react';
import StandardNavbar from '../components/StandardNavbar';
import { serviceTypeLabel } from '../../lib/service-options';

type QuoteRequest = {
  id: number;
  service_type: string;
  title: string;
  status: string;
  city: string;
  locality: string | null;
  budget_min: string | null;
  budget_max: string | null;
  quote_count: number;
};

type Quote = {
  id: number;
  amount: string;
  message: string | null;
  status: string;
  provider_name: string | null;
  provider_email: string | null;
  provider_phone: string | null;
};

const STATUS_STYLE: Record<string, string> = {
  open: 'bg-black/5 text-[#6e6e73]',
  quoted: 'bg-amber-100 text-amber-700',
  accepted: 'bg-emerald-50 text-emerald-700',
  completed: 'bg-blue-50 text-blue-700',
  cancelled: 'bg-red-50 text-red-700',
};

function RequestCard({ request, onChanged }: { request: QuoteRequest; onChanged: () => void }) {
  const app = useStackApp();
  const [expanded, setExpanded] = useState(false);
  const [quotes, setQuotes] = useState<Quote[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadQuotes = async () => {
    try {
      const authHeaders = await app.getAuthHeaders();
      const res = await fetch(`/api/quotation-requests/${request.id}/quotes`, { headers: authHeaders });
      const data = await res.json();
      setQuotes(data.quotes ?? []);
    } catch {
      setError('Could not load quotes.');
    }
  };

  const toggle = async () => {
    const next = !expanded;
    setExpanded(next);
    if (next && quotes === null) await loadQuotes();
  };

  const act = async (body: Record<string, unknown>) => {
    setBusy(true);
    setError(null);
    try {
      const authHeaders = await app.getAuthHeaders();
      const res = await fetch(`/api/quotation-requests/${request.id}/quotes`, {
        method: 'PATCH',
        headers: { ...authHeaders, 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error || 'Something went wrong');
      }
      await loadQuotes();
      onChanged();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong');
    } finally {
      setBusy(false);
    }
  };

  const canAccept = request.status === 'open' || request.status === 'quoted';

  return (
    <div className="min-w-0 bg-white rounded-2xl border border-black/5 overflow-hidden">
      <button onClick={toggle} className="w-full text-left p-5">
        <div className="flex items-start justify-between gap-3 mb-2">
          <h3 className="min-w-0 font-semibold text-[#1d1d1f]">{request.title}</h3>
          <span className={`shrink-0 text-xs font-medium px-2 py-1 rounded-full capitalize ${STATUS_STYLE[request.status] ?? STATUS_STYLE.open}`}>
            {request.status}
          </span>
        </div>
        <div className="flex items-center text-[#86868b] text-sm mb-1">
          <Briefcase className="w-3.5 h-3.5 mr-1 shrink-0" />
          {serviceTypeLabel(request.service_type)}
        </div>
        <div className="flex items-center text-[#86868b] text-sm mb-3">
          <MapPin className="w-3.5 h-3.5 mr-1 shrink-0" />
          {request.locality ? `${request.locality}, ` : ''}
          {request.city}
        </div>
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm text-[#1d1d1f]">
            {request.budget_min || request.budget_max
              ? `Budget: ₹${request.budget_min ?? '?'} – ₹${request.budget_max ?? '?'}`
              : 'No budget set'}
          </p>
          <span className="flex items-center gap-1 text-sm font-medium text-emerald-700 shrink-0">
            {request.quote_count} {request.quote_count === 1 ? 'quote' : 'quotes'}
            {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </span>
        </div>
      </button>

      {expanded && (
        <div className="border-t border-black/5 bg-[#f5f5f7] p-5 space-y-3">
          {quotes === null && !error && <p className="text-sm text-[#86868b]">Loading quotes...</p>}
          {quotes?.length === 0 && (
            <p className="text-sm text-[#86868b]">No quotes yet. Providers in your city will see this request.</p>
          )}
          {quotes?.map((q) => (
            <div key={q.id} className="bg-white rounded-xl border border-black/5 p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold text-[#1d1d1f] truncate">{q.provider_name || 'Provider'}</p>
                  <p className="text-lg font-bold text-emerald-700">₹{Number(q.amount).toLocaleString('en-IN')}</p>
                </div>
                {q.status === 'accepted' ? (
                  <span className="shrink-0 flex items-center gap-1 text-xs font-medium text-emerald-700">
                    <CheckCircle2 className="w-4 h-4" /> Accepted
                  </span>
                ) : q.status === 'rejected' ? (
                  <span className="shrink-0 text-xs font-medium text-[#86868b]">Not selected</span>
                ) : canAccept ? (
                  <button
                    disabled={busy}
                    onClick={() => act({ action: 'accept', quote_id: q.id })}
                    className="shrink-0 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white px-4 py-2 rounded-full text-sm font-semibold transition-colors"
                  >
                    Accept
                  </button>
                ) : null}
              </div>
              {q.message && <p className="text-sm text-[#6e6e73] mt-2 leading-relaxed">{q.message}</p>}
              {q.status === 'accepted' && (q.provider_email || q.provider_phone) && (
                <div className="mt-3 pt-3 border-t border-black/5 flex flex-wrap gap-x-5 gap-y-1 text-sm text-[#1d1d1f]">
                  {q.provider_phone && (
                    <a href={`tel:${q.provider_phone}`} className="flex items-center gap-1.5 hover:text-emerald-700">
                      <Phone className="w-3.5 h-3.5" /> {q.provider_phone}
                    </a>
                  )}
                  {q.provider_email && (
                    <a href={`mailto:${q.provider_email}`} className="flex items-center gap-1.5 hover:text-emerald-700">
                      <Mail className="w-3.5 h-3.5" /> {q.provider_email}
                    </a>
                  )}
                </div>
              )}
            </div>
          ))}

          {request.status === 'accepted' && (
            <button
              disabled={busy}
              onClick={() => act({ action: 'complete' })}
              className="w-full border border-emerald-600 text-emerald-700 hover:bg-emerald-50 disabled:opacity-50 py-2.5 rounded-full text-sm font-semibold transition-colors"
            >
              Mark job completed
            </button>
          )}
          {error && <p className="text-sm text-red-600">{error}</p>}
        </div>
      )}
    </div>
  );
}

export default function MyQuoteRequests() {
  const app = useStackApp();
  const user = useUser({ or: 'return-null' });
  const [requests, setRequests] = useState<QuoteRequest[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const load = async () => {
      if (!user) return;
      try {
        const authHeaders = await app.getAuthHeaders();
        const res = await fetch('/api/quotation-requests?mine=true', { headers: authHeaders });
        if (!res.ok) throw new Error('Failed to load');
        const data = await res.json();
        setRequests(data.requests);
      } catch {
        setError('Could not load your requests.');
      }
    };
    void load();
  }, [user?.id, app, reloadKey]);

  return (
    <div className="min-h-screen bg-[#f5f5f7]">
      <StandardNavbar />
      <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-32 pb-16">
        <div className="flex items-center justify-between mb-8">
          <div className="min-w-0">
            <h1 className="text-3xl font-bold text-[#1d1d1f]">My Quote Requests</h1>
            <p className="text-[#6e6e73] mt-1">Jobs you've posted — review quotes, accept one, and track it to completion</p>
          </div>
          <Link
            href="/get-a-quote"
            className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-full font-semibold transition-colors shrink-0"
          >
            <Plus className="w-4 h-4" />
            New Request
          </Link>
        </div>

        {error && <p className="text-red-600">{error}</p>}
        {requests === null && !error && <p className="text-[#86868b]">Loading...</p>}

        {requests?.length === 0 && (
          <div className="text-center py-16 bg-white rounded-2xl border border-black/5">
            <p className="text-[#86868b] mb-4">You haven't requested any quotes yet.</p>
            <Link href="/get-a-quote" className="text-emerald-600 font-semibold hover:underline">
              Get your first quote
            </Link>
          </div>
        )}

        {requests && requests.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
            {requests.map((r) => (
              <RequestCard key={r.id} request={r} onChanged={() => setReloadKey((k) => k + 1)} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
