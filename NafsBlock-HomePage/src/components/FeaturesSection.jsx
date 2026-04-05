import React, { useRef } from "react";
import { motion, useInView, useScroll, useTransform } from "framer-motion";
import FeatureCard from "./FeatureCard";
import GlowBackground from "./GlowBackground";

const features = [
  {
    title: "Smart Detection",
    description: "Detects harmful keywords and inappropriate searches in real-time using intelligent pattern matching.",
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" /><path d="M11 8v6M8 11h6" />
      </svg>
    ),
    gradient: "linear-gradient(135deg, #0F6A4E, #34D399)",
  },
  {
    title: "Warning System",
    description: "Gives you clear alerts and gentle warnings before blocking — keeping you in control.",
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
        <line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" />
      </svg>
    ),
    gradient: "linear-gradient(135deg, #0F6A4E, #34D399)",
  },
  {
    title: "Focus Lock",
    description: "Activates a full-screen block when limits are crossed — a powerful shield for your focus.",
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="11" width="18" height="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0110 0v4" />
      </svg>
    ),
    gradient: "linear-gradient(135deg, #0F6A4E, #34D399)",
  },
  {
    title: "Discipline Timer",
    description: "Choose how long to protect your browsing. Set your own discipline schedule.",
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
      </svg>
    ),
    gradient: "linear-gradient(135deg, #0F6A4E, #34D399)",
  },
];

export default function FeaturesSection() {
  const sectionRef = useRef(null);
  const isInView = useInView(sectionRef, { once: true, margin: "-80px" });

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  const y = useTransform(scrollYProgress, [0, 1], [40, -40]);

  return (
    <section
      ref={sectionRef}
      id="features"
      className="section-padding relative overflow-hidden"
    >
      <GlowBackground variant="features" />

      <motion.div style={{ y }} className="relative z-10 max-w-[1200px] mx-auto">
        {/* Header */}
        <div className="text-center mb-16">
          <motion.span
            initial={{ opacity: 0 }}
            animate={isInView ? { opacity: 1 } : {}}
            transition={{ duration: 0.6 }}
            className="inline-block text-xs uppercase font-medium tracking-[0.3em] text-[#C9A227] mb-4"
          >
            Features
          </motion.span>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="text-[clamp(1.8rem,4vw,3rem)] font-bold mb-4 text-slate-50 tracking-[-0.02em]"
          >
            Everything you need to <span className="gradient-text-green">stay protected</span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 15 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-slate-400 text-lg max-w-[560px] mx-auto"
          >
            Powerful tools designed to help you maintain discipline and protect your mind.
          </motion.p>
        </div>

        {/* Feature cards grid */}
        <div className="features-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, i) => (
            <FeatureCard
              key={feature.title}
              title={feature.title}
              description={feature.description}
              icon={feature.icon}
              gradient={feature.gradient}
              index={i}
            />
          ))}
        </div>
      </motion.div>
    </section>
  );
}
