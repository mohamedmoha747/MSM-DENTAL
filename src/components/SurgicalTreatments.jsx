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

  return (
    <section
      id="surgical-treatments"
      className="scroll-mt-24 bg-gradient-to-b from-[#7caeff] via-[#d7e6ff] to-white px-4 py-14 dark:from-slate-900 dark:via-slate-900 dark:to-slate-900 md:py-20"
    >
      <div className="mx-auto max-w-6xl">
        {/* Section Header */}
        <div className="mb-10 text-center md:mb-14">
          <span className="inline-flex items-center gap-2 rounded-full bg-blue-100 px-4 py-1.5 text-sm font-semibold text-blue-700 dark:bg-blue-500/15 dark:text-blue-300">
            <Stethoscope className="h-4 w-4" />
            Surgical Care
          </span>
          <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 dark:text-white md:text-4xl">
            Our Surgical Treatments
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-300 md:text-base">
            Specialized surgical care supported by clinical expertise and personalized treatment planning.
          </p>
          <div className="mx-auto mt-4 h-1 w-12 rounded-full bg-blue-600" />
        </div>

        {/* Two Balanced Treatment Cards */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-8">
          {allTreatments.map((treatment) => (
            <motion.article
              key={treatment.slug}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45 }}
              whileHover={{ y: -6 }}
              className="flex h-full flex-col overflow-hidden rounded-[28px] bg-white p-4 shadow-xl shadow-slate-200/70 transition-shadow duration-300 hover:shadow-2xl dark:bg-slate-800 dark:shadow-none md:p-6"
            >
              {/* Main Treatment Image / Neutral Placeholder */}
              <div className="relative aspect-[4/3] w-full max-h-[320px] overflow-hidden rounded-2xl bg-slate-100 dark:bg-slate-700 sm:aspect-auto sm:h-64 sm:max-h-none md:h-72">
                {treatment.treatmentImage ? (
                  <img
                    src={treatment.treatmentImage}
                    alt={treatment.treatmentImageAlt || treatment.title}
                    loading="lazy"
                    decoding="async"
                    className="absolute inset-0 h-full w-full object-contain transition-transform duration-300 hover:scale-[1.02]"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center px-6 text-center">
                    <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/90 text-blue-600 shadow-sm dark:bg-slate-800 dark:text-blue-300">
                      <ImageIcon className="h-6 w-6" />
                    </div>
                    <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                      {treatment.title}
                    </p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      Clinical treatment photograph placeholder
                    </p>
                  </div>
                )}
                <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-blue-700 shadow-sm dark:bg-slate-900/85 dark:text-blue-300">
                  Treatment {treatment.id}
                </span>
              </div>

              {/* Card Body */}
              <div className="flex flex-1 flex-col pt-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-300">
                  {treatment.category}
                </p>
                <h3 className="mt-1.5 text-xl font-bold text-slate-900 dark:text-white md:text-2xl">
                  {treatment.title}
                </h3>
                <p className="mt-3 flex-1 text-sm leading-6 text-slate-600 dark:text-slate-300 md:text-base">
                  {treatment.shortDescription}
                </p>

                <div className="mt-6 flex items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-700">
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Includes Before &amp; After Gallery
                  </span>
                  <Link
                    href={`/surgical-treatments/${treatment.slug}`}
                    className="inline-flex items-center gap-2 rounded-full bg-primary-500 px-5 py-2.5 text-sm font-semibold text-white shadow-md transition hover:bg-primary-600 hover:shadow-lg"
                  >
                    View Details
                    <ArrowRight className="h-4 w-4" />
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
