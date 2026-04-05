import React, { useState, useEffect, useRef } from "react";
import { motion, useInView, useScroll, useTransform, AnimatePresence } from "framer-motion";

const ayats = [
  {
    surah: "Al-Isra",
    ayah_number: 32,
    reference: "17:32",
    arabic: "وَلَا تَقْرَبُوا الزِّنَا إِنَّهُ كَانَ فَاحِشَةً وَسَاءَ سَبِيلًا",
    translation: "And do not go near adultery. It is truly a shameful deed and an evil way."
  },
  {
    surah: "An-Nur",
    ayah_number: 2,
    reference: "24:2",
    arabic: "الزَّانِيَةُ وَالزَّانِي فَاجْلِدُوا كُلَّ وَاحِدٍ مِنْهُمَا مِائَةَ جَلْدَةٍ",
    translation: "The woman and the man guilty of adultery or fornication, flog each of them with a hundred lashes."
  },
  {
    surah: "An-Nur",
    ayah_number: 3,
    reference: "24:3",
    arabic: "الزَّانِي لَا يَنْكِحُ إِلَّا زَانِيَةً أَوْ مُشْرِكَةً",
    translation: "The adulterer does not marry except an adulteress or a polytheist woman."
  },
  {
    surah: "An-Nur",
    ayah_number: 4,
    reference: "24:4",
    arabic: "وَالَّذِينَ يَرْمُونَ الْمُحْصَنَاتِ",
    translation: "And those who accuse chaste women and do not bring four witnesses—lash them with eighty lashes."
  },
  {
    surah: "An-Nur",
    ayah_number: 5,
    reference: "24:5",
    arabic: "إِلَّا الَّذِينَ تَابُوا مِنْ بَعْدِ ذَٰلِكَ",
    translation: "Except for those who repent after that and reform."
  },
  {
    surah: "An-Nur",
    ayah_number: 6,
    reference: "24:6",
    arabic: "وَالَّذِينَ يَرْمُونَ أَزْوَاجَهُمْ",
    translation: "And those who accuse their wives and have no witnesses except themselves..."
  },
  {
    surah: "An-Nur",
    ayah_number: 7,
    reference: "24:7",
    arabic: "وَالْخَامِسَةُ أَنَّ لَعْنَتَ اللَّهِ عَلَيْهِ",
    translation: "And the fifth oath: that the curse of Allah be upon him if he is lying."
  },
  {
    surah: "An-Nur",
    ayah_number: 8,
    reference: "24:8",
    arabic: "وَيَدْرَؤُا عَنْهَا الْعَذَابَ",
    translation: "But it will prevent punishment from her if she bears witness..."
  },
  {
    surah: "An-Nur",
    ayah_number: 9,
    reference: "24:9",
    arabic: "وَالْخَامِسَةَ أَنَّ غَضَبَ اللَّهِ عَلَيْهَا",
    translation: "And the fifth oath: that the wrath of Allah be upon her if he is truthful."
  },
  {
    surah: "Al-Furqan",
    ayah_number: 68,
    reference: "25:68",
    arabic: "وَلَا يَزْنُونَ",
    translation: "And those who do not commit unlawful sexual intercourse."
  },
  {
    surah: "Al-Mumtahanah",
    ayah_number: 12,
    reference: "60:12",
    arabic: "وَلَا يَزْنِينَ",
    translation: "That they will not commit adultery."
  }
];

const ChevronLeftIcon = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M15 18l-6-6 6-6" />
  </svg>
);

const ChevronRightIcon = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 18l6-6-6-6" />
  </svg>
);

