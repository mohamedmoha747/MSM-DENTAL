import mongoose from 'mongoose';
import { connectDB } from './db';
import SiteItem from './models/SiteItem';

const SECTIONS = new Set([
  'hero',
  'about',
  'treatment',
  'doctor',
  'equipment',
  'contact',
  'digital',
  'participants',
  'social',
]);

const IMAGE_DATA_PATTERN = /^data:image\/(jpeg|png|webp);base64,/;
const MAX_IMAGE_LENGTH = 1500000;

const isValidImage = (value) => {
  if (!value) return true;
  if (typeof value !== 'string') return false;
  if (value.startsWith('/images/') || value.startsWith('https://')) return true;
  return IMAGE_DATA_PATTERN.test(value) && value.length <= MAX_IMAGE_LENGTH;
};

const DEFAULTS = {
  hero: [
    {
      title: 'Best Dental Clinic in Adirampattinam & Pattukottai',
      subtitle: 'MSM Dental and Faciomaxillary Center — Expert Specialists',
      description:
        'Serving Adirampattinam and Pattukottai with high-quality dental care — root canal, braces, implants, cosmetic dentistry, and routine teeth cleaning. Book appointments online for your preferred branch today.',
      image: 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?w=600&h=600&fit=crop',
    },
  ],
  about: [
    {
      title: 'About Us',
      description:
        'MSM Dental and Faciomaxillary Centre is dedicated to delivering comprehensive dental care with a focus on patient comfort and advanced treatment methods.\n\nWith experienced specialists and modern equipment, we ensure safe, effective, and painless dental solutions for all age groups.\n\nDental Clinic in Pattukkottai | Dentist in Adirampattinam',
    },
  ],
  treatment: [
    { category: 'Dental Services', title: 'General Dentistry', description: 'Routine care and preventive treatments for optimal oral health', image: '/images/General-dentistry.jpeg' },
    { category: 'Dental Services', title: 'Root Canal Treatment', description: 'Relief from tooth pain and infection', image: '/images/ROOT-CANEL.jpeg' },
    { category: 'Dental Services', title: 'Crown and Bridges', description: 'Restore damaged teeth and fill gaps with natural-looking solutions', image: '/images/crown-bridges.jpeg' },
    { category: 'Dental Services', title: 'Dental Implants', description: 'Permanent tooth replacement with a stable foundation', image: '/images/Dental-implants.jpeg' },
    { category: 'Dental Services', title: 'Orthodontic Braces', description: 'Align teeth and correct bite issues', image: '/images/Orthodontic.jpeg' },
    { category: 'Dental Services', title: 'Aligners', description: 'Discrete and comfortable teeth straightening solution', image: '/images/Aligners.jpeg' },
    { category: 'Maxillofacial Surgeries', title: 'Facial Bone Fractures', description: 'Expert surgical repair of jaw and facial bone injuries', image: '/images/Facial-Bone.jpeg' },
    { category: 'Maxillofacial Surgeries', title: 'Orthognathic Surgeries', description: 'Corrective jaw surgery for proper alignment and function', image: '/images/orthognathic.png' },
    { category: 'Maxillofacial Surgeries', title: 'Oral and Facial Cyst & Tumors', description: 'Safe removal of oral cysts and facial tumors', image: '/images/cyst-tumors.jpeg' },
  ],
  doctor: [
    {
      title: 'Dr. M.M. Sheik Sameerudeen',
      subtitle: 'BDS., MDS (OMFS), F. Implantology',
      description: 'Consultant Oral Maxillofacial Surgeon & Implantologist',
      meta: 'Reg. No: 19469',
      image: '/images/sammer.jpeg',
    },
    {
      title: 'Dr. A. Fahmitha Sameerudeen',
      subtitle: 'BDS., MBA (H.M), FMAC',
      description: 'Dental Surgeon & Cosmetologist',
      meta: 'Reg. No: 27733',
      image: '',
    },
  ],
  equipment: [
    { title: 'Digital X-Ray', meta: '📸' },
    { title: 'Modern Sterilization Equipment', meta: '🧪' },
    { title: 'Advanced Dental Chairs', meta: '🪑' },
    { title: 'Precision Tools for Surgery', meta: '🔧' },
  ],
  contact: [
    {
      title: 'Pattukkottai Branch',
      description: 'No. 95, S.R.V Complex, Nadimuthu Nagar, Pattukkottai',
      subtitle: '+91 843 843 6757',
      extra: 'pattukkottai@msmdental.com',
      meta: 'Mon, Tue, Wed, Thu & Sat · Morning · 9:30 AM – 1:00 PM',
    },
    {
      title: 'Adirampattinam Branch',
      description: 'No. 25B/70, Old Post Office Road, Adirampattinam',
      subtitle: '+91 900 333 2337',
      extra: 'adirampattinam@msmdental.com',
      meta: 'Fri & Sun Morning · 9:30 AM – 1:00 PM\nEvening · 5:00 PM – 8:00 PM',
    },
  ],
};

