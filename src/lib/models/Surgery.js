import mongoose from 'mongoose';

const beforeAfterCaseSchema = new mongoose.Schema(
  {
    caseLabel: { type: String, trim: true, maxlength: 40, default: 'Case 01' },
    title: { type: String, trim: true, maxlength: 140, default: '' },
    description: { type: String, trim: true, maxlength: 600, default: '' },
    beforeImage: { type: String, default: '' },
    afterImage: { type: String, default: '' },
  },
  { _id: false }
);

const clinicalPhotoSchema = new mongoose.Schema(
  {
    src: { type: String, default: '' },
    caption: { type: String, trim: true, maxlength: 240, default: '' },
  },
  { _id: false }
);

const surgerySchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    category: { type: String, trim: true, maxlength: 100, default: 'Surgical Care' },
    shortDescription: { type: String, required: true, trim: true, maxlength: 400 },
    overview: { type: String, trim: true, maxlength: 2000, default: '' },
    treatmentImage: { type: String, default: '' },
    clinicalNotice: { type: String, trim: true, maxlength: 600, default: '' },
    beforeAfterCases: { type: [beforeAfterCaseSchema], default: [] },
    clinicalPhotos: { type: [clinicalPhotoSchema], default: [] },
  },
  { timestamps: true }
);

export default mongoose.models.Surgery || mongoose.model('Surgery', surgerySchema);
