'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { fetchReviews } from '../utils/reviewsStore';

const ReviewsPage = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadReviews = async () => {
      setReviews(await fetchReviews());
      setLoading(false);
    };

    loadReviews();
  }, []);

  return (
    <section className="min-h-screen pt-28 pb-16 px-4 bg-accent-50 dark:bg-slate-900">
      <div className="container mx-auto max-w-4xl">
        <Link href="/#testimonials" className="text-sm font-semibold text-primary-600 dark:text-blue-300 hover:underline">
          Back to testimonials
        </Link>
        <h1 className="mt-6 text-3xl md:text-5xl font-bold text-gray-900 dark:text-white">All reviews</h1>

        {loading ? (
          <p className="mt-8 text-gray-600 dark:text-gray-300">Loading reviews...</p>
        ) : reviews.length === 0 ? (
          <p className="mt-8 text-gray-600 dark:text-gray-300">No reviews yet.</p>
        ) : (
          <div className="mt-8 space-y-5">
            {reviews.map((item) => (
              <article key={item._id} className="rounded-[28px] bg-white p-6 shadow-[0_18px_40px_rgba(15,37,87,0.12)] dark:bg-slate-800">
                <div className="text-yellow-400" aria-label={`${item.rating} out of 5 stars`}>
                  {'★'.repeat(item.rating)}
                  <span className="text-gray-300 dark:text-slate-600">{'★'.repeat(5 - item.rating)}</span>
                </div>
                <p className="mt-4 text-gray-700 dark:text-gray-200 leading-relaxed whitespace-pre-wrap">{item.review}</p>
                <p className="mt-4 font-semibold text-gray-900 dark:text-white">- {item.name}</p>
                <Link href={`/reviews/${item._id}`} className="mt-4 inline-flex text-sm font-semibold text-primary-600 dark:text-blue-300 hover:underline">
                  View full review
                </Link>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default ReviewsPage;
