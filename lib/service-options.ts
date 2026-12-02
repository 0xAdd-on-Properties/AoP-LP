export const SERVICE_TYPES = [
  { value: 'construction', label: 'Construction' },
  { value: 'architecture', label: 'Architecture' },
  { value: 'interior_design', label: 'Interior Design' },
  { value: 'renovation', label: 'Renovation' },
  { value: 'property_maintenance', label: 'Property Maintenance' },
] as const;

export const SERVICE_TYPE_VALUES: string[] = SERVICE_TYPES.map((s) => s.value);

export function serviceTypeLabel(value: string): string {
  return SERVICE_TYPES.find((s) => s.value === value)?.label ?? value.replace(/_/g, ' ');
}

// Everyday trades for the one-tap enquiry flow (/services) and provider profiles.
export const TRADES = [
  { value: 'mason', label: 'Mason / Mastri', hint: 'Brickwork, plastering, new walls and repairs' },
  { value: 'granite_tiles', label: 'Granite & Tiles Fixing', hint: 'Flooring, kitchen platforms, wall tiles' },
  { value: 'plumber', label: 'Plumber', hint: 'Leaks, fittings, bathrooms, pipelines' },
  { value: 'electrician', label: 'Electrician', hint: 'Wiring, fittings, repairs, load upgrades' },
  { value: 'waterproofing', label: 'Waterproofing', hint: 'Terrace, bathroom and wall seepage' },
  { value: 'carpenter', label: 'Carpenter', hint: 'Doors, wardrobes, furniture, fixes' },
  { value: 'painter', label: 'Painter', hint: 'Interior, exterior, texture and polish' },
  { value: 'interior_works', label: 'Interior Works', hint: 'Modular kitchens, wardrobes, full interiors' },
  { value: 'false_ceiling', label: 'False Ceiling', hint: 'Gypsum, PVC and designer ceilings' },
  { value: 'iron_works', label: 'Iron Works & Fabrication', hint: 'Gates, grills, railings, sheds' },
  { value: 'shilpi', label: 'Shilpi / Stone & Carving Worker', hint: 'Stone carving, temple and heritage work' },
  { value: 'property_maintenance', label: 'Property Upkeep & Housekeeping', hint: 'Regular maintenance, cleaning, AMC-style care' },
  { value: 'water_tank_cleaning', label: 'Water Tank Cleaning', hint: 'Overhead tanks and sumps' },
  { value: 'garden_care', label: 'Garden & Landscaping Care', hint: 'Lawns, plants, terrace gardens' },
  { value: 'movers_packers', label: 'Movers & Packers', hint: 'Home and shop shifting' },
  { value: 'manpower_supply', label: 'Manpower Supply (Men & Women)', hint: 'Helpers, site labour, service staff' },
] as const;

// Professions providers can declare on their profile but that aren't one-tap /services tiles.
export const PROVIDER_ONLY_TRADES = [
  { value: 'architect', label: 'Architect / Planner', hint: 'Plans, approvals, elevations, Vastu' },
] as const;

export const PROVIDER_TRADE_OPTIONS: readonly { value: string; label: string; hint: string }[] = [
  ...TRADES,
  ...PROVIDER_ONLY_TRADES,
];

export const TRADE_VALUES: string[] = PROVIDER_TRADE_OPTIONS.map((t) => t.value);

export function tradeLabel(value: string): string {
  return PROVIDER_TRADE_OPTIONS.find((t) => t.value === value)?.label ?? value.replace(/_/g, ' ');
}

// Public enquiry line, same numbers already listed in the site footer.
export const ENQUIRY_PHONE_DISPLAY = '+91 77023 03223';
export const ENQUIRY_PHONE_TEL = '+917702303223';
export const ENQUIRY_WHATSAPP = '917702303223';

// Major cities across Andhra Pradesh, plus Hyderabad where demand already exists.
export const SERVICE_CITIES = [
  'Visakhapatnam',
  'Vijayawada',
  'Guntur',
  'Rajahmundry',
  'Kakinada',
  'Tirupati',
  'Nellore',
  'Kurnool',
  'Kadapa',
  'Anantapur',
  'Eluru',
  'Ongole',
  'Srikakulam',
  'Vizianagaram',
  'Machilipatnam',
  'Amaravati',
  'Chittoor',
  'Hyderabad',
  'Warangal',
  'Karimnagar',
  'Nizamabad',
  'Khammam',
] as const;
