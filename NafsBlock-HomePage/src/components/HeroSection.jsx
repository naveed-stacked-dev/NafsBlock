import React, { useRef, useEffect, useState, useCallback } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

import logoWithName from "../assets/logoName.png";

const TOTAL_FRAMES = 160;

function getFramePath(index) {
  const num = String(index + 1).padStart(3, "0");
  return `/frames/ezgif-frame-${num}.jpg`;
}

export default function HeroSection() {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const [images, setImages] = useState([]);
  const [loadedCount, setLoadedCount] = useState(0);
  const isAllLoaded = loadedCount >= TOTAL_FRAMES;

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  // Preload frames
  useEffect(() => {
    const loaded = [];
    let count = 0;
    for (let i = 0; i < TOTAL_FRAMES; i++) {
      const img = new Image();
      img.src = getFramePath(i);
      img.onload = () => { count++; setLoadedCount(count); };
      loaded[i] = img;
    }
    setImages(loaded);
  }, []);

  const drawFrame = useCallback(
    (frameIndex) => {
      const canvas = canvasRef.current;
      if (!canvas || !images[frameIndex]) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const img = images[frameIndex];
      if (!img.complete || img.naturalWidth === 0) return;

      const parent = canvas.parentElement;
      const w = parent ? parent.clientWidth : window.innerWidth;
      const h = parent ? parent.clientHeight : window.innerHeight;

      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }

      const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
      const x = (w - img.naturalWidth * scale) / 2;
      const y = (h - img.naturalHeight * scale) / 2;
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(img, x, y, img.naturalWidth * scale, img.naturalHeight * scale);
    },
    [images]
  );

  useEffect(() => {
    if (!isAllLoaded) return;
    const unsub = scrollYProgress.on("change", (p) => {
      drawFrame(Math.min(Math.floor(p * TOTAL_FRAMES), TOTAL_FRAMES - 1));
    });
    drawFrame(0);
    return unsub;
  }, [isAllLoaded, scrollYProgress, drawFrame]);

  useEffect(() => {
    const onResize = () => drawFrame(Math.min(Math.floor(scrollYProgress.get() * TOTAL_FRAMES), TOTAL_FRAMES - 1));
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [drawFrame, scrollYProgress]);

  // --- Cinematic text phases ---
  // Phase 1: "Control Your Nafs." (0-15%)
  const t1Op = useTransform(scrollYProgress, [0.0, 0.04, 0.12, 0.18], [0, 1, 1, 0]);
  const t1Y = useTransform(scrollYProgress, [0.0, 0.04, 0.12, 0.18], [30, 0, 0, -20]);

  // Phase 2: "Protect Your Mind." (15-35%)
  const t2Op = useTransform(scrollYProgress, [0.18, 0.22, 0.32, 0.38], [0, 1, 1, 0]);
  const t2Y = useTransform(scrollYProgress, [0.18, 0.22, 0.32, 0.38], [30, 0, 0, -20]);

  // Phase 3: Shield logo + glow (35-55%)
  const shieldOp = useTransform(scrollYProgress, [0.35, 0.42, 0.52, 0.58], [0, 1, 1, 0]);
  const shieldScale = useTransform(scrollYProgress, [0.35, 0.42, 0.52, 0.58], [0.8, 1.1, 1.1, 1]);

  // Phase 4: "Discipline begins with awareness." (55-80%)
  const t4Op = useTransform(scrollYProgress, [0.55, 0.62, 0.75, 0.82], [0, 1, 1, 0]);
  const t4Y = useTransform(scrollYProgress, [0.55, 0.62, 0.75, 0.82], [30, 0, 0, -20]);

  // Phase 5: Glass card with CTA (80-100%)
  const cardOp = useTransform(scrollYProgress, [0.80, 0.88, 1.0], [0, 1, 1]);
  const cardY = useTransform(scrollYProgress, [0.80, 0.88, 1.0], [40, 0, 0]);

  const loadProgress = Math.round((loadedCount / TOTAL_FRAMES) * 100);

  return (
    <div ref={containerRef} className="h-[500vh] relative -mt-[72px] pt-[72px]">
      <div className="sticky top-[72px] h-[calc(100vh-72px)] w-full overflow-hidden">

        {/* Loading Screen */}
        {!isAllLoaded && (
          <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-slate-900">
            <div className="w-[200px] h-[3px] bg-slate-800 rounded-full overflow-hidden mb-3.5">
              <div
                className="h-full bg-gradient-to-r from-[#0F6A4E] to-[#10B981] rounded-full transition-all duration-300"
                style={{ width: `${loadProgress}%` }}
              />
            </div>
            <p className="text-slate-500 text-[13px]">Loading cinematic experience... {loadProgress}%</p>
          </div>
        )}

        {/* Canvas */}
        <canvas 
          ref={canvasRef} 
          className="absolute inset-0 w-full h-full object-cover object-center" 
          style={{ opacity: isAllLoaded ? 1 : 0 }} 
        />

        {/* Gradient overlays */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/50 to-slate-900/20 pointer-events-none" />
        <div className="absolute inset-0 bg-slate-900/25 pointer-events-none" />

        {/* --- Cinematic Text Overlays --- */}
        <div className="absolute inset-0 flex items-center justify-end mr-[5%] pointer-events-none">

          {/* Phase 1 */}
          <motion.div style={{ opacity: t1Op, y: t1Y }} className="absolute text-center bg-slate-900/100 backdrop-blur-[20px] rounded-[20px] px-4 py-6">
            <h1 className="text-[clamp(2.5rem,7vw,5.5rem)] font-extrabold text-slate-50 leading-[1.1] tracking-[-0.03em]">
              Control Your <span className="gradient-text-green">Nafs</span>.
            </h1>
          </motion.div>

          {/* Phase 2 */}
          <motion.div style={{ opacity: t2Op, y: t2Y }} className="absolute text-center bg-slate-900/100 backdrop-blur-[20px] rounded-[20px] px-4 py-6">
            <h2 className="text-[clamp(2rem,6vw,4.5rem)] font-bold text-slate-50 leading-[1.1]">
              Protect Your <span className="text-[#C9A227]">Mind</span>.
            </h2>
          </motion.div>

          {/* Phase 3: Shield */}
          <motion.div style={{ opacity: shieldOp, scale: shieldScale }} className="absolute text-center bg-slate-900/100 backdrop-blur-[20px] rounded-[20px] px-8 py-8 border border-white/5">
            <div className="w-[120px] h-[120px] mx-auto flex items-center justify-center">
               <img src={logoWithName} alt="NafsBlock Logo" className="w-[100px] h-[100px] object-contain drop-shadow-[0_0_25px_rgba(15,106,78,0.8)]" />
            </div>
            {/* Light rays */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] rounded-full bg-[radial-gradient(circle,rgba(15,106,78,0.15)_0%,transparent_70%)] pointer-events-none" />
          </motion.div>

          {/* Phase 4 */}
          <motion.div style={{ opacity: t4Op, y: t4Y }} className="absolute text-center bg-slate-900/100 backdrop-blur-[20px] rounded-[20px] px-4 py-6">
            <p className="text-[clamp(1.2rem,3vw,2rem)] font-light text-slate-400 leading-[1.5] max-w-[600px]">
              Discipline begins with <span className="text-[#C9A227] font-medium">awareness</span>.
            </p>
          </motion.div>

          {/* Phase 5: Glass Card with CTA */}
          <motion.div style={{ opacity: cardOp, y: cardY }} className="absolute pointer-events-auto px-6 w-full max-w-[520px]">
            <div className="bg-slate-900/75 backdrop-blur-[20px] border border-white/5 rounded-[20px] px-10 py-12">
              <h3 className="text-[clamp(1.5rem,3vw,2.2rem)] font-bold text-slate-50 mb-3 leading-[1.2]">
                Control Your <span className="gradient-text-green">Nafs</span>.
              </h3>
              <p className="text-base font-light text-[#C9A227] mb-5">Protect Your Mind.</p>
              <p className="text-base text-slate-400 leading-[1.7] mb-8">
                NafsBlock helps you stay focused and avoid harmful content online.
              </p>
              <a
                href="#install"
                className="inline-flex items-center gap-[10px] px-7 py-3.5 rounded-xl bg-gradient-to-br from-[#0F6A4E] to-[#0B4F3A] text-slate-50 font-semibold text-base no-underline shadow-[0_0_24px_rgba(15,106,78,0.35)] transition-all duration-300 hover:scale-[1.03] hover:shadow-[0_0_36px_rgba(15,106,78,0.5)]"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                </svg>
                Add Extension
              </a>
            </div>
          </motion.div>
        </div>

        {/* Scroll indicator (visible at start) */}
        <motion.div style={{ opacity: t1Op }} className="absolute bottom-8 left-1/2 -translate-x-1/2">
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            className="flex flex-col items-center gap-1.5"
          >
            <span className="text-[11px] text-slate-500 uppercase tracking-[0.2em]">Scroll to explore</span>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth="1.5"><path d="M12 5v14M5 12l7 7 7-7" /></svg>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
