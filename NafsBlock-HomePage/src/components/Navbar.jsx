import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Logo from "../assets/logo.png";
import { label } from "framer-motion/client";

const navLinks = [
  { label: "Home", href: "#"},
  { label: "Features", href: "#features" },
  { label: "Mission", href: "#mission" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "Install", href: "#install" },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-[100] h-[72px] border-b border-white/5 backdrop-blur-md transition-colors duration-300 ${
        scrolled ? "bg-slate-900/95" : "bg-slate-900"
      }`}
    >
      <div className="max-w-7xl mx-auto px-8 h-full flex items-center justify-between">
        {/* Logo */}
        <a href="#" className="flex items-center gap-[5px] no-underline">
          <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center">
            <img src={Logo} alt="NafsBlock Logo" className="w-full h-full object-contain drop-shadow-[0_0_12px_rgba(15,106,78,0.5)]" />
          </div>
          <span className="text-[22px] text-green-600 font-bold mt-2 tracking-[-0.03em]">
            Nafs<span className="text-white">Block</span>
          </span>
        </a>

        {/* Center Nav Links (Desktop) */}
        <div className="nav-desktop flex items-center gap-9">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="text-sm font-medium text-slate-400 no-underline transition-colors duration-300 tracking-[0.01em] hover:text-slate-50"
            >
              {link.label}
            </a>
          ))}
        </div>

        {/* CTA Button (Desktop) */}
        <a
          href="#install"
          className="nav-desktop inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold rounded-xl bg-[#0F6A4E] text-slate-50 no-underline transition-all duration-300 shadow-[0_0_16px_rgba(15,106,78,0.25)] hover:bg-[#0B4F3A] hover:shadow-[0_0_24px_rgba(15,106,78,0.4)]"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          </svg>
          Add Extension
        </a>

        {/* Mobile Hamburger */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="nav-mobile hidden flex-col gap-[5px] p-2 bg-transparent border-none cursor-pointer"
          aria-label="Toggle menu"
        >
          <motion.span animate={mobileOpen ? { rotate: 45, y: 7 } : { rotate: 0, y: 0 }} className="w-[22px] h-[2px] bg-slate-400 block origin-center" />
          <motion.span animate={mobileOpen ? { opacity: 0 } : { opacity: 1 }} className="w-[22px] h-[2px] bg-slate-400 block" />
          <motion.span animate={mobileOpen ? { rotate: -45, y: -7 } : { rotate: 0, y: 0 }} className="w-[22px] h-[2px] bg-slate-400 block origin-center" />
        </button>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden bg-slate-900/98 border-t border-white/5 backdrop-blur-md"
          >
            <div className="flex flex-col px-8 py-5 gap-5">
              {navLinks.map((link) => (
                <a key={link.label} href={link.href} onClick={() => setMobileOpen(false)} className="text-base text-slate-400 no-underline font-medium hover:text-slate-50 transition-colors">
                  {link.label}
                </a>
              ))}
              <a
                href="#install"
                onClick={() => setMobileOpen(false)}
                className="px-6 py-3 text-sm font-semibold rounded-xl bg-[#0F6A4E] text-slate-50 no-underline text-center shadow-[0_0_16px_rgba(15,106,78,0.25)]"
              >
                Add Extension
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
