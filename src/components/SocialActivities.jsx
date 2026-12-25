import fs from 'fs';
import path from 'path';
import SocialActivitiesGallery from './SocialActivitiesGallery';
import { listSiteItems } from '../lib/siteContent';

const IMAGE_PATTERN = /\.(jpe?g|png|webp)$/i;
const YEAR_FOLDER = /^(19|20)\d{2}$/;

const COLLECTIONS = [
  { id: 'free-dental-camps', title: 'Free Dental Camps' },
  { id: 'oral-health-awareness', title: 'Oral Health Awareness Programs' },
  { id: 'community-outreach', title: 'Community Outreach Programs' },
  { id: 'public-health-initiatives', title: 'Public Health Initiatives' },
  { id: 'rural-dental-care', title: 'Rural Dental Healthcare Services' },
];

const sortNames = (a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' });

const readImages = (directory, publicPath, year = '') => {
  if (!fs.existsSync(directory)) return [];

  const entries = fs.readdirSync(directory, { withFileTypes: true });
  const images = entries
    .filter((entry) => entry.isFile() && IMAGE_PATTERN.test(entry.name))
    .map((entry) => entry.name)
    .sort(sortNames)
    .map((name) => ({
      src: `${publicPath}/${name}`,
      year: year || (name.match(YEAR_FOLDER)?.[0] ?? ''),
    }));

  entries
    .filter((entry) => entry.isDirectory() && YEAR_FOLDER.test(entry.name))
    .map((entry) => entry.name)
    .sort((a, b) => sortNames(b, a))
    .forEach((folderYear) => {
      images.push(...readImages(path.join(directory, folderYear), `${publicPath}/${folderYear}`, folderYear));
    });

  return images.sort((a, b) => (Number(b.year) || 0) - (Number(a.year) || 0));
};

// Drop photos into public/images/social-activities, or into a collection folder.
const loadSocialActivitySlides = () => {
  const root = path.join(process.cwd(), 'public', 'images', 'social-activities');
  if (!fs.existsSync(root)) return [];

  const knownIds = new Set(COLLECTIONS.map((collection) => collection.id));
  const collections = COLLECTIONS.map((collection) => ({
    ...collection,
    images: readImages(path.join(root, collection.id), `/images/social-activities/${collection.id}`),
  })).filter((collection) => collection.images.length);

  fs.readdirSync(root, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !knownIds.has(entry.name))
    .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' }))
    .forEach((entry) => {
      const images = readImages(path.join(root, entry.name), `/images/social-activities/${entry.name}`);
      if (images.length) {
        collections.push({
          id: entry.name,
          title: entry.name.replace(/[-_]+/g, ' '),
          images,
        });
      }
    });

  const looseImages = readImages(root, '/images/social-activities');
  if (looseImages.length) {
    collections.unshift({ id: 'social-activities', title: 'Social Activities', images: looseImages });
  }

  return collections.flatMap((collection) =>
    collection.images.map((image) => ({
      id: `${collection.id}-${image.src}`,
      src: image.src,
      title: collection.title,
      year: image.year,
    }))
  );
};

const SocialActivities = async () => {
  const slides = loadSocialActivitySlides();
  try {
    const items = await listSiteItems('social');
    items.forEach((item) => {
      if (!item.image) return;
      slides.push({
        id: `cms-${item._id}`,
        src: item.image,
        title: item.title || item.category || 'Social Activities',
        year: '',
      });
    });
  } catch (error) {
    // Keep the existing gallery photos if the database is unavailable.
  }
  return <SocialActivitiesGallery slides={slides} />;
};

export default SocialActivities;
