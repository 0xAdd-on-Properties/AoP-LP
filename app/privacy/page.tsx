import LegalPage from '@/src/components/LegalPage';

export const metadata = { title: 'Privacy Policy | AddonProp' };

export default function Page() {
  return (
    <LegalPage
      title="Privacy Policy"
      updated="2 December 2026"
      intro="AddonProp (Add On Properties) connects property owners, builders, architects, suppliers and buyers in India. This page explains in plain language what we collect, why, and the choices you have."
      sections={[
        {
          heading: 'What we collect',
          body: [
            'Account details: when you sign up or sign in (including with Google), our sign-in provider shares your name and email address with us. We store your chosen role (for example buyer, property owner, builder or service provider).',
            'What you give us: property listings and photos, project and product details, quote requests and quotes, orders, your provider profile (trades, cities, phone, WhatsApp), and any enquiry or callback request you submit, including your name, phone number, email and message.',
            'Newsletter: if you subscribe, we store your email address.',
            'Technical data: basic usage and device information that our sign-in provider and hosting provider collect to keep the service secure and working.',
          ],
        },
        {
          heading: 'How we use it',
          body: [
            'To run the platform: show listings, match quote requests with providers, process orders, and let you manage your own listings and profile.',
            'To contact you about an enquiry, listing, quote or order you made, and to send the newsletter if you asked for it.',
            'To keep the platform safe: our team reviews listings before they appear publicly, and may review accounts and activity to prevent misuse.',
          ],
        },
        {
          heading: 'Who can see your information',
          body: [
            'Public listings show the property details and photos, but never the owner\'s private contact details. Enquiries about a listing come to our team first; we pass details to the owner or provider only as needed to respond to you.',
            'When you accept a provider\'s quote, or a provider accepts your job, the contact details needed to do the work are shared between you.',
            'Our administrators can see account, listing, enquiry and order information to operate the service. We do not sell your personal data.',
          ],
        },
        {
          heading: 'Where it is stored',
          body: [
            'Your data is stored with the infrastructure providers we use to run the site (database, hosting and sign-in services). These providers process it on our behalf and may store it on servers outside India.',
          ],
        },
        {
          heading: 'Your choices',
          body: [
            'You can edit or remove your listings and profile from your dashboard. To correct, export or delete your personal data, or to stop newsletter emails, contact us using the details in the footer and we will act on it within a reasonable time.',
            'We keep data only as long as needed to run the service or meet legal obligations.',
          ],
        },
        {
          heading: 'Changes',
          body: ['If we change how we handle data, we will update this page and the date above.'],
        },
      ]}
    />
  );
}
