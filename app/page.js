import Hero from '../src/components/Hero';
import About from '../src/components/About';
import Treatment from '../src/components/Services';
import SurgicalTreatments from '../src/components/SurgicalTreatments';
import Equipments from '../src/components/Equipments';
import DigitalDentistry from '../src/components/DigitalDentistry';
import Doctors from '../src/components/Doctors';
import Testimonials from '../src/components/Testimonials';
import AwardsAndCertifications from '../src/components/AwardsAndCertifications';
import OurParticipants from '../src/components/OurParticipants';
import SocialActivities from '../src/components/SocialActivities';
import AppointmentForm from '../src/components/AppointmentForm';
import Contact from '../src/components/Contact';

export default function HomePage() {
  return (
    <>
      <Hero />
      <About />
      <Treatment />
      <SurgicalTreatments />
      <Equipments />
      <DigitalDentistry />
      <Doctors />
      <Testimonials />
      <AwardsAndCertifications />
      <OurParticipants />
      <SocialActivities />
      <AppointmentForm />
      <Contact />
    </>
  );
}
