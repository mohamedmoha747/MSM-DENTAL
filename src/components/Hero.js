'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import useSiteSection from '../hooks/useSiteSection';

const HERO_FALLBACK = [
  {
    title: 'Best Dental Clinic in Adirampattinam & Pattukottai',
    subtitle: 'MSM Dental and Faciomaxillary Center — Expert Specialists',
    description:
      'Serving Adirampattinam and Pattukottai with high-quality dental care — root canal, braces, implants, cosmetic dentistry, and routine teeth cleaning. Book appointments online for your preferred branch today.',
    image: 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?w=600&h=600&fit=crop',
  },
];

const Hero = () => {
  const hero = useSiteSection('hero', HERO_FALLBACK)[0] || HERO_FALLBACK[0];
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
        delayChildren: 0.3,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.8, ease: 'easeOut' },
    },
  };

  return (
    <section
      id="home"
      className="scroll-mt-24 pt-24 md:pt-28 pb-16 md:pb-20 px-4 bg-gradient-to-b from-[#7caeff] via-[#d7e6ff] to-white dark:from-slate-900 dark:via-slate-900 dark:to-slate-800 min-h-screen flex items-center"
    >
      <div className="container mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 md:gap-12 items-center">
          {/* Text Content */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="text-center lg:text-left"
          >
            <motion.h1
              variants={itemVariants}
              className="mb-4 md:mb-6 text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight text-[#0f2557] dark:text-white"
            >
              {hero.title}
            </motion.h1>
            <motion.h2
              variants={itemVariants}
              className="text-2xl sm:text-3xl md:text-4xl font-semibold mb-4 md:mb-6 text-[#1e3a73] dark:text-blue-200"
            >
              {hero.subtitle}
            </motion.h2>
            <motion.p
              variants={itemVariants}
              className="text-base sm:text-lg md:text-xl text-slate-700 dark:text-slate-300 mb-8 md:mb-10 leading-relaxed"
            >
              {hero.description}
            </motion.p>
            <motion.div variants={itemVariants} className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <a
                href="#appointment"
                className="bg-[#0f2557] hover:bg-[#16357a] text-white px-7 md:px-9 py-3.5 md:py-4 rounded-full font-semibold transition-all duration-300 shadow-lg shadow-blue-900/20 hover:shadow-xl hover:scale-105 active:scale-95 text-base md:text-lg"
              >
                Book Appointment
              </a>
              <Link
                href="/#about"
                className="border border-blue-200 bg-white/90 text-[#0f2557] dark:bg-slate-800 dark:text-blue-300 dark:border-slate-600 px-7 md:px-9 py-3.5 md:py-4 rounded-full font-semibold transition-all hover:bg-white hover:shadow-md dark:hover:bg-slate-700 text-base md:text-lg text-center"
              >
                Learn More
              </Link>
            </motion.div>
          </motion.div>

          {/* Image */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.5 }}
            className="flex justify-center lg:justify-end"
          >
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-tr from-blue-400/30 to-white/60 rounded-3xl blur-3xl"></div>
              <img
                src={hero.image || HERO_FALLBACK[0].image}
                alt="Dental Clinic"
                className="relative w-full max-w-md lg:max-w-lg h-auto rounded-3xl border-4 border-white/80 shadow-2xl shadow-blue-900/15 dark:border-slate-700"
              />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default Hero;