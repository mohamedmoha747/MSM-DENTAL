import mongoose from 'mongoose';
import { connectDB } from './db';
import Surgery from './models/Surgery';
import { slugify } from '../utils/slug';

const IMAGE_DATA_PATTERN = /^data:image\/(jpeg|png|webp);base64,/;
const MAX_IMAGE_LENGTH = 1500000;

const isValidImageValue = (value) => {
  if (!value) return true;
  if (typeof value !== 'string') return false;
  if (value.startsWith('/images/')) return true;
  return IMAGE_DATA_PATTERN.test(value) && value.length <= MAX_IMAGE_LENGTH;
};

const sanitizeCases = (cases) => {
  if (!Array.isArray(cases)) return [];
  return cases
    .map((item, idx) => ({
      caseLabel: String(item?.caseLabel || `Case ${String(idx + 1).padStart(2, '0')}`).trim().slice(0, 40),
      title: String(item?.title || '').trim().slice(0, 140),
      description: String(item?.description || '').trim().slice(0, 600),
      beforeImage: String(item?.beforeImage || ''),
      afterImage: String(item?.afterImage || ''),
    }))
    .filter((item) => item.title || item.description || item.beforeImage || item.afterImage);
};

const sanitizeClinicalPhotos = (photos) => {
  if (!Array.isArray(photos)) return [];
  return photos
    .map((item) => ({
      src: String(item?.src || ''),
      caption: String(item?.caption || '').trim().slice(0, 240),
    }))
    .filter((item) => item.src);
};

const formatSurgery = (doc) => ({
  _id: doc._id,
  title: doc.title,
  slug: doc.slug,
  category: doc.category || 'Surgical Care',
  shortDescription: doc.shortDescription,
  overview: doc.overview || doc.shortDescription,
  treatmentImage: doc.treatmentImage || null,
  clinicalNotice: doc.clinicalNotice || null,
  beforeAfterCases: (doc.beforeAfterCases || []).map((c, idx) => ({
    id: `${doc._id}-case-${idx + 1}`,
    caseLabel: c.caseLabel || `Case ${String(idx + 1).padStart(2, '0')}`,
    title: c.title || `Clinical Case ${idx + 1}`,
    description: c.description || '',
    beforeImage: c.beforeImage || null,
    beforeAlt: `${doc.title} ${c.caseLabel || `Case ${idx + 1}`} - Before surgical treatment`,
    afterImage: c.afterImage || null,
    afterAlt: `${doc.title} ${c.caseLabel || `Case ${idx + 1}`} - After surgical treatment`,
  })),
  clinicalPhotos: (doc.clinicalPhotos || []).map((p, idx) => ({
    id: `${doc._id}-photo-${idx + 1}`,
    src: p.src,
    alt: `${doc.title} clinical photograph ${idx + 1}`,
    caption: p.caption || '',
  })),
  createdAt: doc.createdAt,
});

export async function listSurgeries() {
  await connectDB();
  const docs = await Surgery.find().sort({ createdAt: -1 });
  return docs.map(formatSurgery);
}

export async function getSurgeryByIdOrSlug(idOrSlug) {
  await connectDB();
  let doc = null;
  if (mongoose.Types.ObjectId.isValid(idOrSlug)) {
    doc = await Surgery.findById(idOrSlug);
  }
  if (!doc) {
    doc = await Surgery.findOne({ slug: String(idOrSlug || '').toLowerCase() });
  }
  if (!doc) return { status: 404, body: { message: 'Surgery not found' } };
  return { status: 200, body: formatSurgery(doc) };
}

