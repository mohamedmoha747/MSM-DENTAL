import mongoose from 'mongoose';

const siteItemSchema = new mongoose.Schema(
  {
    section: { type: String, required: true, trim: true, index: true },
    title: { type: String, trim: true, maxlength: 160, default: '' },
    subtitle: { type: String, trim: true, maxlength: 240, default: '' },
    description: { type: String, trim: true, maxlength: 2000, default: '' },
    image: { type: String, default: '' },
    category: { type: String, trim: true, maxlength: 80, default: '' },
    meta: { type: String, trim: true, maxlength: 400, default: '' },
    extra: { type: String, trim: true, maxlength: 240, default: '' },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.models.SiteItem || mongoose.model('SiteItem', siteItemSchema);
