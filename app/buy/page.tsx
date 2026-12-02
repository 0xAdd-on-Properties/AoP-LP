import PropertyListing from '@/src/screens/PropertyListing';
import { getActiveProperties, getPropertyCities } from '@/lib/public-listings';

export const revalidate = 60;
export const metadata = { title: 'Properties to buy | AddonProp' };

export default async function Page({ searchParams }: { searchParams: { city?: string; type?: string } }) {
  const [properties, cities] = await Promise.all([
    getActiveProperties({ listing_type: 'buy', city: searchParams.city, property_type: searchParams.type }),
    getPropertyCities('buy'),
  ]);
  return (
    <PropertyListing kind="buy" properties={properties} cities={cities} activeCity={searchParams.city} activeType={searchParams.type} />
  );
}
