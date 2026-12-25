'use client';

import React from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { slugify } from '../utils/slug';
import useSiteSection from '../hooks/useSiteSection';

const TREATMENT_FALLBACK = [
  { category: 'Dental Services', title: 'General Dentistry', image: '/images/General-dentistry.jpeg', description: 'Routine care and preventive treatments for optimal oral health' },
  { category: 'Dental Services', title: 'Root Canal Treatment', image: '/images/ROOT-CANEL.jpeg', description: 'Relief from tooth pain and infection' },
  { category: 'Dental Services', title: 'Crown and Bridges', image: '/images/crown-bridges.jpeg', description: 'Restore damaged teeth and fill gaps with natural-looking solutions' },
  { category: 'Dental Services', title: 'Dental Implants', image: '/images/Dental-implants.jpeg', description: 'Permanent tooth replacement with a stable foundation' },
  { category: 'Dental Services', title: 'Orthodontic Braces', image: '/images/Orthodontic.jpeg', description: 'Align teeth and correct bite issues' },
  { category: 'Dental Services', title: 'Aligners', image: '/images/Aligners.jpeg', description: 'Discrete and comfortable teeth straightening solution' },
  { category: 'Maxillofacial Surgeries', title: 'Facial Bone Fractures', image: '/images/Facial-Bone.jpeg', description: 'Expert surgical repair of jaw and facial bone injuries' },
  { category: 'Maxillofacial Surgeries', title: 'Orthognathic Surgeries', image: '/images/orthognathic.png', description: 'Corrective jaw surgery for proper alignment and function' },
  { category: 'Maxillofacial Surgeries', title: 'Oral and Facial Cyst & Tumors', image: '/images/cyst-tumors.jpeg', description: 'Safe removal of oral cysts and facial tumors' },
];

const Treatment = () => {
  const items = useSiteSection('treatment', TREATMENT_FALLBACK);
  const treatmentCategories = items.reduce((groups, item) => {
    const category = item.category || 'Dental Services';
    const existing = groups.find((group) => group.category === category);
    const treatment = {
      name: item.title,
      image: item.image,
      description: item.description,
    };
    if (existing) existing.treatments.push(treatment);
    else groups.push({ category, treatments: [treatment] });
    return groups;
  }, []);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6 },
    },
  };

  const categoryVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6 }
    }
  };

  return (
    <section id="our-treatments" className="scroll-mt-24 py-16 md:py-20 lg:py-24 px-4 bg-gradient-to-b from-[#7caeff] via-[#d7e6ff] to-white dark:from-slate-800 dark:via-slate-800 dark:to-slate-900">
      <div className="container mx-auto max-w-6xl">
        {/* Section Header */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="text-center mb-16 md:mb-20"
        >
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4 text-[#0f2557] dark:text-white">
            Our Treatments
          </h2>
          <div className="h-1 w-16 md:w-20 bg-gradient-to-r from-primary-500 to-primary-600 mx-auto rounded-full"></div>
          <p className="text-gray-600 dark:text-gray-400 mt-4 md:mt-6 text-base md:text-lg max-w-2xl mx-auto">
            Comprehensive dental and surgical solutions designed for comfort and lasting results.
          </p>
        </motion.div>

        {/* Treatment Categories */}
        <div className="space-y-16 md:space-y-20">
          {treatmentCategories.map((categoryData, categoryIndex) => (
            <motion.div
              key={categoryIndex}
              variants={categoryVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
            >
              {/* Category Title */}
              <div className="text-center mb-10 md:mb-14">
                <h3 className="text-2xl sm:text-3xl md:text-4xl font-bold text-[#0f2557] dark:text-white">
                  {categoryData.category}
                </h3>
                <div className="h-0.5 w-12 bg-primary-500 mx-auto mt-3 rounded-full"></div>
              </div>

              {/* Treatment Cards Grid */}
              <motion.div
                variants={containerVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 md:gap-8"
              >
                {categoryData.treatments.map((treatment, index) => (
                  <motion.article
                    key={index}
                    variants={itemVariants}
                    whileHover={{ y: -4 }}
                    className="flex h-full flex-col rounded-[24px] bg-white p-4 text-center shadow-[0_10px_30px_rgba(15,37,87,0.10)] dark:bg-slate-800"
                  >
                    <div className="mb-4 h-40 w-full overflow-hidden rounded-2xl bg-slate-100 dark:bg-slate-700 md:h-44">
                      <img
                        src={treatment.image}
                        alt={treatment.name}
                        className="h-full w-full object-cover"
                        onError={(e) => {
                          e.target.style.display = 'none';
                        }}
                      />
                    </div>
                    <h4 className="text-lg font-semibold text-blue-600 dark:text-blue-300">
                      {treatment.name}
                    </h4>
                    <p className="mt-2 flex-1 text-sm leading-6 text-slate-500 dark:text-slate-300">
                      {treatment.description}
                    </p>
                    <Link
                      href={`/treatment/${slugify(treatment.name)}`}
                      onClick={() => sessionStorage.setItem('msm-selected-treatment', JSON.stringify(treatment))}
                      className="mt-4 flex h-[56px] w-full items-center justify-center rounded-full bg-[#0f2557] px-6 text-base font-bold text-white shadow-lg shadow-blue-900/20 transition-all duration-300 hover:scale-[1.02] hover:bg-[#16357a] hover:shadow-xl active:scale-95 md:h-[48px] md:text-sm"
                    >
                      Read More
                    </Link>
                  </motion.article>
                ))}
              </motion.div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Treatment;