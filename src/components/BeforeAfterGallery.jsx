'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Columns2,
  Image as ImageIcon,
  Info,
  SlidersHorizontal,
} from 'lucide-react';

const NeutralPlaceholder = ({ label, subtitle }) => (
  <div className="flex h-full w-full flex-col items-center justify-center px-6 text-center">
    <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/90 text-blue-600 shadow-sm dark:bg-slate-800 dark:text-blue-300">
      <ImageIcon className="h-6 w-6" />
    </div>
    <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">{label}</p>
    <p className="mt-1 max-w-xs text-xs leading-5 text-slate-500 dark:text-slate-400">{subtitle}</p>
  </div>
);

const ComparisonFrame = ({ src, alt, badgeText, badgeTone, placeholderTitle, placeholderSubtitle }) => (
  <div className="relative aspect-[4/3] w-full max-h-[320px] overflow-hidden rounded-2xl bg-slate-100 dark:bg-slate-700 sm:aspect-auto sm:h-72 sm:max-h-none md:h-80">
    <span
      className={`absolute left-3 top-3 z-10 rounded-full px-3 py-1 text-xs font-bold tracking-wider shadow-sm ${badgeTone}`}
    >
      {badgeText}
    </span>
    {src ? (
      <img
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        className="absolute inset-0 h-full w-full object-contain"
      />
    ) : (
      <NeutralPlaceholder label={placeholderTitle} subtitle={placeholderSubtitle} />
    )}
  </div>
);

