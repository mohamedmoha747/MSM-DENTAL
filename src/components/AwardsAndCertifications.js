'use client';

import React, { useRef, useState, useEffect } from "react";
import axios from "axios";
import { ChevronLeft, ChevronRight } from "lucide-react";

const AwardsAndCertifications = () => {
  const scrollRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [savedAwards, setSavedAwards] = useState([]);

  const staticAwards = [
    {
      id: 4,
      title: "39th IDA Tamil Nadu State Conference 2026",
      images: [
        "/images/award/ida-tn-2026-1.jpg",
        "/images/award/ida-tn-2026-2.jpg",
        "/images/award/ida-tn-2026-3.jpg",
      ],
    },
    {
      id: 1,
      title: "Best Dental Clinic 2023",
      awardImage: "/images/award/award-image.png",
      certificateImage: "/images/award/certificate-1.png",
    },
    {
      id: 2,
      title: "Excellence in Implantology",
      awardImage: "/images/award/ECA-AWARD.png",
      certificateImage: "/images/award/certificate-2.png",
    },
    {
      id: 3,
      title: "Top Cosmetic Dentistry",
      awardImage: "/images/award/cme-award.png",
      certificateImage: "/images/award/certificate-3.png",
    },

  ];

  const certifications = [
    ...staticAwards,
    ...savedAwards.map((award) => ({
      id: award._id,
      title: award.title,
      images: [award.image],
    })),
  ];

  const checkScroll = () => {
    const el = scrollRef.current;
    if (!el) return;

    const { scrollLeft, scrollWidth, clientWidth } = el;
    setCanScrollLeft(scrollLeft > 0);
    setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 5);
  };

  useEffect(() => {
    axios
      .get("/api/awards")
      .then((response) => {
        setSavedAwards(Array.isArray(response.data) ? response.data : []);
      })
      .catch(() => setSavedAwards([]));
  }, []);

  useEffect(() => {
    checkScroll();
    window.addEventListener("resize", checkScroll);
    return () => window.removeEventListener("resize", checkScroll);
  }, [certifications.length]);

  // 🔥 PERFECT SCROLL (ONE FULL SLIDE)
  const scroll = (dir) => {
    const el = scrollRef.current;
    if (!el) return;

    const amount = el.clientWidth;

    el.scrollBy({
      left: dir === "left" ? -amount : amount,
      behavior: "smooth",
    });

    setTimeout(checkScroll, 400);
  };

  return (
    <section className="py-20 px-4 bg-blue-50">
      <div className="max-w-7xl mx-auto">

        {/* TITLE */}
        <h2 className="text-3xl md:text-4xl font-bold text-center mb-10">
          Awards & Certifications
        </h2>

        <div className="relative">

          {/* LEFT BUTTON */}
          <button
            onClick={() => scroll("left")}
            disabled={!canScrollLeft}
            className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-blue-500 text-white p-3 rounded-full disabled:opacity-40"
          >
            <ChevronLeft />
          </button>

          {/* SCROLL CONTAINER */}
          <div
            ref={scrollRef}
            onScroll={checkScroll}
            className="flex flex-nowrap overflow-x-auto snap-x snap-mandatory scroll-smooth"
          >
            {certifications.map((cert) => (
              <div
                key={cert.id}
                className="flex-shrink-0 w-full snap-start px-2"
              >
                <div className="bg-white rounded-xl shadow-lg overflow-hidden">

                  <div className={cert.images ? "grid grid-cols-1 md:grid-cols-3 gap-3 p-4 bg-gray-100" : "flex flex-col md:flex-row"}>
                    {(cert.images || [cert.awardImage, cert.certificateImage]).map((src) => (
                      <div
                        key={src}
                        className={cert.images ? "h-56 md:h-80 flex items-center justify-center" : "w-full md:w-1/2 h-64 md:h-96 p-4 md:p-6 bg-gray-100 flex items-center justify-center"}
                      >
                        <img
                          src={src}
                          alt={cert.title}
                          className="w-full h-full object-contain"
                        />
                      </div>
                    ))}
                  </div>

                  {/* TITLE */}
                  <p className="text-center p-4 font-semibold">
                    {cert.title}
                  </p>

                  {/* BLUE UNDERLINE */}
                  <div className="h-1 bg-blue-500"></div>

                </div>
              </div>
            ))}
          </div>

          {/* RIGHT BUTTON */}
          <button
            onClick={() => scroll("right")}
            disabled={!canScrollRight}
            className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-blue-500 text-white p-3 rounded-full disabled:opacity-40"
          >
            <ChevronRight />
          </button>

        </div>
      </div>
    </section>
  );
};

export default AwardsAndCertifications;
