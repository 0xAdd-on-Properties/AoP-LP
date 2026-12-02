// One-off codemod: tags <button>s that have no handler with data-go="/path" (navigate) or
// data-enquire="Topic" (open the enquiry form). The global EnquiryHandler acts on those attributes.
// Safe to re-run: buttons that already have onClick, type=submit or a data-* wiring are skipped.
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..', '..');

const DIRS = ['src/bases/aop/pages', 'src/bases/aopeco/pages', 'src/bases/aopm/pages', 'src/bases/aeco/pages', 'src/bases/aeco/components', 'src/screens'];
const SKIP_FILE = /Admin|Onboarding|Quote|ProviderProfile|MyNetwork|PropertyForm|PropertyDetail|PropertyListing|MySkus|SkuForm|MyOrders|MyListings|MyProjects|ProjectForm|Cart|Checkout|TradeServices|TopArchitects|MortgageFinancing|MaterialsBrowse/;
// Pages that present product features which don't exist yet: their CTAs become waitlist requests.
const WAITLIST_FILE = /Web3|Metaverse|Simple3DModelling|AssetTokenization|VirtualTours/;
const SKIP_LABEL = /^[+\-–]$|^(map|select|customize)$/i;

function decide(label, file) {
  const l = label.toLowerCase();
  const market = /aopm/.test(file);
  if (WAITLIST_FILE.test(file)) return { enquire: `Join the waitlist: ${label}` };
  if (/^(search( all)?|more filters|filters)$/.test(l)) return { go: market ? '/materials' : '/buy' };
  if (/explore properties|view all properties|browse properties|view project( details)?$/.test(l)) return { go: '/buy' };
  if (/are you a property owner/.test(l)) return { go: '/sell' };
  if (/browse all marketplaces|explore our solutions/.test(l)) return { go: '/aopmarkets' };
  if (/browse all products|add to cart/.test(l)) return { go: '/materials' };
  if (/explore all technologies/.test(l)) return { go: '/sustainable-technologies-marketplace' };
  if (/explore sustainable architecture/.test(l)) return { go: '/eco' };
  if (/learn about our culture/.test(l)) return { go: '/vision' };
  if (/become a vendor|join our mission/.test(l)) return { go: '/signup' };
  if (/^(learn more|details|read more)$/.test(l)) return { enquire: 'Tell me more' };
  return { enquire: label };
}

let total = 0;
const report = [];
for (const d of DIRS) {
  const dir = path.join(ROOT, d);
  if (!fs.existsSync(dir)) continue;
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.tsx') && !SKIP_FILE.test(x))) {
    const full = path.join(dir, f);
    let s = fs.readFileSync(full, 'utf8');
    let n = 0;
    s = s.replace(/<button\b([^>]*)>([\s\S]*?)<\/button>/g, (whole, attrs, inner) => {
      if (/onClick|type=["']submit|onSubmit|disabled|data-go|data-enquire/.test(attrs)) return whole;
      const label = inner.replace(/<[^>]+>/g, ' ').replace(/\{[^}]*\}/g, ' ').replace(/\s+/g, ' ').trim();
      if (!label || SKIP_LABEL.test(label)) return whole;
      const dec = decide(label, full.replace(/\\/g, '/'));
      const attr = dec.go ? `data-go="${dec.go}"` : `data-enquire="${dec.enquire.replace(/"/g, '&quot;')}"`;
      n++;
      const hasType = /\btype=/.test(attrs);
      return whole.replace('<button', `<button ${hasType ? '' : 'type="button" '}${attr}`);
    });
    if (n) { fs.writeFileSync(full, s); report.push(`${String(n).padStart(3)}  ${d}/${f}`); total += n; }
  }
}
console.log(report.join('\n'));
console.log('buttons wired:', total);
