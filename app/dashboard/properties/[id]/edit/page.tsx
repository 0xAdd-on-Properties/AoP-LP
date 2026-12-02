import PropertyForm from '@/src/screens/PropertyForm';

export default function Page({ params }: { params: { id: string } }) {
  return <PropertyForm propertyId={params.id} />;
}
