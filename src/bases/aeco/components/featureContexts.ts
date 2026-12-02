// For each technology card: what someone who wants it can do next, and how someone who provides it
// can join the platform. Every route and role here already exists.

export type Action = { text: string; go?: string; enquire?: string };

export type ProviderRole = 'materials_supplier' | 'service_provider' | 'builder' | 'dealer_broker';

export type FeatureContext = {
  /** Someone who wants this. */
  seeker: { headline: string; primary: Action; secondary?: Action };
  /** Someone who provides this. Either joins with a role, or talks to us (for features still in development). */
  provider: { headline: string; text: string; role?: ProviderRole; joinLabel: string; enquire?: string };
  /** The feature is still in development: actions become waitlist requests. */
  preview?: boolean;
};

export const ROLE_LABEL: Record<ProviderRole, string> = {
  materials_supplier: 'materials supplier',
  service_provider: 'service provider',
  builder: 'builder',
  dealer_broker: 'agent or owner',
};

export const ROLE_DASHBOARD: Record<ProviderRole, string> = {
  materials_supplier: '/dashboard/materials',
  service_provider: '/dashboard/provider-profile',
  builder: '/dashboard/projects',
  dealer_broker: '/dashboard/properties',
};

const installer = (what: string): FeatureContext['provider'] => ({
  headline: `Do ${what}? Get jobs from people who need it`,
  text: 'Create a free provider profile with your trades and cities. You are matched with real requests and quote on the ones you want.',
  role: 'service_provider',
  joinLabel: 'Join as a service provider',
});

