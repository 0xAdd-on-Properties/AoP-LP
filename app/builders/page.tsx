import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import StandardNavbar from '@/src/components/StandardNavbar';
import Footer from '@/src/components/Footer';
import ListedFirms from '@/src/components/ListedFirms';
import { getListedFirms, getListedFirmCities } from '@/lib/public-listings';

export const revalidate = 60;
export const metadata = { title: 'Builders & contractors | AddonProp' };

export default async function Page({ searchParams }: { searchParams: { city?: string } }) {
  const personas = ['contractor'];
  const [firms, cities] = await Promise.all([getListedFirms(personas, searchParams.city), getListedFirmCities(personas)]);

  return (
    <div className="min-h-screen bg-[#f5f5f7]">
      <StandardNavbar />
      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-28 sm:pt-32 pb-16">
        <p className="text-sm font-medium text-emerald-600 mb-3">Build partners</p>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#1d1d1f] mb-3 tracking-tight">Builders &amp; contractors</h1>
        <p className="text-lg text-[#6e6e73] max-w-2xl mb-8">
          Construction firms we've spoken to and agreed to list, city by city.
        </p>

        {firms.length > 0 ? (
          <ListedFirms firms={firms} cities={cities} activeCity={searchParams.city} basePath="/builders" />
        ) : (
          <div className="bg-white rounded-3xl border border-black/5 p-8 sm:p-10">
            <h2 className="text-xl font-bold text-[#1d1d1f] mb-2">We're onboarding builders now</h2>
            <p className="text-[#6e6e73] max-w-xl mb-5">
              We list a firm only after speaking to them and agreeing the cities they work in. In the meantime, post your job and
              verified builders will send you quotes.
            </p>
            <Link href="/get-a-quote" className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 hover:text-emerald-800">
              Get a quote <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
