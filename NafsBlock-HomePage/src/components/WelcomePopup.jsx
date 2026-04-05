import React, { useState } from 'react';
import bismillahAudio from '../assets/Bismillah.mpeg';
import { motion, AnimatePresence } from 'framer-motion';

export default function WelcomePopup() {
  const [isVisible, setIsVisible] = useState(true);

  const handleEnter = () => {
    // Play audio
    const audio = new Audio(bismillahAudio);
    audio.play().catch(e => console.log('Audio playback failed:', e));
    
    // Hide popup
    setIsVisible(false);
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.8, ease: "easeInOut" } }}
          className="fixed inset-0 z-[999] flex items-center justify-center p-4 bg-[#0F172A]/60 backdrop-blur-sm pb-24"
        >
          
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#10B981] rounded-full blur-[150px] opacity-20 pointer-events-none"></div>

          <motion.div 
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6, ease: "easeOut" }}
            className="relative z-10 w-full max-w-lg mx-auto"
          >
            <div className="bg-[#1E293B]/70 backdrop-blur-2xl border border-white/10 rounded-3xl p-6 md:p-8 md:py-10 text-center shadow-2xl flex flex-col items-center">
              
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
                className="text-[#10B981] font-medium tracking-[0.2em] uppercase text-xs md:text-sm mb-4"
              >
                Welcome to NafsBlock
              </motion.div>

              <h2 className="text-3xl md:text-4xl font-arabic text-white mb-6 leading-[1.6]" dir="rtl">
                اَلسَلامُ عَلَيْكُم وَرَحْمَةُ اَللهِ وَبَرَكاتُهُ
              </h2>
              
              <p className="text-gray-300 mb-8 text-base md:text-lg">
                May the peace, mercy, and blessings of Allah be upon you.
              </p>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleEnter}
                className="group relative inline-flex items-center justify-center px-6 py-3 w-full bg-[#10B981] hover:bg-[#059669] transition-all duration-300 rounded-2xl overflow-hidden font-arabic text-lg md:text-xl text-white shadow-lg focus:outline-none"
                dir="rtl"
              >
                <span className="relative z-10">وَعَلَيْكُمُ السَّلَامُ وَرَحْمَةُ اللهِ وَبَرَكَاتُهُ</span>
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700 ease-in-out"></div>
              </motion.button>
              
              <p className="text-xs md:text-sm text-gray-400 mt-4 opacity-70">
                Click to reply and enter
              </p>

            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
