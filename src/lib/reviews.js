import mongoose from 'mongoose';
import { connectDB } from './db';
import Review from './models/Review';

const validReview = ({ name, review, city, rating }) =>
  name &&
  name.length <= 80 &&
  review &&
  review.length <= 1000 &&
  city.length <= 80 &&
  Number.isInteger(rating) &&
  rating >= 1 &&
  rating <= 5;

export async function listReviews() {
  await connectDB();
  return Review.find().sort({ createdAt: -1 });
}

export async function getReview(id) {
  await connectDB();
  if (!mongoose.Types.ObjectId.isValid(id)) return null;
  return Review.findById(id);
}

export async function createReview(body) {
  await connectDB();
  const name = String(body?.name || '').trim();
  const review = String(body?.review || '').trim();
  const city = String(body?.city || '').trim();
  const branch = String(body?.branch || '').trim();
  const rating = Number(body?.rating);

  if (!validReview({ name, review, city, rating })) {
    return { status: 400, body: { message: 'Enter your name, a rating from 1 to 5, and your review.' } };
  }

  const created = await Review.create({ name, review, rating, city, branch });
  return { status: 201, body: created };
}

export async function deleteReview(id) {
  await connectDB();
  if (!mongoose.Types.ObjectId.isValid(id)) return { status: 404, body: { message: 'Review not found.' } };
  const deleted = await Review.findByIdAndDelete(id);
  if (!deleted) return { status: 404, body: { message: 'Review not found.' } };
  return { status: 200, body: { ok: true } };
}
