'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import axios from 'axios';
import { motion } from 'framer-motion';
import { ArrowRight, Image as ImageIcon, Stethoscope } from 'lucide-react';
import { surgicalTreatments } from '../data/surgicalTreatments';

const SurgicalTreatments = () => {
  const [savedSurgeries, setSavedSurgeries] = useState([]);

  useEffect(() => {
    axios
      .get('/api/surgeries')
      .then((response) => {
        setSavedSurgeries(Array.isArray(response.data) ? response.data : []);
      })
      .catch(() => setSavedSurgeries([]));
  }, []);

  const allTreatments = [
    ...surgicalTreatments,
    ...savedSurgeries.map((item, idx) => ({
      ...item,
      id: String(surgicalTreatments.length + idx + 1).padStart(2, '0'),
    })),
  ];

  const gridColsClass =
    allTreatments.length >= 3
      ? 'grid-cols-1 gap-4 sm:gap-5 md:grid-cols-2 lg:grid-cols-3 lg:gap-6'
      : 'grid-cols-1 gap-4 sm:gap-5 md:grid-cols-2 lg:gap-6';

  return (
    <section
      id="surgical-treatments"
      className="scroll-mt-24 bg-gradient-to-b from-[#7caeff] via-[#d7e6ff] to-white px-4 py-10 dark:from-slate-900 dark:via-slate-900 dark:to-slate-900 md:py-16"
    >
      <div className="mx-auto max-w-6xl">
        {/* Section Header */}
        <div className="mb-7 text-center md:mb-10">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/85 px-3.5 py-1 text-xs font-semibold text-blue-700 shadow-sm dark:bg-blue-500/15 dark:text-blue-300 sm:text-sm">
            <Stethoscope className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            Surgical Care
          </span>
          <h2 className="mt-3 text-2xl font-bold tracking-tight text-[#0f2557] dark:text-white sm:text-3xl md:text-4xl">
            Our Surgical Treatments
          </h2>
          <p className="mx-auto mt-2 max-w-2xl text-xs leading-5 text-slate-700 dark:text-slate-300 sm:text-sm sm:leading-6 md:text-base">
            Specialized surgical care supported by clinical expertise and personalized treatment planning.
          </p>
          <div className="mx-auto mt-3 h-1 w-12 rounded-full bg-blue-600" />
        </div>

        {/* Responsive Balanced Treatment Cards */}
        <div className={`grid ${gridColsClass}`}>
          {allTreatments.map((treatment) => (
            <motion.article
              key={treatment.slug}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4 }}
              whileHover={{ y: -4 }}
              className="flex h-full flex-col overflow-hidden rounded-2xl border border-blue-100/80 bg-white p-3 shadow-lg shadow-blue-900/10 transition-shadow duration-300 hover:shadow-xl dark:border-slate-700 dark:bg-slate-800 dark:shadow-none sm:p-4 md:rounded-[24px] md:p-5"
            >
              {/* Compact 16:9 Treatment Image / Neutral Placeholder */}
              <div
                className={`relative aspect-video w-full overflow-hidden rounded-xl ${
                  treatment.treatmentImage
                    ? 'bg-slate-950'
                    : 'bg-slate-100 dark:bg-slate-700'
                }`}
              >
                {treatment.treatmentImage ? (
                  <img
                    src={treatment.treatmentImage}
                    alt={treatment.treatmentImageAlt || treatment.title}
                    loading="lazy"
                    decoding="async"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 hover:scale-[1.03]"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center px-4 text-center">
                    <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-white/90 text-blue-600 shadow-sm dark:bg-slate-800 dark:text-blue-300">
                      <ImageIcon className="h-5 w-5" />
                    </div>
                    <p className="text-xs font-semibold text-slate-700 dark:text-slate-200 sm:text-sm">
                      {treatment.title}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                      Clinical photograph placeholder
                    </p>
                  </div>
                )}
                <span className="absolute left-2.5 top-2.5 rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-semibold text-[#0f2557] shadow-sm backdrop-blur-sm dark:bg-slate-900/85 dark:text-blue-300">
                  Treatment {treatment.id}
                </span>
              </div>

              {/* Compact Card Body */}
              <div className="flex flex-1 flex-col pt-3 sm:pt-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-300">
                  {treatment.category}
                </p>
                <h3 className="mt-1 text-lg font-bold leading-snug text-[#0f2557] dark:text-white md:text-xl">
                  {treatment.title}
                </h3>
                <p className="mt-1.5 flex-1 text-xs leading-5 text-slate-600 line-clamp-3 dark:text-slate-300 sm:text-sm sm:leading-6">
                  {treatment.shortDescription}
                </p>

                {/* Balanced Single-Row Footer */}
                <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-slate-700">
                  <span className="min-w-0 truncate text-[11px] font-medium text-slate-500 dark:text-slate-400 sm:text-xs">
                    Before &amp; After Gallery
                  </span>
                  <Link
                    href={`/surgical-treatments/${treatment.slug}`}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#0f2557] px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 sm:px-4 sm:py-2 sm:text-sm"
                  >
                    View Details
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default SurgicalTreatments;
