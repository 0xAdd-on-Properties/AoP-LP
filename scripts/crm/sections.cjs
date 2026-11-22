// Groups the ~600 raw category strings from the Laya dataset (and anything we add later)
// into the handful of sections shown in the admin CRM. First matching rule wins, so the
// order below matters ("Bathroom & Toilet Accessories/Fittings" is plumbing, not hardware).

const RULES = [
  ['Architects & Designers', /architect|designer|design studio|interior design/],
  ['Pipes, Plumbing & Sanitary', /pipe|plumb|sanitary|bathroom|toilet|faucet|\btap|water tank|valve|water purif|pump/],
  ['Granite, Marble & Stone', /granite|marble|sandstone|stone|slate|quartz|kota|travertine/],
  ['Bricks, Blocks & Tiles', /brick|block|tile|aac|paver|roof/],
  ['Cement, Sand & Concrete', /cement|\bsand\b|concrete|rmc|aggregate|ready ?mix|mortar|gravel/],
  ['Electrical, Lighting & Solar', /electric|cable|lighting|switch|solar|inverter|\bfan|\blight|\bled\b/],
  ['Steel, Metal & Fabrication', /fabricat|steel|tmt|\biron|metal|grill|scaffold|alumin|rebar|\bwire|\bmesh|welding|shutter/],
  ['Timber, Plywood & Doors', /timber|plywood|wood|door|window|laminate|mdf|furniture|veneer|plank|carpent/],
  ['Glass & Glazing', /glass|glazing|mirror/],
  ['Paints, Adhesives & Chemicals', /paint|adhesive|waterproof|chemical|putty|coating|sealant|polish|varnish/],
  ['Flooring & Interiors', /floor|carpet|ceiling|wallpaper|curtain|upholster|interior|decor/],
  ['Hardware & Tools', /hardware|\btool|fitting|\block|accessor|machin|equipment|fastener|nail|screw/],
  ['General Building Materials', /building|construction|material|supplies|builders|contractor/],
];

const PERSONA_SECTION = {
  architect: 'Architects & Designers',
  contractor: 'Civil & Construction Contractors',
  maintenance: 'Property Maintenance & Facility',
  labour: 'Labour & Manpower',
};

function classify(categories, persona = 'supplier') {
  if (PERSONA_SECTION[persona]) return PERSONA_SECTION[persona];
  const c = String(categories || '').toLowerCase();
  for (const [section, re] of RULES) if (re.test(c)) return section;
  return 'Other';
}

module.exports = { classify, RULES, PERSONA_SECTION };
