import type { Metadata } from 'next';
import StandardNavbar from '@/src/components/StandardNavbar';
import Footer from '@/src/components/Footer';
import EcoHome from '@/src/bases/aeco/pages/Home';

export const metadata: Metadata = {
  title: 'AoP Eco - Sustainable homes and ecozones',
  description:
    'Earthships, mandala and manduva homes, eco communes and ecozones from Add On Properties, with the materials and trades to build them.',
};

// AoP Eco landing. Also served at the root of eco.addonproperties.com (see middleware.ts).
export default function Page() {
  return <><StandardNavbar /><EcoHome /><Footer /></>;
}
