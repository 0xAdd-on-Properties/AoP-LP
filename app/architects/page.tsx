import TopArchitects from '@/src/screens/TopArchitects';
import ListedFirms from '@/src/components/ListedFirms';
import { getListedFirms, getListedFirmCities } from '@/lib/public-listings';

export const revalidate = 60;

export default async function Page({ searchParams }: { searchParams: { city?: string } }) {
  const personas = ['architect'];
  const [firms, cities] = await Promise.all([getListedFirms(personas, searchParams.city), getListedFirmCities(personas)]);

  return (
    <TopArchitects
      listedCount={firms.length}
      listedSection={firms.length > 0 ? <ListedFirms firms={firms} cities={cities} activeCity={searchParams.city} basePath="/architects" /> : null}
    />
  );
}
