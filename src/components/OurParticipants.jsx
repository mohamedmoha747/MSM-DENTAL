import fs from 'fs';
import path from 'path';
import ParticipantsGallery from './ParticipantsGallery';
import { listSiteItems } from '../lib/siteContent';

const IMAGE_PATTERN = /\.(jpe?g|png|webp)$/i;

const readImages = (directory, publicPath) => {
  if (!fs.existsSync(directory)) return [];

  return fs
    .readdirSync(directory, { withFileTypes: true })
    .filter((entry) => entry.isFile() && IMAGE_PATTERN.test(entry.name))
    .map((entry) => entry.name)
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' }))
    .map((name) => `${publicPath}/${name}`);
};

// Drop photos into public/images/participants.
// Files in that folder become one gallery. A subfolder becomes its own collection.
const loadParticipantSlides = () => {
  const root = path.join(process.cwd(), 'public', 'images', 'participants');
  if (!fs.existsSync(root)) return [];

  const entries = fs.readdirSync(root, { withFileTypes: true });
  const collections = [];

  entries
    .filter((entry) => entry.isDirectory())
    .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' }))
    .forEach((entry) => {
      const images = readImages(path.join(root, entry.name), `/images/participants/${entry.name}`);
      if (images.length) {
        collections.push({
          id: entry.name,
          title: entry.name.replace(/[-_]+/g, ' '),
          images,
        });
      }
    });

  const looseImages = readImages(root, '/images/participants');
  if (looseImages.length) {
    collections.unshift({ id: 'participants', title: 'Participants', images: looseImages });
  }

  return collections.flatMap((collection) =>
    collection.images.map((src) => ({
      id: `${collection.id}-${src}`,
      src,
      title: collection.title,
    }))
  );
};

const OurParticipants = async () => {
  const slides = loadParticipantSlides();
  try {
    const items = await listSiteItems('participants');
    items.forEach((item) => {
      if (!item.image) return;
      slides.push({
        id: `cms-${item._id}`,
        src: item.image,
        title: item.title || 'Participants',
      });
    });
  } catch (error) {
    // Keep the existing gallery photos if the database is unavailable.
  }
  return <ParticipantsGallery slides={slides} />;
};

export default OurParticipants;
