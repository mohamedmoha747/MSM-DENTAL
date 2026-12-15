'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { fetchReview } from '../utils/reviewsStore';

const ReviewDetails = () => {
  const { id } = useParams();
  const [review, setReview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    const loadReview = async () => {
      const data = await fetchReview(id);
      if (!data) setNotFound(true);
      else setReview(data);
      setLoading(false);
    };

    loadReview();
  }, [id]);

  return (
    <section className="min-h-screen pt-28 pb-16 px-4 bg-accent-50 dark:bg-slate-900">
      <div className="container mx-auto max-w-3xl">
        <Link href="/#testimonials" className="text-sm font-semibold text-primary-600 dark:text-blue-300 hover:underline">
          Back to testimonials
        </Link>

        {loading ? (
          <p className="mt-10 text-gray-600 dark:text-gray-300">Loading review...</p>
        ) : notFound || !review ? (
          <div className="mt-10 rounded-2xl bg-white dark:bg-slate-800 p-8 shadow-md">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Review not found</h1>
            <p className="mt-3 text-gray-600 dark:text-gray-300">This review is no longer available.</p>
          </div>
        ) : (
          <article className="mt-8 rounded-2xl bg-white dark:bg-slate-800 p-8 shadow-md">
            <p className="text-sm uppercase tracking-[0.2em] text-primary-600 dark:text-blue-300 font-semibold">Patient review</p>
            <h1 className="mt-3 text-3xl md:text-4xl font-bold text-gray-900 dark:text-white">{review.name}</h1>
            {(review.city || review.branch) && (
              <p className="mt-2 text-sm text-gray-500 dark:text-gray-300">
                {[review.city, review.branch].filter(Boolean).join(' · ')}
              </p>
            )}
            <div className="mt-4 text-2xl text-yellow-400" aria-label={`${review.rating} out of 5 stars`}>
              {'★'.repeat(review.rating)}
              <span className="text-gray-300 dark:text-slate-600">{'★'.repeat(5 - review.rating)}</span>
            </div>
            <p className="mt-6 text-base md:text-lg leading-relaxed text-gray-700 dark:text-gray-200 whitespace-pre-wrap">
              {review.review}
            </p>
          </article>
        )}
      </div>
    </section>
  );
};

export default ReviewDetails;
