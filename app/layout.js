import Providers from '../src/components/Providers';
import '../src/index.css';
import '../src/App.css';

export const metadata = {
  title: 'MSM Dental Clinic | Best Dental Clinic in Adirampattinam & Pattukottai',
  description:
    'MSM Dental Clinic provides expert dental care in Adirampattinam and Pattukottai. Book appointments for root canal, braces, implants, cosmetic dentistry, teeth cleaning, and more.',
  keywords:
    'MSM Dental Clinic, Dental Clinic Adirampattinam, Dental Clinic Pattukottai, Dentist Adirampattinam, Dentist Pattukottai, Root Canal, Braces, Dental Implants',
  robots: 'index, follow',
  manifest: '/manifest.json',
  icons: {
    icon: [
      { url: '/images/logo.png', type: 'image/png' },
      { url: '/favicon.ico' },
    ],
    apple: '/logo192.png',
  },
  alternates: {
    canonical: 'https://msmdentalclinic.com/',
  },
  openGraph: {
    title: 'MSM Dental Clinic | Best Dental Clinic in Adirampattinam & Pattukottai',
    description:
      'MSM Dental Clinic provides expert dental care in Adirampattinam and Pattukottai. Book appointments for root canal, braces, implants, cosmetic dentistry, teeth cleaning, and more.',
    type: 'website',
    url: 'https://msmdentalclinic.com/',
    images: ['https://images.unsplash.com/photo-1629909613654-28e377c37b09?w=1200&h=630&fit=crop'],
  },
};

export const viewport = {
  themeColor: '#2f6bff',
};

const clinicJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Dentist',
      name: 'MSM Dental Clinic - Adirampattinam',
      telephone: '+91-XXXXXXXXXX',
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'Main Road',
        addressLocality: 'Adirampattinam',
        addressRegion: 'Tamil Nadu',
        postalCode: 'XXXXX',
        addressCountry: 'IN',
      },
      openingHours: 'Mo-Sa 09:00-18:00',
      url: 'https://msmdentalclinic.com/adirampattinam',
    },
    {
      '@type': 'Dentist',
      name: 'MSM Dental Clinic - Pattukottai',
      telephone: '+91-XXXXXXXXXX',
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'Market Road',
        addressLocality: 'Pattukottai',
        addressRegion: 'Tamil Nadu',
        postalCode: 'XXXXX',
        addressCountry: 'IN',
      },
      openingHours: 'Mo-Sa 09:00-18:00',
      url: 'https://msmdentalclinic.com/pattukottai',
    },
    {
      '@type': 'Dentist',
      name: 'MSM Dental Clinic',
      telephone: '+91-XXXXXXXXXX',
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Adirampattinam & Pattukottai',
        addressRegion: 'Tamil Nadu',
        addressCountry: 'IN',
      },
      url: 'https://msmdentalclinic.com',
      description:
        'MSM Dental Clinic provides expert dental care in Adirampattinam and Pattukottai. Book appointments for root canal, braces, implants and more.',
    },
  ],
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(clinicJsonLd) }} />
      </body>
    </html>
  );
}
