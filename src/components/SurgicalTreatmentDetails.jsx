'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import axios from 'axios';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon,
  Stethoscope,
} from 'lucide-react';
import BeforeAfterGallery from './BeforeAfterGallery';
import { getSurgicalTreatmentBySlug, surgicalTreatments } from '../data/surgicalTreatments';

const ClinicalPhotoCarousel = ({ photos = [], treatmentTitle = '' }) => {
  const [index, setIndex] = useState(0);
  const [touchStart, setTouchStart] = useState(0);

  const total = photos.length;
  const active = photos[index] || photos[0];

  useEffect(() => {
    setIndex((current) => (total === 0 ? 0 : Math.min(current, total - 1)));
  }, [total]);

  const goTo = (nextIndex) => {
    if (!total) return;
    setIndex((nextIndex + total) % total);
  };

  if (!active) return null;

  return (
    <div className="rounded-[28px] bg-white p-3 shadow-xl shadow-slate-200/70 dark:bg-slate-800 dark:shadow-none md:p-5">
      <div
        className="relative aspect-[4/3] w-full max-h-[380px] overflow-hidden rounded-2xl bg-slate-100 dark:bg-slate-700 sm:aspect-auto sm:h-72 sm:max-h-none md:h-80 lg:h-[26rem]"
        onTouchStart={(event) => setTouchStart(event.touches[0].clientX)}
        onTouchEnd={(event) => {
          const distance = event.changedTouches[0].clientX - touchStart;
          if (distance > 40) goTo(index - 1);
          if (distance < -40) goTo(index + 1);
        }}
      >
        {active.src ? (
          <img
            src={active.src}
            alt={active.alt || `${treatmentTitle} clinical photograph ${index + 1}`}
            loading="lazy"
            decoding="async"
            className="absolute inset-0 h-full w-full object-contain"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center px-6 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/90 text-blue-600 shadow-sm dark:bg-slate-800 dark:text-blue-300">
              <ImageIcon className="h-6 w-6" />
            </div>
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              Clinical Photograph {index + 1}
            </p>
            <p className="mt-1 max-w-sm text-xs leading-5 text-slate-500 dark:text-slate-400">
              Consented clinical case photograph will appear here once uploaded.
            </p>
          </div>
        )}

        {total > 1 ? (
          <>
            <button
              type="button"
              onClick={() => goTo(index - 1)}
              aria-label="Previous clinical photograph"
              className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white text-slate-700 shadow-md transition hover:text-blue-600"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => goTo(index + 1)}
              aria-label="Next clinical photograph"
              className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white text-slate-700 shadow-md transition hover:text-blue-600"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        ) : null}

        <span className="absolute bottom-3 right-3 rounded-full bg-slate-900/75 px-3 py-1 text-xs font-semibold text-white">
          {index + 1} / {total}
        </span>
      </div>

      {active.caption ? (
        <p className="mt-3 text-center text-sm font-medium text-slate-600 dark:text-slate-300">
          {active.caption}
        </p>
      ) : null}

      {total > 1 ? (
        <>
          <div className="mt-3 flex justify-center gap-2 overflow-x-auto px-1 pb-1">
            {photos.map((photo, photoIndex) => (
              <button
                key={photo.id}
                type="button"
                onClick={() => goTo(photoIndex)}
                aria-label={`Show clinical photograph ${photoIndex + 1}`}
                className={`flex h-16 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl border-2 bg-slate-100 dark:bg-slate-700 ${
                  photoIndex === index ? 'border-blue-600' : 'border-transparent opacity-80'
                }`}
              >
                {photo.src ? (
                  <img
                    src={photo.src}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-300">
                    Photo {photoIndex + 1}
                  </span>
                )}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-center gap-2 pt-3 pb-1">
            {photos.map((photo, photoIndex) => (
              <button
                key={`${photo.id}-dot`}
                type="button"
                onClick={() => goTo(photoIndex)}
                aria-label={`Clinical photograph ${photoIndex + 1}`}
                className={`h-2 rounded-full transition-all ${
                  photoIndex === index ? 'w-6 bg-blue-600' : 'w-2 bg-slate-300 dark:bg-slate-500'
                }`}
              />
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
};

const SurgicalTreatmentDetails = ({ slug }) => {
  const staticTreatment = getSurgicalTreatmentBySlug(slug);
  const [dynamicTreatment, setDynamicTreatment] = useState(null);
  const [loading, setLoading] = useState(!staticTreatment);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (staticTreatment) {
      setLoading(false);
      return;
    }
    setLoading(true);
    axios
      .get(`/api/surgeries/${encodeURIComponent(slug)}`)
      .then((response) => setDynamicTreatment(response.data || null))
      .catch(() => setDynamicTreatment(null))
      .finally(() => setLoading(false));
  }, [slug, staticTreatment]);

  const treatment = staticTreatment || dynamicTreatment;

  if (loading) {
    return (
      <section className="min-h-screen bg-gradient-to-b from-[#7caeff] via-[#d7e6ff] to-white dark:from-slate-900 dark:via-slate-900 dark:to-slate-900 px-4 pt-28 pb-20 dark:bg-slate-900">
        <div className="mx-auto max-w-2xl rounded-[28px] bg-white p-8 text-center shadow-xl dark:bg-slate-800 md:p-12">
          <p className="text-sm font-medium text-slate-600 dark:text-slate-300">Loading surgical treatment...</p>
        </div>
      </section>
    );
  }

  if (!treatment) {
    return (
      <section className="min-h-screen bg-gradient-to-b from-[#7caeff] via-[#d7e6ff] to-white dark:from-slate-900 dark:via-slate-900 dark:to-slate-900 px-4 pt-28 pb-20 dark:bg-slate-900">
        <div className="mx-auto max-w-2xl rounded-[28px] bg-white p-8 text-center shadow-xl dark:bg-slate-800 md:p-12">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white md:text-3xl">
            Surgical treatment not found
          </h1>
          <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">
            Please return to Our Surgical Treatments and select a treatment to view its details.
          </p>
          <Link
            href="/#surgical-treatments"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-primary-600"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Surgical Treatments
          </Link>
        </div>
      </section>
    );
  }

  const otherTreatment = surgicalTreatments.find((item) => item.slug !== treatment.slug);

  return (
    <section className="bg-gradient-to-b from-[#7caeff] via-[#d7e6ff] to-white dark:from-slate-900 dark:via-slate-900 dark:to-slate-900 px-4 pt-24 pb-12 text-slate-900 dark:bg-slate-900 dark:text-slate-100 md:pt-28 md:pb-16">
      <div className="mx-auto max-w-5xl space-y-10 md:space-y-12">
        {/* Top Navigation + Header */}
        <div>
          <Link
            href="/#surgical-treatments"
            className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:border-blue-300 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Surgical Treatments
          </Link>

          <div className="mt-6 text-center">
            <span className="inline-flex items-center gap-2 rounded-full bg-blue-100 px-4 py-1.5 text-sm font-semibold text-blue-700 dark:bg-blue-500/15 dark:text-blue-300">
              <Stethoscope className="h-4 w-4" />
              Treatment {treatment.id} · {treatment.category}
            </span>
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 dark:text-white md:text-4xl lg:text-5xl">
              {treatment.title}
            </h1>
            <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-300 md:text-base">
              {treatment.shortDescription}
            </p>
            <div className="mx-auto mt-4 h-1 w-12 rounded-full bg-blue-600" />
          </div>
        </div>

        {/* Overview & Treatment Photograph */}
        <div className="grid grid-cols-1 gap-6 rounded-[28px] bg-white p-5 shadow-xl shadow-slate-200/70 dark:bg-slate-800 dark:shadow-none md:grid-cols-2 md:items-center md:gap-8 md:p-8">
          <div className="relative aspect-[4/3] w-full max-h-[340px] overflow-hidden rounded-2xl bg-slate-100 dark:bg-slate-700 sm:aspect-auto sm:h-72 sm:max-h-none md:h-80">
            {treatment.treatmentImage ? (
              <img
                src={treatment.treatmentImage}
                alt={treatment.treatmentImageAlt || treatment.title}
                className="absolute inset-0 h-full w-full object-contain"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center px-6 text-center">
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/90 text-blue-600 shadow-sm dark:bg-slate-800 dark:text-blue-300">
                  <ImageIcon className="h-6 w-6" />
                </div>
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                  Treatment Photograph
                </p>
                <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
                  Main clinical photograph for {treatment.title} will appear here.
                </p>
              </div>
            )}
          </div>

          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white md:text-2xl">
              Treatment Overview
            </h2>
            <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-300 md:text-base">
              {treatment.overview}
            </p>

            {treatment.clinicalHighlights?.length ? (
              <ul className="mt-5 space-y-2.5">
                {treatment.clinicalHighlights.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-sm leading-6 text-slate-700 dark:text-slate-200"
                  >
                    <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </div>

        {/* Before & After Comparison Gallery */}
        <div>
          <div className="mb-5 text-center">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white md:text-3xl">
              Before &amp; After Clinical Cases
            </h2>
            <p className="mx-auto mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
              Compare pre-operative and documented post-operative photographs side by side or with the interactive comparison slider.
            </p>
          </div>
          <BeforeAfterGallery
            cases={treatment.beforeAfterCases}
            treatmentTitle={treatment.title}
            clinicalNotice={treatment.clinicalNotice}
          />
        </div>

        {/* Additional Clinical Case Photographs */}
        <div>
          <div className="mb-5 text-center">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white md:text-3xl">
              Clinical Case Photographs
            </h2>
            <p className="mx-auto mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
              Additional clinical documentation and follow-up views for {treatment.title}.
            </p>
          </div>
          <ClinicalPhotoCarousel
            photos={treatment.clinicalPhotos}
            treatmentTitle={treatment.title}
          />
        </div>

        {/* Footer Navigation / Other Surgical Treatment */}
        <div className="flex flex-col items-center justify-between gap-4 rounded-[28px] bg-white p-6 shadow-xl shadow-slate-200/70 dark:bg-slate-800 dark:shadow-none sm:flex-row">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-300">
              Personalized Consultation
            </p>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              Schedule a clinical evaluation with our surgical team to discuss your care plan.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {otherTreatment ? (
              <Link
                href={`/surgical-treatments/${otherTreatment.slug}`}
                className="inline-flex items-center justify-center rounded-full border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-blue-300 hover:text-blue-700 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100"
              >
                View {otherTreatment.title}
              </Link>
            ) : null}
            <Link
              href="/contact"
              className="inline-flex items-center justify-center rounded-full bg-primary-500 px-5 py-2.5 text-sm font-semibold text-white shadow-md transition hover:bg-primary-600"
            >
              Book Consultation
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default SurgicalTreatmentDetails;