export async function createSurgery(body) {
  await connectDB();
  const title = String(body?.title || '').trim();
  const category = String(body?.category || 'Surgical Care').trim() || 'Surgical Care';
  const shortDescription = String(body?.shortDescription || '').trim();
  const overview = String(body?.overview || '').trim();
  const treatmentImage = String(body?.treatmentImage || '');
  const clinicalNotice = String(body?.clinicalNotice || '').trim();
  const beforeAfterCases = sanitizeCases(body?.beforeAfterCases);
  const clinicalPhotos = sanitizeClinicalPhotos(body?.clinicalPhotos);

  if (!title || title.length > 120) {
    return { status: 400, body: { message: 'Enter a surgery title (120 characters or less).' } };
  }
  if (!shortDescription || shortDescription.length > 400) {
    return { status: 400, body: { message: 'Enter a short description (400 characters or less).' } };
  }
  if (!isValidImageValue(treatmentImage)) {
    return { status: 400, body: { message: 'Main image must be a JPG, PNG, or WEBP under 1.5 MB.' } };
  }
  for (const item of beforeAfterCases) {
    if (!isValidImageValue(item.beforeImage) || !isValidImageValue(item.afterImage)) {
      return { status: 400, body: { message: 'Before/After images must be JPG, PNG, or WEBP under 1.5 MB.' } };
    }
  }
  for (const photo of clinicalPhotos) {
    if (!isValidImageValue(photo.src)) {
      return { status: 400, body: { message: 'Clinical images must be JPG, PNG, or WEBP under 1.5 MB.' } };
    }
  }

  const baseSlug = slugify(title) || `surgery-${Date.now()}`;
  let slug = baseSlug;
  let suffix = 2;
  while (await Surgery.exists({ slug })) {
    slug = `${baseSlug}-${suffix}`;
    suffix += 1;
  }

  const created = await Surgery.create({
    title,
    slug,
    category,
    shortDescription,
    overview: overview || shortDescription,
    treatmentImage,
    clinicalNotice,
    beforeAfterCases,
    clinicalPhotos,
  });

  return { status: 201, body: formatSurgery(created) };
}

export async function updateSurgery(id, body) {
  await connectDB();
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return { status: 404, body: { message: 'Surgery not found' } };
  }

  const surgery = await Surgery.findById(id);
  if (!surgery) return { status: 404, body: { message: 'Surgery not found' } };

  const title = String(body?.title ?? surgery.title).trim();
  const category = String(body?.category ?? surgery.category).trim() || 'Surgical Care';
  const shortDescription = String(body?.shortDescription ?? surgery.shortDescription).trim();
  const overview = String(body?.overview ?? surgery.overview).trim();
  const treatmentImage =
    body?.treatmentImage !== undefined ? String(body.treatmentImage || '') : surgery.treatmentImage;
  const clinicalNotice =
    body?.clinicalNotice !== undefined ? String(body.clinicalNotice || '').trim() : surgery.clinicalNotice;
  const beforeAfterCases =
    body?.beforeAfterCases !== undefined ? sanitizeCases(body.beforeAfterCases) : surgery.beforeAfterCases;
  const clinicalPhotos =
    body?.clinicalPhotos !== undefined ? sanitizeClinicalPhotos(body.clinicalPhotos) : surgery.clinicalPhotos;

  if (!title || title.length > 120) {
    return { status: 400, body: { message: 'Enter a surgery title (120 characters or less).' } };
  }
  if (!shortDescription || shortDescription.length > 400) {
    return { status: 400, body: { message: 'Enter a short description (400 characters or less).' } };
  }
  if (!isValidImageValue(treatmentImage)) {
    return { status: 400, body: { message: 'Main image must be a JPG, PNG, or WEBP under 1.5 MB.' } };
  }
  for (const item of beforeAfterCases) {
    if (!isValidImageValue(item.beforeImage) || !isValidImageValue(item.afterImage)) {
      return { status: 400, body: { message: 'Before/After images must be JPG, PNG, or WEBP under 1.5 MB.' } };
    }
  }
  for (const photo of clinicalPhotos) {
    if (!isValidImageValue(photo.src)) {
      return { status: 400, body: { message: 'Clinical images must be JPG, PNG, or WEBP under 1.5 MB.' } };
    }
  }

  surgery.title = title;
  surgery.category = category;
  surgery.shortDescription = shortDescription;
  surgery.overview = overview || shortDescription;
  surgery.treatmentImage = treatmentImage;
  surgery.clinicalNotice = clinicalNotice;
  surgery.beforeAfterCases = beforeAfterCases;
  surgery.clinicalPhotos = clinicalPhotos;

  await surgery.save();
  return { status: 200, body: formatSurgery(surgery) };
}

export async function deleteSurgery(id) {
  await connectDB();
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return { status: 404, body: { message: 'Surgery not found' } };
  }
  const deleted = await Surgery.findByIdAndDelete(id);
  if (!deleted) return { status: 404, body: { message: 'Surgery not found' } };
  return { status: 200, body: { message: 'Surgery deleted' } };
}
