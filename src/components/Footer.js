'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import useSiteSection from '../hooks/useSiteSection';

const HOURS_FALLBACK = [
  {
    title: 'Pattukkottai Branch',
    meta: 'Mon, Tue, Wed, Thu & Sat · Morning · 9:30 AM – 1:00 PM',
  },
  {
    title: 'Adirampattinam Branch',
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

const Footer = () => {
  const branches = useSiteSection('contact', HOURS_FALLBACK);
  const primaryPhone = branches[0]?.subtitle || '+91 843 843 6757';
  const hourBlocks = (branches.length ? branches : HOURS_FALLBACK).map((item) => ({
    name: String(item.title || '').replace(' Branch', ''),
    lines: hourLines(item.meta),
  }));
  const socialLinks = [
    { icon: 'f', name: 'Facebook', url: 'https://facebook.com' },
    { icon: 'twitter', name: 'Twitter', url: 'https://twitter.com' },
    { icon: 'instagram', name: 'Instagram', url: 'https://instagram.com' },
    { icon: 'linkedin', name: 'LinkedIn', url: 'https://linkedin.com' },
  ];

  const footerLinks = [
    { name: 'Home', path: '/' },
    { name: 'Our Treatments', path: '/our-treatments' },
    { name: 'Doctors', path: '/doctors' },
    { name: 'Contact', path: '/contact' },
  ];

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
    hidden: { opacity: 0, y: 10 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.4 },
    },
  };

  return (
    <footer className="bg-gradient-to-b from-[#7caeff] via-[#d7e6ff] to-white dark:from-slate-900 dark:to-slate-950 text-[#0f2557] dark:text-white py-12 md:py-16 lg:py-20 px-4 border-t border-blue-200/70 dark:border-slate-800">
      <div className="container mx-auto">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 md:gap-8 mb-8 md:mb-12"
        >
          {/* About */}
          <motion.div variants={itemVariants}>
            <div className="flex items-center space-x-3 mb-4">
              <img
                src="/images/logo.png"
                alt="MSM Dental Logo"
                className="w-10 h-10 md:w-12 md:h-12 rounded-md object-cover border border-white/80 dark:border-white/30 shadow-sm"
              />
              <div>
                <h3 className="text-lg md:text-xl font-bold text-[#0f2557] dark:text-white">MSM Dental and Faciomaxillary Centre</h3>
                <p className="text-[#1e3a73] dark:text-blue-100 text-sm md:text-base mt-1">
                  Excellence in dental care with modern technology and compassionate service.
                </p>
              </div>
            </div>
          </motion.div>

          {/* Quick Links */}
          <motion.div variants={itemVariants}>
            <h4 className="text-base md:text-lg font-bold mb-4 text-[#0f2557] dark:text-white">Quick Links</h4>
            <ul className="space-y-2">
              {footerLinks.map((link) => (
                <li key={link.path}>
                  <Link
                    href={link.path}
                    className="text-[#1e3a73] hover:text-[#0f2557] dark:text-blue-100 dark:hover:text-white smooth-underline transition-colors text-sm md:text-base"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Contact Info */}
          <motion.div variants={itemVariants}>
            <h4 className="text-base md:text-lg font-bold mb-4 text-[#0f2557] dark:text-white">Contact Info</h4>
            <ul className="space-y-2 text-[#1e3a73] dark:text-blue-100">
              <li className="flex items-start space-x-2">
                <span className="text-sm md:text-base">📞</span>
                <a href={`tel:${String(primaryPhone).replace(/\s/g, '')}`} className="hover:text-[#0f2557] dark:hover:text-white transition-colors text-sm md:text-base">
                  {primaryPhone}
                </a>
              </li>
              <li className="flex items-start space-x-2">
                <span className="text-sm md:text-base">✉️</span>
                <a href="mailto:info@msmdental.com" className="hover:text-[#0f2557] dark:hover:text-white transition-colors text-sm md:text-base">
                  info@msmdental.com
                </a>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-0.5 text-sm md:text-base">🕐</span>
                <div className="min-w-0 space-y-2.5">
                  {hourBlocks.map((branch) => (
                    <div key={branch.name} className="rounded-2xl bg-white/70 px-3 py-2.5 shadow-sm dark:bg-white/10">
                      <p className="text-sm font-bold text-[#0f2557] dark:text-white">{branch.name}</p>
                      {branch.lines.map((line) => (
                        <p key={line} className="mt-0.5 text-xs leading-5 text-[#1e3a73] dark:text-blue-100 md:text-sm">
                          {line}
                        </p>
                      ))}
                    </div>
                  ))}
                </div>
              </li>
            </ul>
          </motion.div>

          {/* Social Media */}
          <motion.div variants={itemVariants}>
            <h4 className="text-base md:text-lg font-bold mb-4 text-[#0f2557] dark:text-white">Follow Us</h4>
            <div className="flex space-x-3 md:space-x-4">
              {socialLinks.map((social) => (
                <motion.a
                  key={social.name}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={{ scale: 1.2, rotate: 10 }}
                  className="w-8 md:w-10 h-8 md:h-10 bg-white/80 hover:bg-white border border-blue-200/80 dark:bg-white/20 dark:hover:bg-white/30 dark:border-transparent rounded-full flex items-center justify-center shadow-sm transition-all"
                  title={social.name}
                >
                  <span className="text-sm md:text-lg">
                    {social.name === 'Facebook' && '👍'}
                    {social.name === 'Twitter' && '𝕏'}
                    {social.name === 'Instagram' && '📷'}
                    {social.name === 'LinkedIn' && '🔗'}
                  </span>
                </motion.a>
              ))}
            </div>
          </motion.div>
        </motion.div>

        {/* Divider */}
        <div className="border-t border-blue-200/80 dark:border-white/20 my-6 md:my-8"></div>

        {/* Bottom */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-center text-[#1e3a73] dark:text-blue-100"
        >
          <p className="text-xs md:text-sm">
            © {new Date().getFullYear()} MSM Dental and Faciomaxillary Centre. All rights reserved.
          </p>
          <p className="text-xs mt-2">
            Designed with ❤️ for better dental health
          </p>
        </motion.div>
      </div>
    </footer>
  );
};

export default Footer;