import PropertyListing from '@/src/screens/PropertyListing';
import { getActiveProperties, getPropertyCities } from '@/lib/public-listings';

export const revalidate = 60;
export const metadata = { title: 'Properties to rent | AddonProp' };

export default async function Page({ searchParams }: { searchParams: { city?: string; type?: string } }) {
  const [properties, cities] = await Promise.all([
    getActiveProperties({ listing_type: 'rent', city: searchParams.city, property_type: searchParams.type }),
    getPropertyCities('rent'),
  ]);
  return (
    <PropertyListing kind="rent" properties={properties} cities={cities} activeCity={searchParams.city} activeType={searchParams.type} />
  );
}
