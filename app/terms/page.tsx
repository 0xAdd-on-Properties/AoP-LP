import LegalPage from '@/src/components/LegalPage';

export const metadata = { title: 'Terms of Service | AddonProp' };

export default function Page() {
  return (
    <LegalPage
      title="Terms of Service"
      updated="2 December 2026"
      intro="By using AddonProp (Add On Properties) you agree to these terms. They are written to be read, not skimmed past."
      sections={[
        {
          heading: 'What AddonProp is',
          body: [
            'AddonProp is a platform that connects people who buy, sell, rent, build and supply for property. We are an intermediary: we help you find and contact each other, but we are not a party to the transactions between you.',
          ],
        },
        {
          heading: 'Listings and verification',
          body: [
            'Our team reviews listings before they are published, but this is a good-faith check of the information supplied, not a legal opinion. Before you pay or commit to any purchase, rent or contract, verify ownership, title, approvals (including RERA where applicable) and the property itself independently.',
            'Listers must provide accurate information and have the right to list the property. We may reject, edit or remove any listing, and may suspend accounts that mislead others.',
          ],
        },
        {
          heading: 'Service providers, quotes and trades',
          body: [
            'Architects, builders, tradespeople and other providers on AddonProp are independent businesses, not our employees. Quotes are offers made by providers and are not binding on AddonProp. Agree the scope, price, timelines and payment terms directly with the provider before work begins.',
            'Provider contact details are shared only after a quote is accepted. Listing on the site does not mean we endorse a provider\'s work.',
          ],
        },
        {
          heading: 'Orders and payments',
          body: [
            'Materials orders are currently paid on delivery. Prices, availability and delivery are set by the supplier; we may cancel or amend an order if an item is unavailable or a listing is wrong.',
          ],
        },
        {
          heading: 'Your account',
          body: [
            'Keep your sign-in secure and do not share it. You are responsible for activity under your account. Do not misuse the platform: no false listings, spam, scraping, or attempts to access other people\'s data.',
          ],
        },
        {
          heading: 'Limits of our responsibility',
          body: [
            'We work hard to keep the information accurate and the site available, but we provide it as is. To the extent the law allows, AddonProp is not liable for losses arising from transactions between users, from reliance on listing or provider information, or from interruptions to the service.',
          ],
        },
        {
          heading: 'Governing law and changes',
          body: [
            'These terms are governed by the laws of India, and the courts at Visakhapatnam, Andhra Pradesh have jurisdiction. We may update these terms; continued use after an update means you accept the new version.',
          ],
        },
      ]}
    />
  );
}
