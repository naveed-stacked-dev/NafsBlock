import React, { useRef } from "react";
import { motion, useInView, useScroll, useTransform } from "framer-motion";

export default function MissionSection() {
  const sectionRef = useRef(null);
  const isInView = useInView(sectionRef, { once: true, margin: "-100px" });

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  const y = useTransform(scrollYProgress, [0, 1], [60, -60]);

  const lines = [
    { text: "The modern internet constantly tests our discipline.", dim: true },
    { text: "", dim: false },
    { text: "NafsBlock was created to help people", dim: false },
    { text: "build stronger habits", dim: false },
    { text: "and protect their minds.", dim: false },
  ];

  return (
    <section
      ref={sectionRef}
      id="mission"
      className="section-padding relative overflow-hidden"
    >
      <div className="islamic-pattern absolute inset-0 opacity-30" />
      <div className="glow-blob-green absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px]" />

      <motion.div style={{ y }} className="relative max-w-3xl mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 1, ease: "easeOut" }}
        >
          <span className="inline-block text-xs uppercase font-medium tracking-[0.3em] text-[#C9A227] mb-8">
            Our Mission
          </span>
        </motion.div>

        <div className="flex flex-col gap-2">
          {lines.map((line, i) =>
            line.text === "" ? (
              <div key={i} className="h-6" />
            ) : (
              <motion.p
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={isInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.8, delay: 0.2 + i * 0.15, ease: "easeOut" }}
                className={`text-[clamp(1.2rem,3vw,1.8rem)] font-light leading-relaxed ${
                  line.dim ? "text-slate-400" : "text-slate-50"
                }`}
              >
                {line.text}
              </motion.p>
            )
          )}
        </div>

        <motion.div
          initial={{ scaleX: 0 }}
          animate={isInView ? { scaleX: 1 } : {}}
          transition={{ duration: 1.2, delay: 1, ease: "easeOut" }}
          className="w-24 h-px bg-gradient-to-r from-transparent via-[#0F6A4E] to-transparent mx-auto mt-12"
        />
      </motion.div>
    </section>
  );
}
