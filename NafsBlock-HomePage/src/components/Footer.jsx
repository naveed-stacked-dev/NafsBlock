import React from "react";
import { motion } from "framer-motion";
import Logo from "../assets/logo.png";

const footerLinks = [
  { label: "Privacy Policy", href: "#" },
  { label: "Terms", href: "#" },
  { label: "Contact", href: "#" },
];

export default function Footer() {
  return (
    <footer className="border-t border-white/5 relative">
      <div className="max-w-6xl mx-auto px-6 py-12">
        <div className="flex flex-wrap items-center justify-between gap-8">
          {/* Logo & tagline */}
          <div>
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="flex items-center gap-2 mb-3"
            >
              <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center">
                <img src={Logo} alt="NafsBlock Logo" className="w-full h-full object-contain drop-shadow-[0_0_12px_rgba(15,106,78,0.5)]" />
              </div>
              <span className="text-lg text-green-600 font-bold tracking-[-0.02em]">
                Nafs<span className="text-white">Block</span>
              </span>
            </motion.div>
            <motion.p
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-sm text-slate-400"
            >
              Protect your mind. Control your nafs.
            </motion.p>
          </div>

          {/* Links */}
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex items-center gap-6"
          >
            {footerLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="text-sm text-slate-500 hover:text-slate-400 no-underline transition-colors duration-300"
              >
                {link.label}
              </a>
            ))}
          </motion.div>
        </div>

        <div className="w-full h-px bg-white/5 my-8" />

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="text-center"
        >
          <div className="flex items-center justify-center gap-2">
          <p className="text-xs text-slate-500">
            Product of <span className="text-green-600 font-semibold">Naveed</span>
          </p>
          |
          <p className="text-xs text-slate-500">
            Developed by <a href="https://syednaveed.me" target="_blank" rel="noopener noreferrer" className="text-green-600 hover:text-green-500 underline">Syed Naveedullah Hussaini</a>
          </p>
          </div>
          <p className="text-xs text-slate-500">
            &copy; {new Date().getFullYear()} NafsBlock. Built with purpose.
          </p>
        </motion.div>
      </div>
    </footer>
  );
}
