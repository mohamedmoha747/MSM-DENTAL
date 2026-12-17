import mongoose from 'mongoose';
import { connectDB } from './db';
import Award from './models/Award';

const imagePattern = /^data:image\/(jpeg|png|webp);base64,/;

export async function listAwards() {
  await connectDB();
  return Award.find().sort({ createdAt: -1 }).select('title image createdAt');
}

export async function createAward(body) {
  await connectDB();
  const title = String(body?.title || '').trim();
  const image = String(body?.image || '');

  if (!title || title.length > 120) {
    return { status: 400, body: { message: 'Enter an award title (120 characters or less).' } };
  }
  if (!imagePattern.test(image) || image.length > 1500000) {
    return { status: 400, body: { message: 'Choose a JPG, PNG, or WEBP image under 1.5 MB.' } };
  }

  const created = await Award.create({ title, image });
  return {
    status: 201,
    body: { _id: created._id, title: created.title, image: created.image, createdAt: created.createdAt },
  };
}

export async function updateAward(id, body) {
  await connectDB();
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return { status: 404, body: { message: 'Award not found' } };
  }

  const award = await Award.findById(id);
  if (!award) return { status: 404, body: { message: 'Award not found' } };

  const title = String(body?.title ?? award.title).trim();
  const image = body?.image ? String(body.image) : award.image;

  if (!title || title.length > 120) {
    return { status: 400, body: { message: 'Enter an award title (120 characters or less).' } };
  }
  if (!imagePattern.test(image) || image.length > 1500000) {
    return { status: 400, body: { message: 'Choose a JPG, PNG, or WEBP image under 1.5 MB.' } };
  }

  award.title = title;
  award.image = image;
  await award.save();

  return {
    status: 200,
    body: { _id: award._id, title: award.title, image: award.image, createdAt: award.createdAt },
  };
}

export async function deleteAward(id) {
  await connectDB();
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return { status: 404, body: { message: 'Award not found' } };
  }
  const deleted = await Award.findByIdAndDelete(id);
  if (!deleted) return { status: 404, body: { message: 'Award not found' } };
  return { status: 200, body: { message: 'Award deleted' } };
}
