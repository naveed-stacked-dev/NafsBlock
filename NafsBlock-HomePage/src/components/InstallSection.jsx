import React, { useRef, useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { motion, useInView, useScroll, useTransform, AnimatePresence } from "framer-motion";
import Logo from "../assets/logo.png";

// Icons for browsers
const ChromeIcon = () => <img src="https://upload.wikimedia.org/wikipedia/commons/e/e1/Google_Chrome_icon_%28February_2022%29.svg" alt="Chrome" className="w-7 h-7 object-contain drop-shadow-md" />;
const EdgeIcon = () => <img src="https://upload.wikimedia.org/wikipedia/commons/9/98/Microsoft_Edge_logo_%282019%29.svg" alt="Edge" className="w-7 h-7 object-contain drop-shadow-md" />;
const BraveIcon = () => <img src="https://upload.wikimedia.org/wikipedia/commons/9/9d/Brave_lion_icon.svg" alt="Brave" className="w-7 h-7 object-contain drop-shadow-md" />;
const FirefoxIcon = () => <img src="https://upload.wikimedia.org/wikipedia/commons/a/a0/Firefox_logo%2C_2019.svg" alt="Firefox" className="w-7 h-7 object-contain drop-shadow-md" />;

const STORE_LINKS = {
  chrome: "https://chrome.google.com/webstore/detail/YOUR_ID", // TODO: Update ID later
  edge: "https://microsoftedge.microsoft.com/addons/detail/YOUR_ID",
  brave: "https://chrome.google.com/webstore/detail/YOUR_ID",
  firefox: "https://addons.mozilla.org/en-US/firefox/addon/YOUR_ID/"
};

const BROWSERS = [
  { id: 'chrome', name: 'Chrome', icon: <ChromeIcon /> },
  { id: 'edge', name: 'Edge', icon: <EdgeIcon /> },
  { id: 'brave', name: 'Brave', icon: <BraveIcon /> },
  { id: 'firefox', name: 'Firefox', icon: <FirefoxIcon /> }
];

const BROWSER_STEPS = {
  chrome: [
    "Click 'Add to Chrome'",
    "Confirm installation",
    "Enable extension",
    "Enable Incognito mode important"
  ],
  edge: [
    "Click 'Add to Edge'",
    "Allow extensions from Chrome Store (if prompted)",
    "Confirm installation",
    "Enable InPrivate mode important"
  ],
  brave: [
    "Click 'Add to Brave'",
    "Confirm installation",
    "Enable InPrivate mode important"
  ],
  firefox: [
    "Click 'Add to Firefox'",
    "Confirm installation",
    "Enable Private mode important"
  ]
};

const benefits = [
  { text: "Block harmful content instantly", icon: "✔" },
  { text: "Stay focused while browsing", icon: "✔" },
  { text: "Build stronger self-discipline", icon: "✔" },
];

export default function InstallSection() {
  const sectionRef = useRef(null);
  const isInView = useInView(sectionRef, { once: true, margin: "-100px" });

  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [selectedBrowser, setSelectedBrowser] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Close modal on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setIsModalOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleBrowserSelect = (browser) => {
    setSelectedBrowser(browser);
    setIsDropdownOpen(false);
    setIsModalOpen(true);
  };

  const handleInstallClick = () => {
    if (selectedBrowser && STORE_LINKS[selectedBrowser.id]) {
      window.open(STORE_LINKS[selectedBrowser.id], "_blank");
    }
  };

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  const y = useTransform(scrollYProgress, [0, 1], [40, -40]);

  return (
    <section
      ref={sectionRef}
      id="install"
      className="section-padding relative z-20 overflow-x-clip"
    >
      <div className="glow-blob-green absolute top-[30%] left-[10%] w-[250px] md:w-[400px] h-[250px] md:h-[400px] pointer-events-none opacity-60 mix-blend-screen" />
      <div className="glow-blob-gold absolute bottom-[20%] right-[10%] w-[200px] md:w-[300px] h-[200px] md:h-[300px] pointer-events-none opacity-60 mix-blend-screen" />

      <motion.div style={{ y }} className="relative max-w-6xl mx-auto z-10 w-full px-4 sm:px-6 lg:px-8">
        <div className="problem-grid grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Left — Browser Mockup */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.8 }}
            className="w-full"
          >
            <div className="bg-slate-800 rounded-2xl overflow-hidden border border-white/5 shadow-[0_20px_60px_rgba(0,0,0,0.3)] w-full max-w-xl mx-auto">
              {/* Browser chrome */}
              <div className="px-4 py-3 bg-slate-900 flex items-center gap-2 border-b border-white/5">
                <div className="flex gap-1.5 shrink-0">
                  <div className="w-2.5 h-2.5 rounded-full bg-red-500" />
                  <div className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                  <div className="w-2.5 h-2.5 rounded-full bg-green-500" />
                </div>
                <div className="flex-1 ml-3 px-3 py-1.5 bg-white/5 rounded-md text-xs text-slate-500 truncate">
                  nafsblock.com
                </div>
              </div>
              {/* Block overlay */}
              <div className="px-6 py-12 md:py-16 text-center bg-gradient-to-br from-slate-900/95 to-slate-800/90 min-h-[250px] md:min-h-[280px] flex flex-col items-center justify-center">
                <div className="w-14 h-14 md:w-16 md:h-16 rounded-2xl bg-gradient-to-br from-[#0F6A4E] to-[#10B981] flex items-center justify-center mb-5 shadow-[0_0_30px_rgba(15,106,78,0.4)]">
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                    <path d="M12 8v4M12 16h.01" />
                  </svg>
                </div>
                <h4 className="text-lg md:text-xl font-bold text-slate-50 mb-2">
                  Content Blocked
                </h4>
                <p className="text-xs md:text-sm text-slate-400 max-w-[280px]">
                  NafsBlock has protected you from potentially harmful content.
                </p>
                <div className="mt-5 px-5 py-2 rounded-lg border border-[#0F6A4E]/40 text-[#10B981] text-[12px] md:text-[13px] font-medium">
                  Protection Active
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right — Text + CTA */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="w-full text-center lg:text-left flex flex-col items-center lg:items-start"
          >
            <span className="inline-block text-xs uppercase font-bold tracking-[0.3em] text-[#10B981] mb-4">
              Get Protected
            </span>

            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-slate-50 leading-[1.2] mb-6 md:mb-8">
              Take Control of Your
              <br className="hidden sm:block" />
              <span className="gradient-text-green sm:ml-2 lg:ml-0">Online Habits</span>
            </h2>

            {/* Benefits */}
            <div className="flex flex-col gap-4 mb-10 w-full max-w-sm">
              {benefits.map((b, i) => (
                <motion.div
                  key={b.text}
                  initial={{ opacity: 0, x: 20 }}
                  animate={isInView ? { opacity: 1, x: 0 } : {}}
                  transition={{ duration: 0.5, delay: 0.4 + i * 0.12 }}
                  className="flex items-center gap-3 md:gap-4 text-left"
                >
                  <div className="w-8 h-8 rounded-lg bg-[#0F6A4E]/20 flex items-center justify-center text-[#10B981] text-sm font-bold shrink-0">
                    {b.icon}
                  </div>
                  <span className="text-sm md:text-base text-slate-300 font-medium">{b.text}</span>
                </motion.div>
              ))}
            </div>

            {/* Custom Interactive Dropdown Component */}
            <motion.div 
              className="relative inline-block w-full sm:w-auto z-50 pointer-events-auto"
              initial={{ opacity: 0, y: 10 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.7 }}
            >
              <button
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="w-full sm:w-auto inline-flex items-center justify-between gap-4 px-6 md:px-8 py-4 rounded-xl bg-gradient-to-br from-[#0F6A4E] to-[#0B4F3A] text-slate-50 font-bold text-base md:text-lg shadow-[0_0_25px_rgba(15,106,78,0.4)] transition-all duration-300 hover:scale-[1.02] hover:shadow-[0_0_35px_rgba(15,106,78,0.6)]"
              >
                <div className="flex items-center gap-3">
                  <div className="w-7 h-7 md:w-8 md:h-8 flex items-center justify-center">
                    <img src={Logo} alt="NafsBlock Logo" className="w-full h-full object-contain drop-shadow-lg" />
                  </div>
                  <span>Add Extension</span>
                </div>
                <motion.svg 
                  animate={{ rotate: isDropdownOpen ? 180 : 0 }} 
                  width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
                >
                  <polyline points="6 9 12 15 18 9" />
                </motion.svg>
              </button>

              <AnimatePresence>
                {isDropdownOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -10, scale: 0.95 }}
                    transition={{ duration: 0.2 }}
                    className="absolute top-full left-0 right-0 sm:right-auto mt-3 w-full sm:min-w-[220px] bg-[#0F172A]/95 backdrop-blur-2xl border border-white/10 rounded-2xl shadow-[0_30px_60px_-15px_rgba(0,0,0,0.8)] overflow-hidden z-[100]"
                  >
                    <ul>
                      {BROWSERS.map((b) => (
                        <li key={b.id}>
                          <button
                            onClick={() => handleBrowserSelect(b)}
                            className="w-full flex items-center gap-4 px-6 py-4 text-left text-slate-200 hover:bg-[#1E293B] hover:text-white transition-all group"
                          >
                            <span className="text-xl md:text-2xl group-hover:scale-110 transition-transform origin-center">{b.icon}</span>
                            <span className="font-semibold tracking-wide flex-1">{b.name}</span>
                            <span className="opacity-0 group-hover:opacity-100 transition-opacity text-[#10B981] font-bold">&rarr;</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>

            {/* Trust line */}
            <div className="mt-8 text-center lg:text-left">
              <p className="text-xs md:text-sm text-slate-400 font-medium tracking-wide">
                ⭐ Trusted by users worldwide for discipline
              </p>
              <p className="text-[12px] md:text-[13px] text-slate-500 mt-1.5 font-semibold uppercase tracking-wider">
                100% Free • Installs in seconds
              </p>
            </div>
          </motion.div>
        </div>
      </motion.div>

      {/* Guided Modal Override mapped to Document.Body */}
      {mounted && createPortal(
        <AnimatePresence>
          {isModalOpen && selectedBrowser && (
            <div className="fixed inset-0 z-[999999] flex items-center justify-center p-4 sm:p-6 md:p-12">
              {/* Backdrop */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsModalOpen(false)}
                className="absolute inset-0 bg-[#0F172A]/90 backdrop-blur-md cursor-pointer"
              />
              
              {/* Modal Body */}
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="relative w-full max-w-md bg-gradient-to-b from-[#1E293B] to-[#0F172A] border border-white/10 rounded-[2rem] shadow-[0_30px_80px_-15px_rgba(0,0,0,1)] overflow-hidden"
              >
                <div className="p-8 sm:p-10">
                  
                  {/* Close Button */}
                  <button 
                    onClick={() => setIsModalOpen(false)}
                    className="absolute top-5 right-5 text-slate-400 hover:text-white transition-colors bg-white/5 hover:bg-white/10 hover:shadow-lg rounded-full p-2"
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="18" y1="6" x2="6" y2="18"></line>
                      <line x1="6" y1="6" x2="18" y2="18"></line>
                    </svg>
                  </button>

                  <div className="text-center mb-8">
                    <div className="w-16 h-16 mx-auto mb-5 rounded-2xl bg-gradient-to-br from-white/10 to-white/5 flex items-center justify-center border border-white/20 shadow-inner">
                      <img src={Logo} alt="Logo" className="w-10 h-10 object-contain drop-shadow-md" />
                    </div>
                    <h3 className="text-2xl font-bold text-white mb-2">Install NafsBlock</h3>
                    <p className="text-sm text-slate-300 font-medium">Take control of your browsing in seconds.</p>
                  </div>

                  <div className="bg-black/30 rounded-2xl p-6 mb-8 border border-white/5 shadow-inner">
                    <div className="flex items-center gap-4 mb-6 text-white font-semibold">
                      <span className="text-3xl">{selectedBrowser.icon}</span>
                      <span className="tracking-wide">For {selectedBrowser.name}</span>
                    </div>
                    
                    <ul className="space-y-4">
                      {BROWSER_STEPS[selectedBrowser.id].map((step, idx) => (
                        <li key={idx} className="flex items-start gap-4 text-slate-200 text-sm leading-relaxed font-medium">
                          <span className="w-6 h-6 rounded-full bg-[#0F6A4E]/30 text-[#10B981] flex items-center justify-center text-xs font-black shrink-0 shadow-sm mt-0.5">
                            {idx + 1}
                          </span>
                          {step}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-4">
                    <button 
                      onClick={handleInstallClick}
                      className="w-full flex items-center justify-center py-4 rounded-xl bg-gradient-to-br from-[#0F6A4E] to-[#0B4F3A] text-white font-black tracking-wide text-lg shadow-[0_0_20px_rgba(15,106,78,0.4)] hover:shadow-[0_0_35px_rgba(15,106,78,0.7)] transition-all hover:scale-[1.02]"
                    >
                      Add to {selectedBrowser.name}
                    </button>
                    
                    <button 
                      onClick={() => setIsModalOpen(false)}
                      className="w-full py-3 text-slate-400 hover:text-white text-sm font-bold tracking-wide transition-colors"
                    >
                      I have installed
                    </button>
                  </div>

                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>,
        document.body
      )}

    </section>
  );
}
