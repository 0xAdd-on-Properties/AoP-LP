// Admin-only "view as persona" state. Purely a UI convenience: admins keep full
// API access whatever persona they are viewing as, so this never touches the DB.

export type Persona = {
  id: string;
  label: string;
  landing: string;
  links: { label: string; href: string }[];
};

export const PERSONAS: Persona[] = [
  {
    id: 'general_user',
    label: 'General User',
    landing: '/',
    links: [
      { label: 'Browse properties', href: '/aop' },
      { label: 'Get a quote', href: '/get-a-quote' },
      { label: 'Hire skilled trades', href: '/services' },
      { label: 'My quote requests', href: '/dashboard/quotes' },
    ],
  },
  {
    id: 'property_owner',
    label: 'Property Owner',
    landing: '/dashboard/properties',
    links: [
      { label: 'List a property', href: '/dashboard/properties/new' },
      { label: 'My listings', href: '/dashboard/properties' },
      { label: 'Post a job / get a quote', href: '/get-a-quote' },
      { label: 'My quote requests', href: '/dashboard/quotes' },
    ],
  },
  {
    id: 'dealer_broker',
    label: 'Dealer / Broker',
    landing: '/dashboard/properties',
    links: [
      { label: 'List a property', href: '/dashboard/properties/new' },
      { label: 'My listings', href: '/dashboard/properties' },
    ],
  },
  {
    id: 'builder',
    label: 'Builder',
    landing: '/dashboard/projects',
    links: [
      { label: 'My projects', href: '/dashboard/projects' },
      { label: 'Find jobs to quote', href: '/dashboard/provider-quotes' },
      { label: 'Provider profile', href: '/dashboard/provider-profile' },
    ],
  },
  {
    id: 'materials_supplier',
    label: 'Materials Supplier',
    landing: '/dashboard/materials',
    links: [
      { label: 'Add a SKU', href: '/dashboard/materials/new' },
      { label: 'My SKUs', href: '/dashboard/materials' },
      { label: 'My orders', href: '/dashboard/orders' },
    ],
  },
  {
    id: 'service_provider',
    label: 'Service Provider',
    landing: '/dashboard/provider-profile',
    links: [
      { label: 'Find jobs to quote', href: '/dashboard/provider-quotes' },
      { label: 'Provider profile', href: '/dashboard/provider-profile' },
    ],
  },
  {
    id: 'investor',
    label: 'Investor',
    landing: '/',
    links: [{ label: 'Browse properties', href: '/aop' }],
  },
];

const KEY = 'adminViewAs';
const EVENT = 'admin-view-as-change';

export function getViewAs(): string | null {
  try {
    return window.localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export function setViewAs(id: string | null): void {
  try {
    if (id) window.localStorage.setItem(KEY, id);
    else window.localStorage.removeItem(KEY);
  } catch {
    // storage unavailable: the switcher just won't persist
  }
  window.dispatchEvent(new Event(EVENT));
}

export function subscribeViewAs(cb: () => void): () => void {
  window.addEventListener(EVENT, cb);
  window.addEventListener('storage', cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener('storage', cb);
  };
}

export function personaLabel(id: string | null): string | null {
  return PERSONAS.find((p) => p.id === id)?.label ?? null;
}
