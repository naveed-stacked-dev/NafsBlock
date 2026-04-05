import React from "react";
import { motion } from "framer-motion";

export default function FeatureCard({ title, description, icon, gradient, index }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.7, delay: index * 0.15, ease: "easeOut" }}
    >
      <motion.div
        animate={{ y: [-5, 5, -5] }}
        transition={{
          duration: 4,
          repeat: Infinity,
          ease: "easeInOut",
          delay: index * 0.8,
        }}
        whileHover={{
          scale: 1.04,
          y: -10,
          transition: { duration: 0.3, ease: "easeOut" },
        }}
        className="bg-white/5 border border-white/10 backdrop-blur-[20px] rounded-[24px] p-8 cursor-default h-full transition-all duration-400 hover:shadow-[0_20px_60px_rgba(0,0,0,0.4)] hover:border-white/15"
      >
        {/* Icon */}
        <div
          className="w-14 h-14 rounded-2xl flex items-center justify-center mb-6 text-white"
          style={{
            background: gradient,
            boxShadow: `0 8px 24px ${gradient.includes("#0F6A4E") ? "rgba(15,106,78,0.3)" : gradient.includes("#C9A227") ? "rgba(201,162,39,0.25)" : "rgba(59,130,246,0.25)"}`,
          }}
        >
          {icon}
        </div>

        {/* Title */}
        <h3 className="text-[20px] font-semibold text-slate-50 mb-3 tracking-[-0.01em]">
          {title}
        </h3>

        {/* Description */}
        <p className="text-[15px] text-slate-400 leading-[1.7]">
          {description}
        </p>
      </motion.div>
    </motion.div>
  );
}
