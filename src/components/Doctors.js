'use client';

import React from 'react';
import { motion } from 'framer-motion';
import useSiteSection from '../hooks/useSiteSection';

const defaultDoctorImage = '/images/default-doctor.svg';

const DOCTOR_FALLBACK = [
  {
    title: 'Dr. M.M. Sheik Sameerudeen',
    subtitle: 'BDS., MDS (OMFS), F. Implantology',
    description: 'Consultant Oral Maxillofacial Surgeon & Implantologist',
    meta: 'Reg. No: 19469',
    image: '/images/sammer.jpeg',
  },
  {
    title: 'Dr. A. Fahmitha Sameerudeen',
    subtitle: 'BDS., MBA (H.M), FMAC',
    description: 'Dental Surgeon & Cosmetologist',
    meta: 'Reg. No: 27733',
    image: '',
  },
];

const Doctors = () => {
  const doctors = useSiteSection('doctor', DOCTOR_FALLBACK).map((doctor) => ({
    name: doctor.title,
    qualifications: doctor.subtitle,
    specialization: doctor.description,
    regNo: doctor.meta,
    image: doctor.image,
  }));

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
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.8 },
    },
  };

  const handleImageError = (event) => {
    event.currentTarget.onerror = null;
    event.currentTarget.src = defaultDoctorImage;
  };

  return (
    <section id="doctors" className="scroll-mt-24 py-16 md:py-20 lg:py-24 px-4 bg-white dark:bg-slate-900">
      <div className="container mx-auto max-w-6xl">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="text-center mb-12 md:mb-16"
        >
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4 text-[#0f2557] dark:text-white">
            Our Doctors
          </h2>
          <div className="h-1 w-16 md:w-20 bg-gradient-to-r from-primary-500 to-primary-600 mx-auto rounded-full"></div>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 max-w-4xl mx-auto"
        >
          {doctors.map((doctor, index) => (
            <motion.article
              key={index}
              variants={itemVariants}
              whileHover={{ y: -6 }}
              className="relative flex min-h-[440px] flex-col overflow-hidden rounded-[28px] bg-slate-900 shadow-[0_18px_40px_rgba(15,37,87,0.18)]"
            >
              <img
                src={doctor.image || defaultDoctorImage}
                alt={doctor.name}
                onError={handleImageError}
                className="absolute inset-0 h-full w-full object-cover object-top"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />
              <div className="relative mt-auto flex flex-col p-5">
                <h3 className="font-heading text-xl font-bold leading-snug text-white md:text-2xl">
                  {doctor.name}
                </h3>
                <p className="mt-2 text-sm leading-6 text-white/75">
                  {doctor.specialization}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-white/90 backdrop-blur-sm">
                    {doctor.qualifications}
                  </span>
                  <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-white/90 backdrop-blur-sm">
                    {doctor.regNo}
                  </span>
                </div>
              </div>
            </motion.article>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default Doctors;