import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";

export default function CursorDot() {
  const [pos, setPos] = useState({ x: -100, y: -100 });

  useEffect(() => {
    const move = (e) => setPos({ x: e.clientX, y: e.clientY });
    window.addEventListener("mousemove", move);
    return () => window.removeEventListener("mousemove", move);
  }, []);

  return (
    <motion.div
      className="fixed top-0 left-0 z-[9999] pointer-events-none"
      animate={{ x: pos.x - 4, y: pos.y - 4 }}
      transition={{ type: "spring", stiffness: 500, damping: 28, mass: 0.5 }}
      style={{
        width: 5,
        height: 5,
        borderRadius: "50%",
        background: "#10B981", // Solid green inside
        boxShadow: "0 0 10px rgba(16,185,129,0.8), 0 0 20px rgba(15,106,78,0.5)",
      }}
    />
  );
}
