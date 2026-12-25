'use client';

import React from 'react';
import { motion } from 'framer-motion';
import useSiteSection from '../hooks/useSiteSection';

const ABOUT_FALLBACK = [
  {
    title: 'About Us',
    description:
      'MSM Dental and Faciomaxillary Centre is dedicated to delivering comprehensive dental care with a focus on patient comfort and advanced treatment methods.\n\nWith experienced specialists and modern equipment, we ensure safe, effective, and painless dental solutions for all age groups.\n\nDental Clinic in Pattukkottai | Dentist in Adirampattinam',
  },
];

const About = () => {
  const about = useSiteSection('about', ABOUT_FALLBACK)[0] || ABOUT_FALLBACK[0];
  const paragraphs = String(about.description || '')
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);
  const highlight = paragraphs.length > 1 ? paragraphs[paragraphs.length - 1] : '';
  const body = highlight.includes('|') ? paragraphs.slice(0, -1) : paragraphs;
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.8 },
    },
  };

  return (
    <section id="about" className="scroll-mt-24 py-16 md:py-20 lg:py-24 px-4 bg-gradient-to-b from-[#7caeff] via-[#d7e6ff] to-white dark:from-slate-900 dark:via-slate-900 dark:to-slate-900">
      <div className="container mx-auto max-w-4xl">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="space-y-6 md:space-y-8"
        >
          <motion.div variants={itemVariants} className="text-center">
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4 text-[#0f2557] dark:text-white">
              {about.title || 'About Us'}
            </h2>
            <div className="h-1 w-16 md:w-20 bg-gradient-to-r from-primary-500 to-primary-600 mx-auto rounded-full"></div>
          </motion.div>

          {body.map((paragraph) => (
            <motion.p key={paragraph} variants={itemVariants} className="text-base md:text-lg text-gray-700 dark:text-gray-300 leading-relaxed">
              {paragraph}
            </motion.p>
          ))}

          {highlight.includes('|') ? (
            <motion.p variants={itemVariants} className="text-center text-primary-500 dark:text-blue-400 font-semibold text-base md:text-lg">
              🏥 {highlight}
            </motion.p>
          ) : null}
        </motion.div>
      </div>
    </section>
  );
};

export default About;