'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTheme } from '../context/ThemeContext';
import { motion } from 'framer-motion';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { darkMode, toggleDarkMode } = useTheme();
  const pathname = usePathname() || '/';

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'About', path: '/#about' },
    { name: 'Our Treatments', path: '/#our-treatments' },
    { name: 'Doctors', path: '/#doctors' },
    { name: 'Our Awards', path: '/#awards' },
    { name: 'Contact Us', path: '/#contact' },
  ];

  const isActive = (path) => pathname === path;

  const handleNavClick = (event, path) => {
    setIsOpen(false);
    if (path === '/' && pathname === '/') {
      event.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (!path.startsWith('/#')) return;
    const id = path.slice(2);
    if (pathname === '/') {
      event.preventDefault();
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const navContainerClass = darkMode
    ? 'border-b border-slate-800 bg-slate-950/95 backdrop-blur-md shadow-sm'
    : 'border-b border-blue-100 bg-white/90 backdrop-blur-md shadow-sm shadow-blue-900/5';
  const navLinkInactive = darkMode
    ? 'text-slate-300 hover:text-blue-300'
    : 'text-[#0f2557] hover:text-blue-600';
  const navLinkActive = darkMode
    ? 'text-blue-300 font-semibold'
    : 'text-blue-600 font-semibold';
  const themeButtonClass = darkMode
    ? 'p-2 rounded-full bg-slate-800 text-white transition-all hover:scale-110 text-lg md:text-xl'
    : 'p-2 rounded-full bg-blue-50 text-[#0f2557] transition-all hover:scale-110 text-lg md:text-xl';

  return (
    <nav className="fixed w-full top-0 z-50">
      <div className={navContainerClass}>
        <div className="container mx-auto px-4 py-3 md:py-4">
          <div className="flex justify-between items-center">
            {/* Logo */}
            <Link href="/" className="flex items-center space-x-3">
              <img
                src="/images/logo.png"
                alt="MSM Dental Logo"
                className="w-10 h-10 md:w-12 md:h-12 rounded-md object-cover border border-slate-200 dark:border-slate-700"
              />
              <div className="hidden sm:flex flex-col leading-tight">
                <span className="font-bold text-base md:text-lg text-blue-600 dark:text-blue-400">
                  MSM Dental
                </span>
                <span className="text-xs md:text-sm text-blue-600 dark:text-blue-400">
                  Faciomaxillary Center
                </span>
              </div>
              <span className="sm:hidden font-bold text-base text-blue-600 dark:text-blue-400">
                MSM Dental
              </span>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-4 lg:space-x-6">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  href={link.path}
                  onClick={(event) => handleNavClick(event, link.path)}
                  className={`smooth-underline transition-colors text-sm lg:text-base ${
                    isActive(link.path) ? navLinkActive : navLinkInactive
                  }`}
                >
                  {link.name}
                </Link>
              ))}
            </div>

            {/* Theme & Hamburger */}
            <div className="flex items-center space-x-2 md:space-x-4">
              {/* Theme Toggle */}
              <button
                onClick={toggleDarkMode}
                className={themeButtonClass}
              >
                {darkMode ? '🌙' : '☀️'}
              </button>

              {/* Hamburger Menu */}
              <button
                onClick={() => setIsOpen(!isOpen)}
                className="md:hidden p-2 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700"
              >
                <svg className="w-5 h-5 md:w-6 md:h-6" fill="currentColor" viewBox="0 0 24 24">
                  {isOpen ? (
                    <path d="M6 18L18 6M6 6l12 12" stroke="currentColor" strokeWidth="2" />
                  ) : (
                    <>
                      <path d="M3 12h18M3 6h18M3 18h18" stroke="currentColor" strokeWidth="2" />
                    </>
                  )}
                </svg>
              </button>
            </div>
          </div>

          {/* Mobile Navigation */}
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden mt-4 space-y-3 pb-4"
            >
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  href={link.path}
                  onClick={(event) => handleNavClick(event, link.path)}
                  className={`block py-3 px-4 rounded-lg transition-all text-sm md:text-base ${
                    isActive(link.path)
                      ? 'bg-sky-600 text-white'
                      : 'text-slate-900 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                  }`}
                >
                  {link.name}
                </Link>
              ))}
            </motion.div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;