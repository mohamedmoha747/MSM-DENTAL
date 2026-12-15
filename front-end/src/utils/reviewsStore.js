'use client';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
const STORAGE_KEY = 'msm-dental-reviews';

const sortNewestFirst = (reviews) =>
  [...reviews].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

export const readLocalReviews = () => {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(parsed) ? sortNewestFirst(parsed) : [];
  } catch (error) {
    return [];
  }
};

const writeLocalReviews = (reviews) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(reviews));
};

export const fetchReviews = async () => {
  try {
    const response = await fetch(`${API_URL}/api/reviews`, { signal: AbortSignal.timeout(8000) });
    if (!response.ok) throw new Error('unavailable');
    const data = await response.json();
    if (!Array.isArray(data)) throw new Error('unavailable');
    return sortNewestFirst(data);
  } catch (error) {
    return readLocalReviews();
  }
};

export const fetchReview = async (id) => {
  const local = readLocalReviews().find((item) => item._id === id);
  if (local) return local;

  try {
    const response = await fetch(`${API_URL}/api/reviews/${id}`, { signal: AbortSignal.timeout(8000) });
    if (response.ok) return await response.json();
  } catch (error) {
    // The clinic API does not have this review.
  }

  return null;
};

export const createReview = async ({ name, review, rating, city = '', branch = '' }) => {
  const payload = {
    name: name.trim(),
    review: review.trim(),
    rating: Number(rating),
    city: city.trim(),
    branch: branch.trim(),
  };

  try {
    const response = await fetch(`${API_URL}/api/reviews`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(8000),
    });
    const data = await response.json().catch(() => ({}));

    if (response.ok) return data;
    if (response.status === 400) {
      throw new Error(data.message || 'Enter your name, a rating, and your review.');
    }
  } catch (error) {
    if (error.message && error.message.startsWith('Enter your name')) throw error;
  }

  const created = {
    _id: crypto.randomUUID(),
    ...payload,
    createdAt: new Date().toISOString(),
  };
  writeLocalReviews([created, ...readLocalReviews()]);
  return created;
};