const BeforeAfterGallery = ({ cases = [], treatmentTitle = '', clinicalNotice = null }) => {
  const [index, setIndex] = useState(0);
  const [viewMode, setViewMode] = useState('side-by-side'); // 'side-by-side' | 'slider'
  const [sliderPosition, setSliderPosition] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const [touchStartX, setTouchStartX] = useState(0);
  const sliderContainerRef = useRef(null);

  const total = cases.length;
  const activeCase = cases[index] || cases[0];

  useEffect(() => {
    setIndex((current) => (total === 0 ? 0 : Math.min(current, total - 1)));
  }, [total]);

  useEffect(() => {
    setSliderPosition(50);
  }, [index, viewMode]);

  const goTo = (nextIndex) => {
    if (!total) return;
    setIndex((nextIndex + total) % total);
  };

  const updateSliderFromClientX = (clientX) => {
    const container = sliderContainerRef.current;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    if (!rect.width) return;
    const nextPercent = ((clientX - rect.left) / rect.width) * 100;
    setSliderPosition(Math.max(0, Math.min(100, Math.round(nextPercent))));
  };

  if (!activeCase) return null;

  return (
    <div className="rounded-[28px] bg-white p-4 shadow-xl shadow-slate-200/70 dark:bg-slate-800 dark:shadow-none md:p-6">
      {/* Top Bar: Case Header + View Mode Toggle + Counter */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-500/15 dark:text-blue-300">
              {activeCase.caseLabel || `Case ${index + 1}`}
            </span>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600 dark:bg-slate-700 dark:text-slate-300">
              {index + 1} / {total}
            </span>
          </div>
          <h4 className="mt-2 text-lg font-bold text-slate-900 dark:text-white md:text-xl">
            {activeCase.title}
          </h4>
        </div>

        {/* Side-by-side vs Draggable Slider toggle */}
        <div
          className="inline-flex self-start rounded-full bg-slate-100 p-1 dark:bg-slate-700 sm:self-auto"
          role="group"
          aria-label="Before and after view mode"
        >
          <button
            type="button"
            onClick={() => setViewMode('side-by-side')}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              viewMode === 'side-by-side'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
            }`}
          >
            <Columns2 className="h-3.5 w-3.5" />
            Side by Side
          </button>
          <button
            type="button"
            onClick={() => setViewMode('slider')}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              viewMode === 'slider'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Slider
          </button>
        </div>
      </div>

      {/* Clinical documentation notice (e.g., for Mucoepidermoid Carcinoma) */}
      {clinicalNotice ? (
        <div className="mb-4 flex items-start gap-2.5 rounded-2xl border border-blue-200/80 bg-blue-50/70 px-4 py-3 text-xs leading-5 text-slate-700 dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-slate-200">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-300" />
          <p>{clinicalNotice}</p>
        </div>
      ) : null}

      {/* Main Comparison Viewport */}
      {viewMode === 'side-by-side' ? (
        <div
          className="grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-4"
          onTouchStart={(event) => setTouchStartX(event.touches[0].clientX)}
          onTouchEnd={(event) => {
            const distance = event.changedTouches[0].clientX - touchStartX;
            if (distance > 50) goTo(index - 1);
            if (distance < -50) goTo(index + 1);
          }}
        >
          <ComparisonFrame
            src={activeCase.beforeImage}
            alt={activeCase.beforeAlt || `${treatmentTitle} before photograph`}
            badgeText="BEFORE"
            badgeTone="bg-slate-900/85 text-white"
            placeholderTitle="Before Photograph"
            placeholderSubtitle="Consented pre-operative clinical photograph will appear here."
          />
          <ComparisonFrame
            src={activeCase.afterImage}
            alt={activeCase.afterAlt || `${treatmentTitle} after photograph`}
            badgeText="AFTER"
            badgeTone="bg-blue-600 text-white"
            placeholderTitle="After Photograph"
            placeholderSubtitle="Documented post-operative clinical photograph will appear here."
          />
        </div>
      ) : (
        <div className="space-y-3">
          <div
            ref={sliderContainerRef}
            onPointerDown={(event) => {
              setIsDragging(true);
              event.currentTarget.setPointerCapture?.(event.pointerId);
              updateSliderFromClientX(event.clientX);
            }}
            onPointerMove={(event) => {
              if (!isDragging) return;
              updateSliderFromClientX(event.clientX);
            }}
            onPointerUp={() => setIsDragging(false)}
            onPointerCancel={() => setIsDragging(false)}
            className="relative aspect-[4/3] w-full max-h-[360px] select-none touch-none overflow-hidden rounded-2xl bg-slate-100 dark:bg-slate-700 sm:aspect-auto sm:h-80 sm:max-h-none md:h-[24rem]"
          >
            {/* Base Layer: AFTER */}
            <div className="absolute inset-0 h-full w-full">
              {activeCase.afterImage ? (
                <img
                  src={activeCase.afterImage}
                  alt={activeCase.afterAlt || `${treatmentTitle} after photograph`}
                  className="h-full w-full object-contain"
                  draggable={false}
                />
              ) : (
                <div className="h-full w-full bg-blue-50/70 dark:bg-slate-700">
                  <NeutralPlaceholder
                    label="After Photograph"
                    subtitle="Documented post-operative clinical photograph will appear here."
                  />
                </div>
              )}
            </div>

            {/* Clipped Layer: BEFORE */}
            <div
              className="absolute inset-0 h-full w-full"
              style={{ clipPath: `inset(0 ${100 - sliderPosition}% 0 0)` }}
            >
              {activeCase.beforeImage ? (
                <img
                  src={activeCase.beforeImage}
                  alt={activeCase.beforeAlt || `${treatmentTitle} before photograph`}
                  className="h-full w-full object-contain"
                  draggable={false}
                />
              ) : (
                <div className="h-full w-full bg-slate-100 dark:bg-slate-800">
                  <NeutralPlaceholder
                    label="Before Photograph"
                    subtitle="Consented pre-operative clinical photograph will appear here."
                  />
                </div>
              )}
            </div>

            {/* Labels */}
            <span className="pointer-events-none absolute left-3 top-3 z-10 rounded-full bg-slate-900/85 px-3 py-1 text-xs font-bold tracking-wider text-white shadow-sm">
              BEFORE
            </span>
            <span className="pointer-events-none absolute right-3 top-3 z-10 rounded-full bg-blue-600 px-3 py-1 text-xs font-bold tracking-wider text-white shadow-sm">
              AFTER
            </span>

            {/* Vertical Divider & Drag Handle */}
            <div
              className="pointer-events-none absolute inset-y-0 z-20 w-0.5 bg-blue-600 shadow"
              style={{ left: `${sliderPosition}%` }}
            >
              <div className="absolute left-1/2 top-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-blue-600 bg-white text-blue-600 shadow-lg">
                <SlidersHorizontal className="h-4 w-4" />
              </div>
            </div>
          </div>

          {/* Accessible range control for keyboard & fine mobile adjustment */}
          <div className="flex items-center gap-3 px-1">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Before</span>
            <input
              type="range"
              min={0}
              max={100}
              value={sliderPosition}
              onChange={(event) => setSliderPosition(Number(event.target.value))}
              aria-label="Slide to compare before and after photographs"
              className="h-2 w-full cursor-pointer accent-blue-600"
            />
            <span className="text-xs font-semibold text-blue-700 dark:text-blue-300">After</span>
          </div>
        </div>
      )}

      {/* Case Description */}
      {activeCase.description ? (
        <p className="mt-4 text-sm leading-6 text-slate-600 dark:text-slate-300">
          {activeCase.description}
        </p>
      ) : null}

      {/* Case Navigation Controls */}
      {total > 1 ? (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-700">
          <button
            type="button"
            onClick={() => goTo(index - 1)}
            aria-label="Previous clinical case"
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:border-blue-300 hover:text-blue-700 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100 dark:hover:border-blue-400"
          >
            <ChevronLeft className="h-4 w-4" />
            Previous Case
          </button>

          {/* Dots */}
          <div className="flex items-center gap-2">
            {cases.map((item, itemIndex) => (
              <button
                key={item.id}
                type="button"
                onClick={() => goTo(itemIndex)}
                aria-label={`Show ${item.caseLabel || `Case ${itemIndex + 1}`}`}
                className={`h-2 rounded-full transition-all ${
                  itemIndex === index ? 'w-6 bg-blue-600' : 'w-2 bg-slate-300 dark:bg-slate-500'
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={() => goTo(index + 1)}
            aria-label="Next clinical case"
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:border-blue-300 hover:text-blue-700 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100 dark:hover:border-blue-400"
          >
            Next Case
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      ) : null}
    </div>
  );
};

export default BeforeAfterGallery;
