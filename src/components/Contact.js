'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Building2, Clock3, Mail, Map, MapPin, Phone } from 'lucide-react';
import useSiteSection from '../hooks/useSiteSection';

const CONTACT_FALLBACK = [
  {
    title: 'Pattukkottai Branch',
    description: 'No. 95, S.R.V Complex, Nadimuthu Nagar, Pattukkottai',
    subtitle: '+91 843 843 6757',
    extra: 'pattukkottai@msmdental.com',
    meta: 'Mon, Tue, Wed, Thu & Sat · Morning · 9:30 AM – 1:00 PM',
  },
  {
    title: 'Adirampattinam Branch',
    description: 'No. 25B/70, Old Post Office Road, Adirampattinam',
    subtitle: '+91 900 333 2337',
    extra: 'adirampattinam@msmdental.com',
    meta: 'Fri & Sun Morning · 9:30 AM – 1:00 PM\nEvening · 5:00 PM – 8:00 PM',
  },
];

const hourLines = (meta) =>
  String(meta || '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .flatMap((line) => {
      const parts = line.split(' · ').map((part) => part.trim()).filter(Boolean);
      if (parts.length >= 3) return [parts[0], parts.slice(1).join(' · ')];
      return [line];
    });

const Contact = () => {
  const branches = useSiteSection('contact', CONTACT_FALLBACK).map((item) => ({
    name: item.title,
    address: item.description,
    phone: item.subtitle,
    email: item.extra,
    hours: hourLines(item.meta),
  }));

  const inquiries = [
    {
      label: 'Primary',
      value: '+91 843 843 6757',
      href: 'tel:+918438436757',
      icon: Phone,
    },
    {
      label: 'Email',
      value: 'info@msmdental.com',
      href: 'mailto:info@msmdental.com',
      icon: Mail,
    },
    {
      label: 'Working Hours',
      value: branches
        .map((branch) => `${String(branch.name || '').replace(' Branch', '')}\n${(Array.isArray(branch.hours) ? branch.hours : [branch.hours]).join('\n')}`)
        .join('\n\n'),
      icon: Clock3,
    },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.12,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 16 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.45 },
    },
  };

  return (
    <section id="contact" className="scroll-mt-24 bg-white px-4 py-14 dark:bg-slate-900 md:py-20">
      <div className="container mx-auto max-w-6xl">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="mb-10 text-center md:mb-12"
        >
          <h2 className="font-heading text-3xl font-bold tracking-tight text-[#0f2557] dark:text-white sm:text-4xl md:text-5xl">
            Contact Us
          </h2>
          <div className="mx-auto mt-3 h-1 w-12 rounded-full bg-[#0f2557] dark:bg-blue-400" />
          <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-slate-600 dark:text-slate-300 md:text-base">
            Feel free to contact us or visit our clinics.
          </p>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="mb-10 grid grid-cols-1 gap-5 md:grid-cols-2 md:gap-6"
        >
          {branches.map((branch) => (
            <motion.article
              key={branch.name}
              variants={itemVariants}
              className="rounded-[28px] border border-blue-100 bg-white p-5 shadow-[0_14px_36px_rgba(15,37,87,0.08)] dark:border-slate-700 dark:bg-slate-800 md:p-6"
            >
              <div className="flex items-start gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#0f2557] text-white">
                  <Building2 className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <h3 className="font-heading text-lg font-bold text-[#0f2557] dark:text-white md:text-xl">
                    {branch.name}
                  </h3>
                  <p className="mt-1 flex items-start gap-1.5 text-sm leading-6 text-slate-600 dark:text-slate-300">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
                    <span>{branch.address}</span>
                  </p>
                </div>
              </div>

              <div className="mt-4 space-y-3 border-t border-slate-100 pt-4 dark:border-slate-700">
                <a
                  href={`tel:${String(branch.phone || '').replace(/\s/g, '')}`}
                  className="flex items-center gap-3 text-sm text-slate-700 transition hover:text-[#0f2557] dark:text-slate-200"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-50 text-[#0f2557] dark:bg-slate-700 dark:text-blue-300">
                    <Phone className="h-4 w-4" />
                  </span>
                  {branch.phone}
                </a>
                <a
                  href={`mailto:${branch.email}`}
                  className="flex items-center gap-3 text-sm text-slate-700 transition hover:text-[#0f2557] dark:text-slate-200"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-50 text-[#0f2557] dark:bg-slate-700 dark:text-blue-300">
                    <Mail className="h-4 w-4" />
                  </span>
                  {branch.email}
                </a>
                <div className="flex items-start gap-3 text-sm text-slate-700 dark:text-slate-200">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-50 text-[#0f2557] dark:bg-slate-700 dark:text-blue-300">
                    <Clock3 className="h-4 w-4" />
                  </span>
                  <div className="pt-1.5 leading-6">
                    {(Array.isArray(branch.hours) ? branch.hours : [branch.hours]).map((line) => (
                      <p key={line}>{line}</p>
                    ))}
                  </div>
                </div>
                <button
                  type="button"
                  className="mt-1 flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#0f2557] text-sm font-semibold text-white shadow-lg shadow-blue-900/20 transition hover:bg-[#16357a]"
                >
                  <Map className="h-4 w-4" />
                  View on Google Maps
                </button>
              </div>
            </motion.article>
          ))}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mx-auto max-w-4xl"
        >
          <h3 className="mb-5 text-center font-heading text-xl font-bold text-[#0f2557] dark:text-white md:text-2xl">
            General Inquiries
          </h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {inquiries.map((item) => {
              const Icon = item.icon;
              const content = (
                <>
                  <span className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-[#0f2557] text-white">
                    <Icon className="h-5 w-5" />
                  </span>
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    {item.label}
                  </p>
                  <p className={`mt-1 text-sm font-semibold text-[#0f2557] dark:text-white ${item.label === 'Working Hours' ? 'whitespace-pre-line leading-6' : ''}`}>
                    {item.value}
                  </p>
                </>
              );

              return item.href ? (
                <a
                  key={item.label}
                  href={item.href}
                  className="rounded-[24px] border border-blue-100 bg-white px-4 py-5 text-center shadow-[0_10px_28px_rgba(15,37,87,0.06)] transition hover:-translate-y-0.5 dark:border-slate-700 dark:bg-slate-800"
                >
                  {content}
                </a>
              ) : (
                <div
                  key={item.label}
                  className="rounded-[24px] border border-blue-100 bg-white px-4 py-5 text-center shadow-[0_10px_28px_rgba(15,37,87,0.06)] dark:border-slate-700 dark:bg-slate-800"
                >
                  {content}
                </div>
              );
            })}
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default Contact;
