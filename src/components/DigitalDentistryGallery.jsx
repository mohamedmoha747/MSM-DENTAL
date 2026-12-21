'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, ScanLine } from 'lucide-react';

const DigitalDentistryGallery = ({ slides = [] }) => {
  const [index, setIndex] = useState(0);
  const [touchStart, setTouchStart] = useState(0);
  const [imageReady, setImageReady] = useState(false);
  const imageRef = useRef(null);

  const total = slides.length;
  const active = slides[index] || slides[0];

  useEffect(() => {
    setIndex((current) => (total === 0 ? 0 : Math.min(current, total - 1)));
  }, [total]);

  useEffect(() => {
    const image = imageRef.current;
    setImageReady(Boolean(image?.complete && image.naturalWidth > 0));
  }, [active?.src]);

  const goTo = (nextIndex) => {
    if (!total) return;
    setIndex((nextIndex + total) % total);
  };

  return (
    <section className="bg-gradient-to-b from-[#7caeff] via-[#d7e6ff] to-white px-4 py-14 dark:from-slate-900 dark:via-slate-900 dark:to-slate-900 md:py-20">
      <div className="mx-auto max-w-xl lg:max-w-5xl">
        <div className="mb-6 text-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-blue-100 px-4 py-1.5 text-sm font-semibold text-blue-700 dark:bg-blue-500/15 dark:text-blue-300">
            <ScanLine className="h-4 w-4" />
            Advanced Technology
          </span>
          <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 dark:text-white md:text-4xl">
            Digital Dentistry
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-300 md:text-base">
            Precision care powered by dental lasers, modern digital equipment, and advanced intraoral scanners.
          </p>
          <div className="mx-auto mt-4 h-1 w-12 rounded-full bg-blue-600" />
        </div>

        <div className="rounded-[28px] bg-white p-3 shadow-xl shadow-slate-200/70 dark:bg-slate-800 dark:shadow-none md:p-4">
          {active ? (
            <>
              <div
                className="relative aspect-[4/3] w-full max-h-[400px] overflow-hidden rounded-2xl bg-slate-100 dark:bg-slate-700 sm:aspect-auto sm:h-72 sm:max-h-none md:h-80 lg:h-[28rem]"
                onTouchStart={(event) => setTouchStart(event.touches[0].clientX)}
                onTouchEnd={(event) => {
                  const distance = event.changedTouches[0].clientX - touchStart;
                  if (distance > 40) goTo(index - 1);
                  if (distance < -40) goTo(index + 1);
                }}
              >
                <img
                  ref={imageRef}
                  src={active.src}
                  alt={active.title || 'Digital dentistry'}
                  decoding="async"
                  onLoad={() => setImageReady(true)}
                  className={`absolute inset-0 h-full w-full object-contain transition-opacity duration-300 ${
                    imageReady ? 'opacity-100' : 'opacity-0'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => goTo(index - 1)}
                  aria-label="Previous digital dentistry photo"
                  className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white text-slate-700 shadow-md"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() => goTo(index + 1)}
                  aria-label="Next digital dentistry photo"
                  className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white text-slate-700 shadow-md"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
                <span className="absolute bottom-3 right-3 rounded-full bg-slate-900/75 px-3 py-1 text-xs font-semibold text-white">
                  {index + 1} / {total}
                </span>
              </div>

              {active.title ? (
                <p className="mt-3 text-center text-base font-semibold tracking-wide text-blue-700 dark:text-blue-300">
                  {active.title}
                </p>
              ) : null}

              <div className="mt-3 flex gap-2 overflow-x-auto px-1 pb-1">
                {slides.map((slide, slideIndex) => (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => goTo(slideIndex)}
                    aria-label={`Show ${slide.title || `photo ${slideIndex + 1}`}`}
                    className={`h-16 w-24 shrink-0 overflow-hidden rounded-xl border-2 ${
                      slideIndex === index ? 'border-blue-600' : 'border-transparent opacity-80'
                    }`}
                  >
                    <img
                      src={slide.src}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full bg-slate-100 object-contain dark:bg-slate-700"
                    />
                  </button>
                ))}
              </div>

              <div className="flex items-center justify-center gap-2 py-3">
                {slides.map((slide, slideIndex) => (
                  <button
                    key={`${slide.id}-dot`}
                    type="button"
                    onClick={() => goTo(slideIndex)}
                    aria-label={`Digital dentistry photo ${slideIndex + 1}`}
                    className={`h-2 rounded-full transition-all ${
                      slideIndex === index ? 'w-6 bg-blue-600' : 'w-2 bg-slate-300 dark:bg-slate-500'
                    }`}
                  />
                ))}
              </div>
            </>
          ) : (
            <div className="flex aspect-[4/3] w-full max-h-[400px] items-center justify-center rounded-2xl bg-slate-100 px-6 text-center text-sm font-medium text-slate-500 dark:bg-slate-700 dark:text-slate-300 sm:aspect-auto sm:h-72 sm:max-h-none md:h-80 lg:h-[28rem]">
              Digital dentistry photos will appear here.
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default DigitalDentistryGallery;
