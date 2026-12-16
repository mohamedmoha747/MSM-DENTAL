'use client';

import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Award, ChevronLeft, ChevronRight, Trophy } from 'lucide-react';

const staticAwards = [
  {
    id: 4,
    title: '39th IDA Tamil Nadu State Conference 2026',
    images: [
      '/images/award/ida-tn-2026-1.jpg',
      '/images/award/ida-tn-2026-2.jpg',
      '/images/award/ida-tn-2026-3.jpg',
    ],
  },
  {
    id: 1,
    title: 'Best Dental Clinic 2023',
    images: ['/images/award/award-image.png', '/images/award/certificate-1.png'],
  },
  {
    id: 2,
    title: 'Excellence in Implantology',
    images: ['/images/award/ECA-AWARD.png', '/images/award/certificate-2.png'],
  },
  {
    id: 3,
    title: 'Top Cosmetic Dentistry',
    images: ['/images/award/cme-award.png', '/images/award/certificate-3.png'],
  },
];

const AwardsAndCertifications = () => {
  const [savedAwards, setSavedAwards] = useState([]);
  const [index, setIndex] = useState(0);
  const [touchStart, setTouchStart] = useState(0);

  useEffect(() => {
    axios
      .get('/api/awards')
      .then((response) => {
        setSavedAwards(Array.isArray(response.data) ? response.data : []);
      })
      .catch(() => setSavedAwards([]));
  }, []);

  const slides = [
    ...staticAwards,
    ...savedAwards.map((award) => ({
      id: award._id,
      title: award.title,
      images: [award.image],
    })),
  ].flatMap((award) =>
    award.images.filter(Boolean).map((src) => ({
      id: `${award.id}-${src}`,
      src,
      title: award.title,
    }))
  );

  const active = slides[index] || slides[0];
  const total = slides.length;

  useEffect(() => {
    setIndex((current) => (total === 0 ? 0 : Math.min(current, total - 1)));
  }, [total]);

  const goTo = (nextIndex) => {
    if (!total) return;
    setIndex((nextIndex + total) % total);
  };

  if (!active) return null;

  return (
    <section className="bg-[#eef3fb] px-4 py-14 dark:bg-slate-900 md:py-20">
      <div className="mx-auto max-w-xl">
        <div className="mb-6 text-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-blue-100 px-4 py-1.5 text-sm font-semibold text-blue-700 dark:bg-blue-500/15 dark:text-blue-300">
            <Trophy className="h-4 w-4" />
            Achievements
          </span>
          <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 dark:text-white md:text-4xl">
            Awards & Certifications
          </h2>
          <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-slate-500 dark:text-slate-300 md:text-base">
            Recognition for our commitment to quality dental care, patient satisfaction, and clinical excellence.
          </p>
          <div className="mx-auto mt-4 h-1 w-12 rounded-full bg-blue-600" />
        </div>

        <div className="rounded-[28px] bg-white p-3 shadow-xl shadow-slate-200/70 dark:bg-slate-800 dark:shadow-none md:p-4">
          <div
            className="relative overflow-hidden rounded-2xl bg-slate-100 dark:bg-slate-700"
            onTouchStart={(event) => setTouchStart(event.touches[0].clientX)}
            onTouchEnd={(event) => {
              const distance = event.changedTouches[0].clientX - touchStart;
              if (distance > 40) goTo(index - 1);
              if (distance < -40) goTo(index + 1);
            }}
          >
            <img
              src={active.src}
              alt={active.title}
              className={`h-56 w-full sm:h-72 md:h-80 ${
                active.src.includes('.png') ? 'object-contain' : 'object-cover'
              }`}
            />
            <button
              type="button"
              onClick={() => goTo(index - 1)}
              aria-label="Previous award"
              className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white text-slate-700 shadow-md"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => goTo(index + 1)}
              aria-label="Next award"
              className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white text-slate-700 shadow-md"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
            <span className="absolute bottom-3 right-3 rounded-full bg-slate-900/75 px-3 py-1 text-xs font-semibold text-white">
              {index + 1} / {total}
            </span>
          </div>

          <div className="flex items-center gap-3 px-2 pb-2 pt-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-300">
              <Award className="h-5 w-5" />
            </span>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">{active.title}</h3>
          </div>

          <div className="mt-3 flex gap-2 overflow-x-auto px-1 pb-1">
            {slides.map((slide, slideIndex) => (
              <button
                key={slide.id}
                type="button"
                onClick={() => goTo(slideIndex)}
                aria-label={`Show ${slide.title}`}
                className={`h-16 w-24 shrink-0 overflow-hidden rounded-xl border-2 ${
                  slideIndex === index ? 'border-blue-600' : 'border-transparent opacity-80'
                }`}
              >
                <img src={slide.src} alt="" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>

          <div className="flex items-center justify-center gap-2 py-3">
            {slides.map((slide, slideIndex) => (
              <button
                key={`${slide.id}-dot`}
                type="button"
                onClick={() => goTo(slideIndex)}
                aria-label={`Award ${slideIndex + 1}`}
                className={`h-2 rounded-full transition-all ${
                  slideIndex === index ? 'w-6 bg-blue-600' : 'w-2 bg-slate-300 dark:bg-slate-500'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default AwardsAndCertifications;
