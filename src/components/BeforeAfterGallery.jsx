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
  <div className="flex h-full w-full flex-col items-center justify-center bg-slate-100 px-3 text-center dark:bg-slate-800/90 sm:px-6">
    <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-white/90 text-blue-600 shadow-sm dark:bg-slate-700 dark:text-blue-300 sm:mb-3 sm:h-12 sm:w-12 sm:rounded-2xl">
      <ImageIcon className="h-5 w-5 sm:h-6 sm:w-6" />
    </div>
    <p className="text-xs font-semibold text-slate-700 dark:text-slate-200 sm:text-sm">{label}</p>
    <p className="mt-1 hidden max-w-xs text-xs leading-5 text-slate-500 dark:text-slate-400 sm:block">
      {subtitle}
    </p>
  </div>
);

const ComparisonCard = ({
  src,
  alt,
  badgeText,
  headerTone,
  dotTone,
  placeholderTitle,
  placeholderSubtitle,
  isPortrait,
  onDetectOrientation,
}) => {
  const imgRef = useRef(null);

  useEffect(() => {
    const img = imgRef.current;
    if (img?.complete && img.naturalWidth && img.naturalHeight) {
      onDetectOrientation?.(img.naturalHeight > img.naturalWidth);
    }
  }, [src, onDetectOrientation]);

  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900/60">
      {/* Card Header Strip (never overlaps radiograph) */}
      <div className={`flex items-center justify-between px-3 py-2 sm:px-4 sm:py-2.5 ${headerTone}`}>
        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wider sm:text-xs">
          <span className={`h-2 w-2 rounded-full ${dotTone}`} />
          {badgeText}
        </span>
        <span className="hidden text-[11px] font-medium opacity-80 sm:inline">
          {badgeText === 'BEFORE' ? 'Pre-Operative' : 'Post-Operative'}
        </span>
      </div>

      {/* Orientation-matched responsive frame — consistent tall card on mobile, full fit on tablet & desktop */}
      <div
        className={`relative w-full overflow-hidden ${
          isPortrait
            ? 'aspect-[3/4] max-h-[380px] sm:max-h-[420px]'
            : 'aspect-[3/4] max-h-[380px] sm:aspect-[4/3] sm:max-h-[400px]'
        } ${src ? 'bg-slate-950' : 'bg-slate-100 dark:bg-slate-800/90'}`}
      >
        {src ? (
          <img
            ref={imgRef}
            src={src}
            alt={alt}
            loading="eager"
            decoding="async"
            onLoad={(event) => {
              const { naturalWidth, naturalHeight } = event.currentTarget;
              if (naturalWidth && naturalHeight) {
                onDetectOrientation?.(naturalHeight > naturalWidth);
              }
            }}
            className={`absolute inset-0 h-full w-full ${
              isPortrait ? 'object-contain' : 'object-cover sm:object-contain'
            }`}
          />
        ) : (
          <NeutralPlaceholder label={placeholderTitle} subtitle={placeholderSubtitle} />
        )}
      </div>
    </div>
  );
};

