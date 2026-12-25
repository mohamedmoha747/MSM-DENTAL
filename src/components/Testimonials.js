'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { createReview, fetchReviews } from '../utils/reviewsStore';

const emptyForm = { name: '', city: '', branch: '', review: '', rating: 5 };
const branches = ['Adirampattinam', 'Pattukkottai'];

const Stars = ({ rating, onSelect, size = 'text-base' }) => (
  <div className="flex gap-0.5" aria-label={`${rating} out of 5 stars`}>
    {[1, 2, 3, 4, 5].map((value) => {
      const className = `${size} leading-none ${value <= rating ? 'text-amber-400' : 'text-gray-300'}`;
      if (!onSelect) {
        return (
          <span key={value} className={className}>
            ★
          </span>
        );
      }
      return (
        <button
          key={value}
          type="button"
          onClick={() => onSelect(value)}
          className={`${className} cursor-pointer`}
          aria-label={`${value} star${value > 1 ? 's' : ''}`}
        >
          ★
        </button>
      );
    })}
  </div>
);

const inputClass =
  'w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20';

const Testimonials = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [form, setForm] = useState(emptyForm);

  const loadReviews = async () => {
    const data = await fetchReviews();
    setReviews(data);
    setLoading(false);
  };

  useEffect(() => {
    loadReviews();
  }, []);

  const closeForm = () => {
    setShowForm(false);
    setFormError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError('');
    setSubmitting(true);

    try {
      const data = await createReview(form);
      setReviews((current) => [data, ...current.filter((item) => item._id !== data._id)]);
      setForm(emptyForm);
      setShowForm(false);
    } catch (error) {
      setFormError(error.message || 'Could not save this review.');
    } finally {
      setSubmitting(false);
    }
  };

  const preview = reviews.slice(0, 3);
  const reviewCount = reviews.length;
  const average = reviewCount
    ? reviews.reduce((total, item) => total + Number(item.rating || 0), 0) / reviewCount
    : 0;
  const summaryStars = reviewCount ? Math.round(average) : 0;

  return (
    <section id="testimonials" className="scroll-mt-24 bg-[#f6f7f4] px-4 py-16 md:py-20 dark:bg-slate-900">
      <div className="container mx-auto max-w-6xl">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary-600">Customer Reviews</p>
            <h2 className="mt-2 text-3xl font-bold text-gray-950 md:text-4xl dark:text-white">Customer Reviews</h2>
            <p className="mt-2 text-sm text-gray-500 dark:text-gray-300">Share your experience with MSM Dental.</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2 text-sm text-gray-700">
              <Stars rating={summaryStars} size="text-sm" />
              <span>
                {reviewCount === 0 ? 'No reviews yet' : average.toFixed(1)} ({reviewCount}{' '}
                {reviewCount === 1 ? 'review' : 'reviews'})
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                setShowForm(true);
                setFormError('');
              }}
              className="inline-flex items-center gap-2 rounded-full bg-primary-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-700"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M12 20h9" />
                <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4 11.5-11.5z" />
              </svg>
              Write a Review
            </button>
          </div>
        </div>

        {loading ? (
          <p className="py-16 text-center text-sm text-gray-500">Loading reviews...</p>
        ) : preview.length === 0 ? (
          <p className="py-16 text-center text-sm text-gray-500">No reviews yet. Be the first to share your experience.</p>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {preview.map((item) => (
              <article key={item._id} className="flex flex-col rounded-[28px] bg-white p-6 shadow-[0_18px_40px_rgba(15,37,87,0.12)]">
                <Stars rating={item.rating} />
                <p className="mt-4 line-clamp-4 text-sm leading-relaxed text-gray-700">"{item.review}"</p>
                <p className="mt-4 font-heading text-base font-bold text-[#0f2557]">{item.name}</p>
                {(item.city || item.branch) && (
                  <p className="mt-1 text-xs text-gray-500">{[item.city, item.branch].filter(Boolean).join(' · ')}</p>
                )}
                <Link href={`/reviews/${item._id}`} className="mt-4 text-sm font-semibold text-primary-600 hover:underline">
                  View full review
                </Link>
              </article>
            ))}
          </div>
        )}

        {reviews.length > 3 && (
          <div className="mt-8 text-center">
            <Link href="/reviews" className="text-sm font-semibold text-primary-600 hover:underline">
              View all reviews
            </Link>
          </div>
        )}
      </div>

      {showForm && (
        <div className="fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto bg-slate-900/45 px-4 py-8">
          <form onSubmit={handleSubmit} className="w-full max-w-2xl rounded-2xl border border-blue-100 bg-white p-6 text-gray-900 shadow-2xl md:p-8">
            <h3 className="text-lg font-bold text-gray-950">Share Your Experience with MSM Dental</h3>

            <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-800">
                  Your Name <span className="text-primary-600">*</span>
                </label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                  placeholder="e.g. Ramesh K."
                  maxLength={80}
                  required
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-800">City / State</label>
                <input
                  type="text"
                  value={form.city}
                  onChange={(event) => setForm((current) => ({ ...current, city: event.target.value }))}
                  placeholder="e.g. Pattukkottai, Tamil Nadu"
                  maxLength={80}
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-800">Branch</label>
                <select
                  value={form.branch}
                  onChange={(event) => setForm((current) => ({ ...current, branch: event.target.value }))}
                  className={inputClass}
                >
                  <option value="">Select a branch</option>
                  {branches.map((branch) => (
                    <option key={branch} value={branch}>
                      {branch}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-800">Rating</label>
                <Stars
                  rating={form.rating}
                  size="text-2xl"
                  onSelect={(rating) => setForm((current) => ({ ...current, rating }))}
                />
              </div>
            </div>

            <div className="mt-5">
              <label className="mb-2 block text-sm font-medium text-gray-800">
                Your Review <span className="text-primary-600">*</span>
              </label>
              <textarea
                value={form.review}
                onChange={(event) => setForm((current) => ({ ...current, review: event.target.value }))}
                placeholder="Tell us about your visit, the treatment, and how the clinic cared for you..."
                maxLength={1000}
                rows="4"
                required
                className={`${inputClass} resize-y`}
              />
            </div>

            {formError && <p className="mt-3 text-sm text-red-600">{formError}</p>}

            <div className="mt-6 flex items-center justify-end gap-4">
              <button type="button" onClick={closeForm} className="text-sm font-medium text-gray-600 hover:text-gray-900">
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="rounded-full bg-primary-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-700 disabled:opacity-60"
              >
                {submitting ? 'Publishing...' : 'Publish Review'}
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
};

export default Testimonials;
