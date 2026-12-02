'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useStackApp } from '@hexclave/next';
import { Plus, X, ImageOff, Lock } from 'lucide-react';
import StandardNavbar from '../components/StandardNavbar';
import { SERVICE_CITIES } from '../../lib/service-options';

const PROPERTY_TYPES = ['villa', 'apartment', 'house', 'plot', 'commercial', 'builder_floor'];
const MAX_IMAGES = 8;

type FormState = {
  title: string;
  description: string;
  property_type: string;
  listing_type: string;
  price: string;
  city: string;
  locality: string;
  bedrooms: string;
  bathrooms: string;
  area_sqft: string;
  features: string;
  owner_contact_name: string;
  owner_contact_phone: string;
  internal_notes: string;
};

const EMPTY: FormState = {
  title: '', description: '', property_type: 'apartment', listing_type: 'buy', price: '',
  city: 'Visakhapatnam', locality: '', bedrooms: '', bathrooms: '', area_sqft: '', features: '',
  owner_contact_name: '', owner_contact_phone: '', internal_notes: '',
};

/** Create a listing, or edit one when `propertyId` is given. */
export default function PropertyForm({ propertyId }: { propertyId?: string }) {
  const router = useRouter();
  const app = useStackApp();
  const editing = !!propertyId;
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(editing);
  const [error, setError] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [form, setForm] = useState<FormState>(EMPTY);
  const [images, setImages] = useState<string[]>(['']);
  const [status, setStatus] = useState<string | null>(null);

  const update = (field: keyof FormState, value: string) => setForm((prev) => ({ ...prev, [field]: value }));

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const authHeaders = await app.getAuthHeaders();
        const me = await fetch('/api/user/me', { headers: authHeaders });
        if (me.ok && !cancelled) setIsAdmin(!!(await me.json()).is_admin);
        if (!propertyId) return;
        const res = await fetch(`/api/properties/${propertyId}`, { headers: authHeaders });
        if (!res.ok) throw new Error('Could not load this listing');
        const { property: p } = await res.json();
        if (cancelled) return;
        setStatus(p.status);
        setForm({
          title: p.title ?? '', description: p.description ?? '', property_type: p.property_type, listing_type: p.listing_type,
          price: String(Number(p.price) || ''), city: p.city ?? '', locality: p.locality ?? '',
          bedrooms: p.bedrooms ?? '', bathrooms: p.bathrooms ?? '', area_sqft: p.area_sqft ?? '',
          features: Array.isArray(p.features) ? p.features.join(', ') : '',
          owner_contact_name: p.owner_contact_name ?? '', owner_contact_phone: p.owner_contact_phone ?? '',
          internal_notes: p.internal_notes ?? '',
        } as FormState);
        setImages(Array.isArray(p.images) && p.images.length ? p.images : ['']);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : 'Could not load');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [app, propertyId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const authHeaders = await app.getAuthHeaders();
      const payload = {
        ...form,
        price: Number(form.price),
        bedrooms: form.bedrooms ? Number(form.bedrooms) : null,
        bathrooms: form.bathrooms ? Number(form.bathrooms) : null,
        area_sqft: form.area_sqft ? Number(form.area_sqft) : null,
        images: images.map((u) => u.trim()).filter(Boolean),
        features: form.features.split(',').map((f) => f.trim()).filter(Boolean),
      };
      const res = await fetch(editing ? `/api/properties/${propertyId}` : '/api/properties', {
        method: editing ? 'PATCH' : 'POST',
        headers: { ...authHeaders, 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error || 'Failed to save listing');
      }
      router.push('/dashboard/properties');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
      setSubmitting(false);
    }
  };

  const inputClass =
    'w-full bg-white border border-black/10 rounded-xl px-4 py-2.5 text-[#1d1d1f] focus:outline-none focus:ring-2 focus:ring-emerald-600/30';
  const labelClass = 'block text-sm font-medium text-[#1d1d1f] mb-1';

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f5f5f7]">
        <StandardNavbar />
        <main className="max-w-2xl mx-auto px-4 pt-32 text-[#86868b]">Loading...</main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f5f5f7]">
      <StandardNavbar />
      <main className="max-w-2xl mx-auto px-4 sm:px-6 pt-32 pb-16">
        <h1 className="text-3xl font-bold text-[#1d1d1f] mb-2">{editing ? 'Edit listing' : 'List a Property'}</h1>
        <p className="text-sm text-[#6e6e73] mb-8">
          {isAdmin
            ? 'As an admin, your listings go live immediately.'
            : editing && status === 'active'
              ? 'This listing is live. Changing its details sends it back to our team for a quick re-check before it shows again.'
              : 'Our team reviews every listing before it appears publicly. You can track its status under My Listings.'}
        </p>

        <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-black/5 p-6 space-y-5">
          <div>
            <label className={labelClass}>Title</label>
            <input required value={form.title} onChange={(e) => update('title', e.target.value)} className={inputClass} placeholder="e.g. 3 BHK Villa with Garden" />
          </div>

          <div>
            <label className={labelClass}>Description</label>
            <textarea value={form.description} onChange={(e) => update('description', e.target.value)} rows={3} className={inputClass} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="min-w-0">
              <label className={labelClass}>Property Type</label>
              <select value={form.property_type} onChange={(e) => update('property_type', e.target.value)} className={inputClass}>
                {PROPERTY_TYPES.map((t) => (<option key={t} value={t}>{t.replace('_', ' ')}</option>))}
              </select>
            </div>
            <div className="min-w-0">
              <label className={labelClass}>Listing Type</label>
              <select value={form.listing_type} onChange={(e) => update('listing_type', e.target.value)} className={inputClass}>
                <option value="buy">For sale</option>
                <option value="rent">For rent (price per month)</option>
              </select>
            </div>
          </div>

          <div>
            <label className={labelClass}>Price (₹)</label>
            <input required type="number" min="0" value={form.price} onChange={(e) => update('price', e.target.value)} className={inputClass} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="min-w-0">
              <label className={labelClass}>City</label>
              <input list="aop-cities" value={form.city} onChange={(e) => update('city', e.target.value)} className={inputClass} />
              <datalist id="aop-cities">{SERVICE_CITIES.map((c) => (<option key={c} value={c} />))}</datalist>
            </div>
            <div className="min-w-0">
              <label className={labelClass}>Locality</label>
              <input value={form.locality} onChange={(e) => update('locality', e.target.value)} className={inputClass} placeholder="e.g. MVP Colony" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="min-w-0">
              <label className={labelClass}>Bedrooms</label>
              <input type="number" min="0" value={form.bedrooms} onChange={(e) => update('bedrooms', e.target.value)} className={inputClass} />
            </div>
            <div className="min-w-0">
              <label className={labelClass}>Bathrooms</label>
              <input type="number" min="0" value={form.bathrooms} onChange={(e) => update('bathrooms', e.target.value)} className={inputClass} />
            </div>
            <div className="min-w-0">
              <label className={labelClass}>Area (sq ft)</label>
              <input type="number" min="0" value={form.area_sqft} onChange={(e) => update('area_sqft', e.target.value)} className={inputClass} />
            </div>
          </div>

          <div>
            <label className={labelClass}>Features</label>
            <input value={form.features} onChange={(e) => update('features', e.target.value)} className={inputClass} placeholder="Comma separated: Garden, Parking, Vastu compliant, Borewell" />
          </div>

          <div>
            <label className={labelClass}>Photos (image links, up to {MAX_IMAGES})</label>
            <div className="space-y-2">
              {images.map((url, i) => (
                <div key={i} className="flex items-center gap-2">
                  <div className="w-10 h-10 rounded-lg bg-[#f5f5f7] overflow-hidden shrink-0 flex items-center justify-center">
                    {/^https?:\/\//.test(url.trim()) ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={url.trim()} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <ImageOff className="w-4 h-4 text-[#86868b]" />
                    )}
                  </div>
                  <input
                    value={url}
                    onChange={(e) => setImages((prev) => prev.map((u, j) => (j === i ? e.target.value : u)))}
                    className={inputClass}
                    placeholder="https://..."
                  />
                  {images.length > 1 && (
                    <button type="button" onClick={() => setImages((prev) => prev.filter((_, j) => j !== i))} className="w-8 h-8 shrink-0 rounded-full flex items-center justify-center text-[#6e6e73] hover:bg-black/5" aria-label="Remove photo">
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
            {images.length < MAX_IMAGES && (
              <button type="button" onClick={() => setImages((prev) => [...prev, ''])} className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-emerald-700 hover:text-emerald-800">
                <Plus className="w-3.5 h-3.5" /> Add another photo
              </button>
            )}
            <p className="text-xs text-[#86868b] mt-1">First photo is the cover. Paste a direct link to each image.</p>
          </div>

          <div className="rounded-xl bg-[#f5f5f7] p-4 space-y-3">
            <p className="text-sm font-medium text-[#1d1d1f] flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5" /> Owner details (private)
            </p>
            <p className="text-xs text-[#6e6e73]">Only you and our admins can see this. It is never shown on the public listing.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input value={form.owner_contact_name} onChange={(e) => update('owner_contact_name', e.target.value)} className={inputClass} placeholder="Owner's name" />
              <input value={form.owner_contact_phone} onChange={(e) => update('owner_contact_phone', e.target.value)} className={inputClass} placeholder="Owner's phone" inputMode="tel" />
            </div>
            <textarea value={form.internal_notes} onChange={(e) => update('internal_notes', e.target.value)} rows={2} className={inputClass} placeholder="Notes for the team (negotiation room, documents, availability...)" />
          </div>

          {error && <p className="text-red-600 text-sm">{error}</p>}

          <button type="submit" disabled={submitting} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-3 rounded-full font-semibold disabled:opacity-50 transition-colors">
            {submitting ? 'Saving...' : editing ? 'Save changes' : isAdmin ? 'Publish Listing' : 'Submit for review'}
          </button>
        </form>
      </main>
    </div>
  );
}