export default function QuranSection() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const sectionRef = useRef(null);
  const isInView = useInView(sectionRef, { once: true, margin: "-100px" });

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  const y = useTransform(scrollYProgress, [0, 1], [40, -40]);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % ayats.length);
    }, 12000); // 12 seconds per slide
    return () => clearInterval(timer);
  }, [currentIndex]);

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % ayats.length);
  };

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + ayats.length) % ayats.length);
  };

  return (
    <section
      ref={sectionRef}
      className="section-padding relative overflow-hidden"
    >
      <div className="glow-blob-gold absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px]" />

      <motion.div style={{ y }} className="relative max-w-4xl mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="mb-12"
        >
          <span className="inline-block text-xs uppercase font-medium tracking-[0.3em] text-[#C9A227]">
            Guidance from the Quran
          </span>
        </motion.div>

        {/* Gold divider top */}
        <motion.div
          initial={{ scaleX: 0 }}
          animate={isInView ? { scaleX: 1 } : {}}
          transition={{ duration: 1, delay: 0.3 }}
          className="flex items-center justify-center gap-4 mb-10"
        >
          <div className="w-16 h-px bg-gradient-to-r from-transparent to-[#C9A227]/50" />
          <div className="w-2 h-2 rotate-45 border border-[#C9A227]/50" />
          <div className="w-16 h-px bg-gradient-to-l from-transparent to-[#C9A227]/50" />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={isInView ? { opacity: 1, scale: 1 } : {}}
          transition={{ duration: 1, delay: 0.5, ease: "easeOut" }}
          className="relative w-full px-12 md:px-20 min-h-[280px] flex items-center justify-center"
        >
          {/* Controls */}
          <button 
            onClick={handlePrev}
            className="absolute z-10 left-0 top-1/2 -translate-y-1/2 p-2 text-[#C9A227]/50 hover:text-[#C9A227] transition-colors focus:outline-none"
            aria-label="Previous Ayat"
          >
            <ChevronLeftIcon />
          </button>
          
          <button 
            onClick={handleNext}
            className="absolute z-10 right-0 top-1/2 -translate-y-1/2 p-2 text-[#C9A227]/50 hover:text-[#C9A227] transition-colors focus:outline-none"
            aria-label="Next Ayat"
          >
            <ChevronRightIcon />
          </button>

          <AnimatePresence mode="wait">
            <motion.div
              key={currentIndex}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.5, ease: "easeInOut" }}
              className="w-full flex flex-col items-center justify-center"
            >
              {/* Arabic verse */}
              <div className="mb-8">
                <p className="font-amiri text-[clamp(1.5rem,4vw,2.5rem)] leading-loose text-[#E9C84A]" style={{ direction: "rtl" }}>
                  {ayats[currentIndex].arabic}
                </p>
              </div>

              {/* Translation */}
              <div className="mb-6">
                <p className="text-[clamp(1rem,2vw,1.25rem)] text-slate-400 font-light italic leading-[1.8]">
                  &ldquo;{ayats[currentIndex].translation}&rdquo;
                </p>
              </div>

              {/* Reference */}
              <div>
                <p className="text-sm text-[#C9A227]/70 tracking-[0.1em] font-medium">
                  — Surah {ayats[currentIndex].surah} ({ayats[currentIndex].reference})
                </p>
              </div>
            </motion.div>
          </AnimatePresence>
        </motion.div>

        {/* Indicators */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={isInView ? { opacity: 1 } : {}}
          transition={{ duration: 0.8, delay: 0.8 }}
          className="flex justify-center flex-wrap gap-2 mt-6"
        >
          {ayats.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentIndex(index)}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                index === currentIndex ? "w-6 bg-[#C9A227]" : "w-1.5 bg-[#C9A227]/30 hover:bg-[#C9A227]/50"
              }`}
              aria-label={`Go to ayat ${index + 1}`}
            />
          ))}
        </motion.div>

        {/* Gold divider bottom */}
        <motion.div
          initial={{ scaleX: 0 }}
          animate={isInView ? { scaleX: 1 } : {}}
          transition={{ duration: 1, delay: 1.3 }}
          className="flex items-center justify-center gap-4 mt-6 md:mt-10"
        >
          <div className="w-16 h-px bg-gradient-to-r from-transparent to-[#C9A227]/50" />
          <div className="w-2 h-2 rotate-45 border border-[#C9A227]/50" />
          <div className="w-16 h-px bg-gradient-to-l from-transparent to-[#C9A227]/50" />
        </motion.div>
      </motion.div>
    </section>
  );
}
