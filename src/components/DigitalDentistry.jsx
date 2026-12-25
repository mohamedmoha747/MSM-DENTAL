import fs from 'fs';
import path from 'path';
import DigitalDentistryGallery from './DigitalDentistryGallery';
import { listSiteItems } from '../lib/siteContent';

const IMAGE_PATTERN = /\.(jpe?g|png|webp)$/i;

const COLLECTIONS = [
  { id: 'laser', title: 'Laser' },
  { id: 'equipment', title: 'Equipment' },
  { id: 'scanner', title: 'Scanner' },
];

const sortNames = (a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' });

const readImages = (directory, publicPath) => {
  if (!fs.existsSync(directory)) return [];

  return fs
    .readdirSync(directory, { withFileTypes: true })
    .filter((entry) => entry.isFile() && IMAGE_PATTERN.test(entry.name))
    .map((entry) => entry.name)
    .sort(sortNames)
    .map((name) => `${publicPath}/${name}`);
};

// Drop photos into public/images/digital-dentistry/<collection>.
const loadDigitalDentistrySlides = () => {
  const root = path.join(process.cwd(), 'public', 'images', 'digital-dentistry');
  if (!fs.existsSync(root)) return [];

  const knownIds = new Set(COLLECTIONS.map((collection) => collection.id));
  const collections = COLLECTIONS.map((collection) => ({
    ...collection,
    images: readImages(path.join(root, collection.id), `/images/digital-dentistry/${collection.id}`),
  })).filter((collection) => collection.images.length);

  fs.readdirSync(root, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !knownIds.has(entry.name))
    .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' }))
    .forEach((entry) => {
      const images = readImages(path.join(root, entry.name), `/images/digital-dentistry/${entry.name}`);
      if (images.length) {
        collections.push({
          id: entry.name,
          title: entry.name.replace(/[-_]+/g, ' '),
          images,
        });
      }
    });

  const looseImages = readImages(root, '/images/digital-dentistry');
  if (looseImages.length) {
    collections.unshift({ id: 'digital-dentistry', title: 'Digital Dentistry', images: looseImages });
  }

  return collections.flatMap((collection) =>
    collection.images.map((src) => ({
      id: `${collection.id}-${src}`,
      src,
      title: collection.title,
    }))
  );
};

const DigitalDentistry = async () => {
  const slides = loadDigitalDentistrySlides();
  try {
    const items = await listSiteItems('digital');
    items.forEach((item) => {
      if (!item.image) return;
      slides.push({
        id: `cms-${item._id}`,
        src: item.image,
        title: item.title || item.category || 'Digital Dentistry',
      });
    });
  } catch (error) {
    // Keep the existing gallery photos if the database is unavailable.
  }
  return <DigitalDentistryGallery slides={slides} />;
};

export default DigitalDentistry;
