import React, { useRef } from "react";
import { motion, useInView, useScroll, useTransform } from "framer-motion";

export default function ReflectionSection() {
  const sectionRef = useRef(null);
  const isInView = useInView(sectionRef, { once: true, margin: "-100px" });

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  const y = useTransform(scrollYProgress, [0, 1], [30, -30]);

  return (
    <section
      ref={sectionRef}
      className="section-padding relative overflow-hidden"
    >
      <div className="islamic-pattern absolute inset-0 opacity-20" />
      <div className="glow-blob-gold absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px]" />

      <motion.div style={{ y }} className="relative max-w-3xl mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
        >
          <span className="inline-block text-xs uppercase font-medium tracking-[0.3em] text-[#C9A227] mb-8">
            A Moment of Reflection
          </span>
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.9, delay: 0.2 }}
          className="text-[clamp(1.3rem,3vw,2rem)] font-light text-slate-400 leading-[1.7] mb-6"
        >
          Every great journey begins with a single choice.
        </motion.p>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.9, delay: 0.4 }}
          className="text-[clamp(1.3rem,3vw,2rem)] font-light text-slate-50 leading-[1.7] mb-6"
        >
          The choice to <span className="text-[#10B981] font-medium">protect your mind</span>,<br />
          to <span className="text-[#C9A227] font-medium">guard your heart</span>,<br />
          and to <span className="text-[#10B981] font-medium">walk the path of discipline</span>.
        </motion.p>

        <motion.div
          initial={{ scaleX: 0 }}
          animate={isInView ? { scaleX: 1 } : {}}
          transition={{ duration: 1.2, delay: 0.8 }}
          className="w-20 h-px bg-gradient-to-r from-transparent via-[#C9A227] to-transparent mx-auto mt-10"
        />
      </motion.div>
    </section>
  );
}
