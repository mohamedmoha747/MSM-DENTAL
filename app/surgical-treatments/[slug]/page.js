import SurgicalTreatmentDetails from '../../../src/components/SurgicalTreatmentDetails';
import { surgicalTreatments } from '../../../src/data/surgicalTreatments';

export function generateStaticParams() {
  return surgicalTreatments.map((treatment) => ({
    slug: treatment.slug,
  }));
}

export default async function SurgicalTreatmentPage({ params }) {
  const { slug } = await params;
  return <SurgicalTreatmentDetails slug={slug} />;
}