const BeforeAfterGallery = ({ cases = [], treatmentTitle = '', clinicalNotice = null }) => {
  const [index, setIndex] = useState(0);
  const [viewMode, setViewMode] = useState('side-by-side'); // 'side-by-side' | 'slider'
  const [sliderPosition, setSliderPosition] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const [touchStartX, setTouchStartX] = useState(0);
  const [portraitMap, setPortraitMap] = useState({});
  const sliderContainerRef = useRef(null);

  const total = cases.length;
  const activeCase = cases[index] || cases[0];
  const activeCaseId = activeCase?.id || `case-${index}`;
  const isPortrait = Boolean(portraitMap[activeCaseId]);

  useEffect(() => {
    setIndex((current) => (total === 0 ? 0 : Math.min(current, total - 1)));
  }, [total]);

  useEffect(() => {
    setSliderPosition(50);
  }, [index, viewMode]);

  const handleDetectOrientation = (portrait) => {
    setPortraitMap((prev) => (prev[activeCaseId] === portrait ? prev : { ...prev, [activeCaseId]: portrait }));
  };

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
    <div
      data-testid="before-after-gallery"
      className="rounded-[24px] bg-white p-3.5 shadow-xl shadow-slate-200/70 dark:bg-slate-800 dark:shadow-none sm:rounded-[28px] sm:p-5 md:p-6"
    >
      {/* Top Bar: Case Header + View Mode Toggle + Counter */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-500/15 dark:text-blue-300">
              {activeCase.caseLabel || `Case ${index + 1}`}
            </span>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600 dark:bg-slate-700 dark:text-slate-300">
              {index + 1} / {total}
            </span>
          </div>
          <h4 className="mt-2 text-base font-bold text-slate-900 dark:text-white sm:text-lg md:text-xl">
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
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition sm:px-3.5 ${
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
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition sm:px-3.5 ${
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
        <div className="mb-4 flex items-start gap-2.5 rounded-2xl border border-blue-200/80 bg-blue-50/70 px-3.5 py-3 text-xs leading-5 text-slate-700 dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-slate-200 sm:px-4">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-300" />
          <p>{clinicalNotice}</p>
        </div>
      ) : null}

      {/* Main Comparison Viewport */}
      {viewMode === 'side-by-side' ? (
        <div
          className={`mx-auto grid grid-cols-2 gap-2.5 sm:gap-4 ${
            isPortrait ? 'max-w-2xl' : 'max-w-full'
          }`}
          onTouchStart={(event) => setTouchStartX(event.touches[0].clientX)}
          onTouchEnd={(event) => {
            const distance = event.changedTouches[0].clientX - touchStartX;
            if (distance > 50) goTo(index - 1);
            if (distance < -50) goTo(index + 1);
          }}
        >
          <ComparisonCard
            src={activeCase.beforeImage}
            alt={activeCase.beforeAlt || `${treatmentTitle} before photograph`}
            badgeText="BEFORE"
            headerTone="bg-slate-900 text-white dark:bg-slate-950"
            dotTone="bg-slate-300"
            placeholderTitle="Before Photo"
            placeholderSubtitle="Consented pre-operative clinical photograph will appear here."
            isPortrait={isPortrait}
            onDetectOrientation={handleDetectOrientation}
          />
          <ComparisonCard
            src={activeCase.afterImage}
            alt={activeCase.afterAlt || `${treatmentTitle} after photograph`}
            badgeText="AFTER"
            headerTone="bg-blue-600 text-white"
            dotTone="bg-white"
            placeholderTitle="After Photo"
            placeholderSubtitle="Documented post-operative clinical photograph will appear here."
            isPortrait={isPortrait}
            onDetectOrientation={handleDetectOrientation}
          />
        </div>
      ) : (
        <div className={`mx-auto space-y-3 ${isPortrait ? 'max-w-sm' : 'max-w-xl'}`}>
          <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-slate-950 shadow-sm dark:border-slate-700">
            <div className="flex items-center justify-between bg-slate-900 px-3.5 py-2 text-[11px] font-bold tracking-wider text-white sm:text-xs">
              <span>BEFORE</span>
              <span className="font-medium text-slate-300">Drag to compare</span>
              <span className="text-blue-300">AFTER</span>
            </div>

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
              className={`relative w-full select-none touch-none overflow-hidden ${
                isPortrait ? 'aspect-[3/4] max-h-[440px]' : 'aspect-[4/3] max-h-[400px]'
              } ${activeCase.beforeImage || activeCase.afterImage ? 'bg-slate-950' : 'bg-slate-100 dark:bg-slate-800'}`}
            >
              {/* Base Layer: AFTER */}
              <div className="absolute inset-0 h-full w-full">
                {activeCase.afterImage ? (
                  <img
                    src={activeCase.afterImage}
                    alt={activeCase.afterAlt || `${treatmentTitle} after photograph`}
                    onLoad={(event) => {
                      const { naturalWidth, naturalHeight } = event.currentTarget;
                      if (naturalWidth && naturalHeight) {
                        handleDetectOrientation(naturalHeight > naturalWidth);
                      }
                    }}
                    className="h-full w-full object-contain"
                    draggable={false}
                  />
                ) : (
                  <NeutralPlaceholder
                    label="After Photograph"
                    subtitle="Documented post-operative clinical photograph will appear here."
                  />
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
                  <NeutralPlaceholder
                    label="Before Photograph"
                    subtitle="Consented pre-operative clinical photograph will appear here."
                  />
                )}
              </div>

              {/* Vertical Divider & Drag Handle */}
              <div
                className="pointer-events-none absolute inset-y-0 z-20 w-0.5 bg-blue-500 shadow"
                style={{ left: `${sliderPosition}%` }}
              >
                <div className="absolute left-1/2 top-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-blue-600 bg-white text-blue-600 shadow-lg sm:h-10 sm:w-10">
                  <SlidersHorizontal className="h-4 w-4" />
                </div>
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
        <p className="mt-4 text-xs leading-6 text-slate-600 dark:text-slate-300 sm:text-sm">
          {activeCase.description}
        </p>
      ) : null}

      {/* Case Selector & Navigation Controls */}
      {total > 1 ? (
        <div className="mt-4 space-y-3 border-t border-slate-100 pt-4 dark:border-slate-700">
          {/* Quick Case Pills */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            {cases.map((item, itemIndex) => (
              <button
                key={item.id}
                type="button"
                onClick={() => goTo(itemIndex)}
                aria-label={`Show ${item.caseLabel || `Case ${itemIndex + 1}`}`}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                  itemIndex === index
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-blue-50 hover:text-blue-700 dark:bg-slate-700 dark:text-slate-300'
                }`}
              >
                {item.caseLabel || `Case ${itemIndex + 1}`}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => goTo(index - 1)}
              aria-label="Previous clinical case"
              className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:border-blue-300 hover:text-blue-700 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100 dark:hover:border-blue-400 sm:px-4"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Prev</span>
              <span className="hidden sm:inline">Case</span>
            </button>

            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {index + 1} / {total}
            </span>

            <button
              type="button"
              onClick={() => goTo(index + 1)}
              aria-label="Next clinical case"
              className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:border-blue-300 hover:text-blue-700 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100 dark:hover:border-blue-400 sm:px-4"
            >
              <span>Next</span>
              <span className="hidden sm:inline">Case</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default BeforeAfterGallery;
