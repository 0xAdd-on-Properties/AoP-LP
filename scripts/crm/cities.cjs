// One canonical spelling per city so the CRM, the map and the city filters don't split a city
// across variants (e.g. "Vishakapattanam" vs "Visakhapatnam"). Used by every importer.

const ALIASES = {
  vishakapattanam: 'Visakhapatnam', vishakhapatnam: 'Visakhapatnam', visakhapattanam: 'Visakhapatnam', vizag: 'Visakhapatnam',
  rajamundry: 'Rajahmundry', rajamahendravaram: 'Rajahmundry',
  bengaluru: 'Bangalore', banglore: 'Bangalore',
  gurugram: 'Gurgaon',
  'new delhi': 'Delhi',
  morvi: 'Morbi',
  kolapur: 'Kolhapur',
  dharwar: 'Dharwad',
  cuddapah: 'Kadapa',
  jaiselmer: 'Jaisalmer',
  hoogly: 'Hooghly',
  dombivili: 'Dombivli',
  thiruchirapalli: 'Tiruchirappalli', trichy: 'Tiruchirappalli',
  sonepat: 'Sonipat',
  bhatinda: 'Bathinda',
  'ahmadabad cantonment': 'Ahmedabad',
  'ambala cantt': 'Ambala',
  pondicherry: 'Puducherry',
  sriperumpudur: 'Sriperumbudur',
  baroda: 'Vadodara',
  bombay: 'Mumbai',
  calcutta: 'Kolkata',
  madras: 'Chennai',
  cochin: 'Kochi',
  trivandrum: 'Thiruvananthapuram',
};

const titleCase = (s) => s.toLowerCase().replace(/\b[a-z]/g, (m) => m.toUpperCase());

/** "Chimakurthy, Prakasam" -> "Chimakurthy"; "Mumbai / Jamshedpur" -> "Mumbai". Returns null for empty. */
function canonicalCity(raw) {
  if (raw == null) return null;
  const text = String(raw).trim();
  if (/[()]/.test(text)) return text; // free-text notes like "Turkey (+ US/Poland offices)" are left as written
  const first = text.split(/[,/]/)[0].trim();
  if (!first) return null;
  return ALIASES[first.toLowerCase()] || titleCase(first);
}

module.exports = { canonicalCity, ALIASES };
