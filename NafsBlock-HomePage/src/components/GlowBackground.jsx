import React from "react";
import { motion } from "framer-motion";

const blobConfigs = {
  hero: [
    { color: "#0F6A4E", size: 500, x: "50%", y: "40%", delay: 0 },
    { color: "#0F6A4E", size: 350, x: "30%", y: "60%", delay: 4 },
    { color: "#C9A227", size: 280, x: "70%", y: "30%", delay: 8 },
  ],
  features: [
    { color: "#0F6A4E", size: 400, x: "15%", y: "30%", delay: 0 },
    { color: "#C9A227", size: 300, x: "85%", y: "50%", delay: 6 },
    { color: "#0F6A4E", size: 350, x: "50%", y: "80%", delay: 12 },
  ],
  default: [
    { color: "#0F6A4E", size: 400, x: "50%", y: "50%", delay: 0 },
    { color: "#C9A227", size: 250, x: "25%", y: "40%", delay: 5 },
    { color: "#0F6A4E", size: 300, x: "75%", y: "60%", delay: 10 },
  ],
};

export default function GlowBackground({ variant = "default" }) {
  const blobs = blobConfigs[variant];

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
      {blobs.map((blob, i) => (
        <motion.div
          key={i}
          animate={{
            x: [-50, 50, -30, 40, -50],
            y: [-30, 30, -20, 25, -30],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: "easeInOut",
            delay: blob.delay,
          }}
          className="absolute rounded-full blur-[120px] opacity-15 -translate-x-1/2 -translate-y-1/2"
          style={{
            left: blob.x,
            top: blob.y,
            width: blob.size,
            height: blob.size,
            background: `radial-gradient(circle at center, ${blob.color} 0%, transparent 60%)`,
          }}
        />
      ))}
    </div>
  );
}
