import React from "react";
import { motion } from "framer-motion";

export default function IslamicDivider() {
  return (
    <div className="w-full h-20 relative flex items-center justify-center overflow-hidden">
      <svg
        viewBox="0 0 1200 80"
        className="w-full h-full max-w-[1200px]"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <linearGradient id="divider-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="transparent" />
            <stop offset="20%" stopColor="#0F6A4E" />
            <stop offset="50%" stopColor="#C9A227" />
            <stop offset="80%" stopColor="#0F6A4E" />
            <stop offset="100%" stopColor="transparent" />
          </linearGradient>

          {/* Shimmer gradient */}
          <linearGradient id="shimmer" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#0F6A4E" stopOpacity="0.1" />
            <stop offset="50%" stopColor="#C9A227" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#0F6A4E" stopOpacity="0.1" />
            <animateTransform
              attributeName="gradientTransform"
              type="translate"
              values="-1;1;-1"
              dur="4s"
              repeatCount="indefinite"
            />
          </linearGradient>
        </defs>

        {/* Center horizontal line */}
        <motion.line
          x1="100" y1="40" x2="1100" y2="40"
          stroke="url(#divider-gradient)"
          strokeWidth="0.5"
          strokeOpacity="0.25"
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 3, ease: "easeInOut" }}
        />

        {/* Center 8-pointed star */}
        <g transform="translate(600, 40)" opacity="0.25">
          <motion.path
            d="M0,-18 L5,-5 L18,0 L5,5 L0,18 L-5,5 L-18,0 L-5,-5 Z"
            fill="none"
            stroke="url(#divider-gradient)"
            strokeWidth="0.8"
            initial={{ pathLength: 0, opacity: 0 }}
            whileInView={{ pathLength: 1, opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 3, ease: "easeInOut", delay: 0.5 }}
          />
          {/* Inner star */}
          <motion.path
            d="M0,-10 L3,-3 L10,0 L3,3 L0,10 L-3,3 L-10,0 L-3,-3 Z"
            fill="none"
            stroke="#C9A227"
            strokeWidth="0.5"
            strokeOpacity="0.3"
            initial={{ pathLength: 0 }}
            whileInView={{ pathLength: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 2.5, ease: "easeInOut", delay: 1 }}
          />
          {/* Center circle */}
          <motion.circle
            cx="0" cy="0" r="4"
            fill="none"
            stroke="#0F6A4E"
            strokeWidth="0.5"
            strokeOpacity="0.3"
            initial={{ pathLength: 0 }}
            whileInView={{ pathLength: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 2, ease: "easeInOut", delay: 1.5 }}
          />
        </g>

        {/* Left diamond */}
        <g transform="translate(350, 40)" opacity="0.2">
          <motion.path
            d="M0,-10 L10,0 L0,10 L-10,0 Z"
            fill="none"
            stroke="#0F6A4E"
            strokeWidth="0.6"
            initial={{ pathLength: 0 }}
            whileInView={{ pathLength: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 2, ease: "easeInOut", delay: 0.8 }}
          />
          <motion.circle
            cx="0" cy="0" r="3"
            fill="none"
            stroke="#C9A227"
            strokeWidth="0.4"
            strokeOpacity="0.3"
            initial={{ pathLength: 0 }}
            whileInView={{ pathLength: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.5, ease: "easeInOut", delay: 1.2 }}
          />
        </g>

        {/* Right diamond */}
        <g transform="translate(850, 40)" opacity="0.2">
          <motion.path
            d="M0,-10 L10,0 L0,10 L-10,0 Z"
            fill="none"
            stroke="#0F6A4E"
            strokeWidth="0.6"
            initial={{ pathLength: 0 }}
            whileInView={{ pathLength: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 2, ease: "easeInOut", delay: 0.8 }}
          />
          <motion.circle
            cx="0" cy="0" r="3"
            fill="none"
            stroke="#C9A227"
            strokeWidth="0.4"
            strokeOpacity="0.3"
            initial={{ pathLength: 0 }}
            whileInView={{ pathLength: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.5, ease: "easeInOut", delay: 1.2 }}
          />
        </g>

        {/* Small dots */}
        {[200, 275, 480, 520, 680, 720, 925, 1000].map((x, i) => (
          <motion.circle
            key={x}
            cx={x} cy={40} r={1.5}
            fill="#0F6A4E"
            fillOpacity="0.15"
            initial={{ scale: 0, opacity: 0 }}
            whileInView={{ scale: 1, opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 1.5 + i * 0.1 }}
          />
        ))}

        {/* Shimmer overlay line */}
        <motion.line
          x1="200" y1="40" x2="1000" y2="40"
          stroke="url(#shimmer)"
          strokeWidth="2"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1, delay: 2.5 }}
        />
      </svg>
    </div>
  );
}