export const FEATURE_CONTEXTS: Record<string, FeatureContext> = {
  'Property Search': {
    seeker: { headline: 'Find a home that fits', primary: { text: 'Browse properties', go: '/buy' }, secondary: { text: 'Help me find one', enquire: 'Property search help' } },
    provider: {
      headline: 'Have properties to sell or rent?',
      text: 'List them on AddonProp. Our team verifies every listing with the owner before it goes live, then sends you serious enquiries.',
      role: 'dealer_broker',
      joinLabel: 'List properties',
    },
  },
  'Drone Tech': {
    seeker: { headline: 'Survey a plot or monitor a build', primary: { text: 'Request a drone survey', enquire: 'Drone survey request' }, secondary: { text: 'Post a job', go: '/get-a-quote' } },
    provider: installer('drone surveys'),
  },
  'Sustainable Materials': {
    seeker: { headline: 'Build with better materials', primary: { text: 'Shop materials', go: '/materials' }, secondary: { text: 'Ask for a bulk quote', enquire: 'Bulk materials quote' } },
    provider: {
      headline: 'Make or sell building materials?',
      text: 'List your SKUs, set prices and stock, and receive orders with delivery details. Verified suppliers get priority placement.',
      role: 'materials_supplier',
      joinLabel: 'Sell your materials',
    },
  },
  'Sustainable Furnishings': {
    seeker: { headline: 'Furnish responsibly', primary: { text: 'Browse furnishings', go: '/furnishings-marketplace' }, secondary: { text: 'Custom interiors quote', enquire: 'Custom interiors quote' } },
    provider: {
      headline: 'Craft or sell furniture and decor?',
      text: 'Put your pieces in front of buyers who care where things come from. List products and manage orders from one dashboard.',
      role: 'materials_supplier',
      joinLabel: 'Sell your furnishings',
    },
  },
  'Vastu-Optimized Design': {
    seeker: { headline: 'Design a home that feels right', primary: { text: 'Find an architect', go: '/architects' }, secondary: { text: 'Talk to us about Vastu', enquire: 'Vastu consultation' } },
    provider: {
      headline: 'Are you an architect or Vastu consultant?',
      text: 'Join our architect network. We list firms city by city after speaking with them, and route design enquiries to you.',
      role: 'service_provider',
      joinLabel: 'Join as an architect',
    },
  },
  'Renewable Energy Systems': {
    seeker: { headline: 'Cut your power bill', primary: { text: 'Get a solar quote', enquire: 'Solar and renewable energy quote' }, secondary: { text: 'Browse energy systems', go: '/sustainable-systems-marketplace' } },
    provider: installer('solar or renewable installs'),
  },
  'Hydro & Aquaponics': {
    seeker: { headline: 'Grow food and save water', primary: { text: 'Request a design', enquire: 'Aquaponics and water systems quote' }, secondary: { text: 'Browse water systems', go: '/sustainable-systems-marketplace' } },
    provider: installer('water or aquaponics systems'),
  },
  'Carbon Sink Creation': {
    seeker: { headline: 'Make your land carbon-positive', primary: { text: 'Plan my land', enquire: 'Carbon sink planning' }, secondary: { text: 'See our ecozones', go: '/ecozones' } },
    provider: installer('plantation, soil or restoration work'),
  },
  'Waste to Resource': {
    seeker: { headline: 'Turn waste into resources', primary: { text: 'Get a waste plan', enquire: 'Waste-to-resource plan' }, secondary: { text: 'Browse systems', go: '/sustainable-systems-marketplace' } },
    provider: installer('waste, compost or biogas systems'),
  },
  'Asset Tokenization': {
    preview: true,
    seeker: { headline: 'Fractional ownership is coming', primary: { text: 'Join the waitlist', enquire: 'Join the waitlist: Property tokenization' }, secondary: { text: 'See the preview', go: '/asset-tokenization' } },
    provider: {
      headline: 'Own property you may want to tokenize?',
      text: 'This is still in development. Tell us about your asset and we will contact you when it launches. No account needed yet.',
      joinLabel: 'Talk to us',
      enquire: 'Join the waitlist: Tokenize my property',
    },
  },
  '3D Tours & Web3': {
    preview: true,
    seeker: { headline: 'Walk through a home from anywhere', primary: { text: 'Get notified at launch', enquire: 'Join the waitlist: 3D tours' }, secondary: { text: 'See the preview', go: '/virtual-tours' } },
    provider: installer('3D scanning or virtual tours'),
  },
  '3D Printed Construction': {
    seeker: { headline: 'Build faster with less waste', primary: { text: 'Plan a build', enquire: '3D printed construction enquiry' }, secondary: { text: 'Try the 3D studio', go: '/simple-3d-modelling' } },
    provider: {
      headline: 'Are you a builder or construction firm?',
      text: 'Join as a builder to list projects and quote on construction jobs from owners across Andhra Pradesh and Telangana.',
      role: 'builder',
      joinLabel: 'Join as a builder',
    },
  },
  'Earthship Technology': {
    seeker: { headline: 'Live off the grid', primary: { text: 'See Earthship homes', go: '/earthships' }, secondary: { text: 'Plan my Earthship', enquire: 'Earthship enquiry' } },
    provider: {
      headline: 'Do you build with natural or recycled materials?',
      text: 'Join as a builder to list your projects and receive enquiries from people planning an off-grid home.',
      role: 'builder',
      joinLabel: 'Join as a builder',
    },
  },
  'Eco-Cooling Corridors': {
    seeker: { headline: 'Stay cool without the bill', primary: { text: 'Get a cooling design', enquire: 'Eco-cooling design' }, secondary: { text: 'Post a job', go: '/get-a-quote' } },
    provider: installer('passive cooling design'),
  },
  'Smart Climate Control': {
    seeker: { headline: 'Comfort that adapts to you', primary: { text: 'Get a quote', enquire: 'Smart climate control quote' }, secondary: { text: 'See smart apartments', go: '/smart-apartments' } },
    provider: installer('smart home or climate installs'),
  },
  'Urban Food Forests': {
    seeker: { headline: 'Grow food where you live', primary: { text: 'Plan my garden', enquire: 'Urban food forest plan' }, secondary: { text: 'See our ecozones', go: '/ecozones' } },
    provider: installer('landscaping or permaculture'),
  },
  'Bio Pools & Gardens': {
    seeker: { headline: 'A pool without chemicals', primary: { text: 'Get a design', enquire: 'Bio pool design' }, secondary: { text: 'Post a job', go: '/get-a-quote' } },
    provider: installer('natural pools or gardens'),
  },
};

export const FALLBACK_CONTEXT: FeatureContext = {
  seeker: { headline: 'Interested in this?', primary: { text: 'Talk to us', enquire: 'General enquiry' }, secondary: { text: 'Post a job', go: '/get-a-quote' } },
  provider: installer('this kind of work'),
};
