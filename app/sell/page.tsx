import Link from 'next/link';
import { Phone, MessageCircle, ClipboardList, BadgeCheck, Handshake } from 'lucide-react';
import StandardNavbar from '@/src/components/StandardNavbar';
import Footer from '@/src/components/Footer';
import { ENQUIRY_PHONE_DISPLAY, ENQUIRY_PHONE_TEL, ENQUIRY_WHATSAPP } from '@/lib/service-options';

export const metadata = { title: 'Sell or rent out your property | AddonProp' };

const STEPS = [
  { icon: ClipboardList, title: 'Share your property details', text: 'Call, WhatsApp or sign up and tell us about the property, price and what you want from it.' },
  { icon: BadgeCheck, title: 'We verify and list it', text: 'Our team checks the details with you and publishes a clean listing in the right city.' },
  { icon: Handshake, title: 'We bring you serious buyers', text: 'Enquiries come to us first. We call you back with genuine buyers or tenants only.' },
];

export default function Page() {
  return (
    <div className="min-h-screen bg-[#f5f5f7]">
      <StandardNavbar />
      <main className="max-w-4xl mx-auto px-4 sm:px-6 pt-28 sm:pt-32 pb-16">
        <p className="text-sm font-medium text-emerald-600 mb-3">For owners</p>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#1d1d1f] mb-3 tracking-tight">Sell or rent out your property</h1>
        <p className="text-lg text-[#6e6e73] max-w-2xl mb-10">
          Hand us the details and we do the rest: verified listing, screened enquiries, and a team that follows up for you.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
          {STEPS.map((s, i) => (
            <div key={s.title} className="bg-white rounded-2xl border border-black/5 p-5">
              <div className="w-9 h-9 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center mb-3">
                <s.icon className="w-4 h-4" />
              </div>
              <p className="text-xs text-[#86868b] mb-1">Step {i + 1}</p>
              <h2 className="font-semibold text-[#1d1d1f] mb-1">{s.title}</h2>
              <p className="text-sm text-[#6e6e73]">{s.text}</p>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-3xl border border-black/5 p-6 sm:p-8">
          <h2 className="text-xl font-bold text-[#1d1d1f] mb-4">Start now</h2>
          <div className="flex flex-col sm:flex-row gap-3">
            <a href={`tel:${ENQUIRY_PHONE_TEL}`} className="inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-full font-semibold transition-colors">
              <Phone className="w-4 h-4" /> Call {ENQUIRY_PHONE_DISPLAY}
            </a>
            <a href={`https://wa.me/${ENQUIRY_WHATSAPP}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 bg-white border border-black/10 hover:bg-black/5 text-[#1d1d1f] px-6 py-3 rounded-full font-semibold transition-colors">
              <MessageCircle className="w-4 h-4" /> WhatsApp us
            </a>
            <Link href="/signup" className="inline-flex items-center justify-center gap-2 bg-white border border-black/10 hover:bg-black/5 text-[#1d1d1f] px-6 py-3 rounded-full font-semibold transition-colors">
              Sign up as an owner
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
