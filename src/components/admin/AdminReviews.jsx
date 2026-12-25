'use client';

import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Trash2 } from 'lucide-react';

const AdminReviews = () => {
  const [reviews, setReviews] = useState([]);
  const [message, setMessage] = useState('');

  const load = async () => {
    try {
      const response = await axios.get('/api/reviews');
      setReviews(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      setMessage(error.response?.data?.message || 'Could not load reviews.');
    }
  };

  useEffect(() => {
    load();
  }, []);

  const remove = async (id) => {
    if (!window.confirm('Delete this review?')) return;
    try {
      await axios.delete(`/api/reviews/${id}`);
      setReviews((current) => current.filter((item) => item._id !== id));
    } catch (error) {
      setMessage(error.response?.data?.message || 'Could not delete the review.');
    }
  };

  return (
    <div className="space-y-3">
      <p className="text-base font-bold text-[#0f2557] dark:text-white">Patient reviews</p>
      {message ? <p className="text-sm text-rose-600">{message}</p> : null}
      {reviews.length === 0 ? <p className="text-sm text-slate-500">No reviews yet.</p> : null}
      {reviews.map((item) => (
        <article key={item._id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900">
          <p className="text-sm font-bold text-[#0f2557] dark:text-white">{item.name}</p>
          <p className="mt-1 text-xs text-amber-500">{'★'.repeat(item.rating || 0)}</p>
          <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{item.review}</p>
          <button
            type="button"
            onClick={() => remove(item._id)}
            className="mt-3 flex h-11 w-full items-center justify-center gap-1 rounded-full bg-rose-50 text-sm font-semibold text-rose-700"
          >
            <Trash2 className="h-4 w-4" />
            Delete review
          </button>
        </article>
      ))}
    </div>
  );
};

export default AdminReviews;
