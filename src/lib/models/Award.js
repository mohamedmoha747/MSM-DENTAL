import mongoose from 'mongoose';

const awardSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    image: { type: String, required: true },
  },
  { timestamps: true }
);

export default mongoose.models.Award || mongoose.model('Award', awardSchema);