const clean = (body = {}) => ({
  section: String(body.section || '').trim(),
  title: String(body.title || '').trim().slice(0, 160),
  subtitle: String(body.subtitle || '').trim().slice(0, 240),
  description: String(body.description || '').trim().slice(0, 2000),
  image: String(body.image || ''),
  category: String(body.category || '').trim().slice(0, 80),
  meta: String(body.meta || '').trim().slice(0, 400),
  extra: String(body.extra || '').trim().slice(0, 240),
  order: Number.isFinite(Number(body.order)) ? Number(body.order) : 0,
});

const format = (doc) => ({
  _id: doc._id,
  section: doc.section,
  title: doc.title,
  subtitle: doc.subtitle,
  description: doc.description,
  image: doc.image,
  category: doc.category,
  meta: doc.meta,
  extra: doc.extra,
  order: doc.order,
});

async function seedSection(section) {
  const count = await SiteItem.countDocuments({ section });
  if (count > 0 || !DEFAULTS[section]) return;
  await SiteItem.insertMany(DEFAULTS[section].map((item, index) => ({ ...item, section, order: index })));
}

export async function listSiteItems(section) {
  if (!SECTIONS.has(section)) return [];
  await connectDB();
  await seedSection(section);
  const items = await SiteItem.find({ section }).sort({ order: 1, createdAt: 1 });
  return items.map(format);
}

export async function createSiteItem(body) {
  const data = clean(body);
  if (!SECTIONS.has(data.section)) return { status: 400, body: { message: 'Unknown section.' } };
  if (!data.title && !data.image) return { status: 400, body: { message: 'Add a title or an image.' } };
  if (!isValidImage(data.image)) return { status: 400, body: { message: 'Choose a JPG, PNG, or WEBP image under 1.5 MB.' } };

  await connectDB();
  const created = await SiteItem.create(data);
  return { status: 201, body: format(created) };
}

export async function updateSiteItem(id, body) {
  if (!mongoose.Types.ObjectId.isValid(id)) return { status: 404, body: { message: 'Item not found.' } };
  await connectDB();
  const item = await SiteItem.findById(id);
  if (!item) return { status: 404, body: { message: 'Item not found.' } };

  const data = clean({ ...item.toObject(), ...body, section: item.section });
  if (!data.title && !data.image) return { status: 400, body: { message: 'Add a title or an image.' } };
  if (!isValidImage(data.image)) return { status: 400, body: { message: 'Choose a JPG, PNG, or WEBP image under 1.5 MB.' } };

  Object.assign(item, data);
  await item.save();
  return { status: 200, body: format(item) };
}

export async function deleteSiteItem(id) {
  if (!mongoose.Types.ObjectId.isValid(id)) return { status: 404, body: { message: 'Item not found.' } };
  await connectDB();
  const deleted = await SiteItem.findByIdAndDelete(id);
  if (!deleted) return { status: 404, body: { message: 'Item not found.' } };
  return { status: 200, body: { ok: true } };
}
