import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

// Assets
import motivationImg from "../assets/motivation-section-img.png";
import motivationAudio from "../assets/motivation-audio.mp3";
import motivationSrtRaw from "../assets/motivation.srt?raw";

// Utility: parse SRT into JSON array
function parseSrt(srtText) {
  const blocks = srtText.trim().split(/\n\s*\n/);
  return blocks.map(block => {
    const lines = block.split('\n').map(l => l.trim()).filter(Boolean);
    if (lines.length >= 3) {
      const id = lines[0];
      const timeStr = lines[1];
      const text = lines.slice(2).join(' ');
      const [startStr, endStr] = timeStr.split(' --> ');
      
      const parseTime = (str) => {
        if (!str) return 0;
        const [time, ms] = str.split(',');
        const [h, m, s] = time.split(':').map(Number);
        return h * 3600 + m * 60 + s + (ms ? Number(ms) / 1000 : 0);
      };
      
      return {
        id,
        start: parseTime(startStr),
        end: parseTime(endStr),
        text
      };
    }
    return null;
  }).filter(Boolean);
}

const PlayIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
    <path d="M8 5v14l11-7z" />
  </svg>
);

const PauseIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" className="ml-0.5">
    <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
  </svg>
);

export default function MotivationSection() {
  const sectionRef = useRef(null);
  const audioRef = useRef(null);
  const progressBarRef = useRef(null);
  const progressThumbRef = useRef(null);
  
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [subtitles, setSubtitles] = useState([]);
  const [activeSubtitle, setActiveSubtitle] = useState(null);

  // Initialize subtitles
  useEffect(() => {
    if (motivationSrtRaw) {
      setSubtitles(parseSrt(motivationSrtRaw));
    }
  }, []);

  // Handle visibility (play/pause on scroll)
  useEffect(() => {
    const currentSection = sectionRef.current;
    
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (audioRef.current && audioRef.current.paused) {
            const playPromise = audioRef.current.play();
            if (playPromise !== undefined) {
              playPromise.catch((error) => {
                console.log("Autoplay was prevented:", error);
              });
            }
          }
        } else {
          if (audioRef.current && !audioRef.current.paused) {
            audioRef.current.pause();
          }
        }
      },
      { threshold: 0.5 } // Play when 50% is visible
    );

    if (currentSection) {
      observer.observe(currentSection);
    }

    return () => {
      if (currentSection) {
        observer.unobserve(currentSection);
      }
    };
  }, []);

  // Handle Audio Logic & Progress Animation
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    let rafId = null;

    // Fast loop for progress bar width ONLY (bypasses React renders for smooth 60fps)
    const animateProgress = () => {
      if (audio && progressBarRef.current && !isNaN(audio.duration) && audio.duration > 0) {
        const percent = (audio.currentTime / audio.duration) * 100;
        progressBarRef.current.style.width = `${percent}%`;
        if (progressThumbRef.current) {
          progressThumbRef.current.style.left = `${percent}%`;
        }
      }
      if (!audio.paused && !audio.ended) {
        rafId = requestAnimationFrame(animateProgress);
      }
    };

    // Slower updates for React state (time text, subtitles)
    const handleTimeUpdate = () => {
      setCurrentTime(audio.currentTime);
      
      // Find active subtitle (small buffer so subtitles don't flicker off instantly)
      const currentSub = subtitles.find(
        sub => audio.currentTime >= sub.start && audio.currentTime <= sub.end + 0.2
      );
      
      setActiveSubtitle(currentSub || null);
    };

    const handleLoadedMetadata = () => {
      setDuration(audio.duration);
      if (progressBarRef.current && audio.duration > 0) {
        const percent = (audio.currentTime / audio.duration) * 100;
        progressBarRef.current.style.width = `${percent}%`;
        if (progressThumbRef.current) progressThumbRef.current.style.left = `${percent}%`;
      }
    };

    const handleEnded = () => {
      setIsPlaying(false);
      setCurrentTime(0);
      setActiveSubtitle(null);
      if (progressBarRef.current) progressBarRef.current.style.width = '0%';
      if (progressThumbRef.current) progressThumbRef.current.style.left = '0%';
      if (rafId) cancelAnimationFrame(rafId);
    };

    const handlePlay = () => {
      setIsPlaying(true);
      rafId = requestAnimationFrame(animateProgress);
    };

    const handlePause = () => {
      setIsPlaying(false);
      if (rafId) cancelAnimationFrame(rafId);
    };

    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('timeupdate', handleTimeUpdate);

    return () => {
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [subtitles]);

  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        const playPromise = audioRef.current.play();
        if (playPromise !== undefined) {
          playPromise.catch((error) => console.log("Play failed:", error));
        }
      }
    }
  };

  const handleSeek = (e) => {
    if (audioRef.current && duration) {
      const bounds = e.currentTarget.getBoundingClientRect();
      const clickX = e.clientX - bounds.left;
      const newPercent = Math.max(0, Math.min(1, clickX / bounds.width));
      audioRef.current.currentTime = newPercent * duration;
      
      // Update DOM immediately to avoid lag on click
      if (progressBarRef.current) {
        progressBarRef.current.style.width = `${newPercent * 100}%`;
      }
      if (progressThumbRef.current) {
        progressThumbRef.current.style.left = `${newPercent * 100}%`;
      }
    }
  };

  const formatTime = (time) => {
    if (isNaN(time)) return "0:00";
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  };

  return (
    <section ref={sectionRef} className="relative w-full min-h-screen flex flex-col lg:flex-row bg-[#0A0B10] overflow-hidden">
      
      {/* Left: Full Height Image */}
      <div className="w-full lg:w-1/2 h-[50vh] lg:h-screen relative overflow-hidden shrink-0">
        <img 
          src={motivationImg} 
          alt="Motivation" 
          className="absolute inset-0 w-full h-full object-cover"
        />
        {/* Subtle Overlay to blend edges on mobile */}
        <div className="absolute inset-0 bg-gradient-to-t lg:bg-gradient-to-r from-[#0A0B10] via-transparent to-transparent opacity-80" />
      </div>

      {/* Right: Content centered vertically */}
      <div className="w-full lg:w-1/2 flex flex-col justify-center px-8 sm:px-12 lg:px-20 py-16 lg:py-0 relative z-10 shrink-0">
        
        {/* Audio Element (Hidden) */}
        <audio ref={audioRef} src={motivationAudio} preload="metadata" />

        <div className="w-full max-w-xl mx-auto flex flex-col justify-center min-h-[400px]">
          
          {/* Heading */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="mb-12"
          >
       <h2 className="text-4xl md:text-5xl lg:text-5xl font-light text-white font-amiri tracking-wide bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
          Allah <span className="text-xs text-gray-400 -ml-4 ">(s.w.t)</span> Never Closed The Doors On You.
       </h2>
         <span className="inline-block text-xs font-medium tracking-[0.3em] text-[#C9A227] mb-4">
            No matter how far you go, the door of Allah is always open
          </span>
          </motion.div>

          {/* Player UI - Premium Glassmorphism */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-full p-3 flex items-center justify-between shadow-[0_8px_32px_rgba(0,0,0,0.3)] mb-12 hover:border-[#C9A227]/30 transition-all duration-300 group"
          >
            {/* Play/Pause Button */}
            <button 
              onClick={togglePlay}
              className="w-14 h-14 flex-shrink-0 flex items-center justify-center rounded-full bg-gradient-to-r from-[#C9A227] to-[#DDBE59] text-[#0A0B10] shadow-lg hover:scale-105 transition-all duration-300"
              aria-label={isPlaying ? "Pause" : "Play"}
            >
              {isPlaying ? <PauseIcon /> : <PlayIcon />}
            </button>

            {/* Progress Bar Container */}
            <div 
              className="flex-grow mx-6 relative h-10 flex items-center cursor-pointer group/scrubber"
              onClick={handleSeek}
            >
              <div className="absolute left-0 right-0 h-1.5 bg-white/10 rounded-full overflow-hidden">
                <div 
                  ref={progressBarRef}
                  className="absolute left-0 top-0 bottom-0 bg-gradient-to-r from-[#C9A227] to-[#E9C84A] rounded-full shadow-[0_0_10px_rgba(201,162,39,0.5)] transition-none"
                  style={{ width: '0%' }}
                />
              </div>
              <div 
                ref={progressThumbRef}
                className="absolute h-4 w-4 bg-white rounded-full shadow-[0_0_10px_rgba(255,255,255,0.8)] opacity-0 group-hover/scrubber:opacity-100 transition-opacity transform -translate-x-1/2 -translate-y-1/2 pointer-events-none"
                style={{ left: '0%', top: '50%' }}
              />
            </div>

            {/* Time Codes */}
            <div className="text-sm font-medium text-white/60 w-24 text-right pr-4 tracking-wider">
              {formatTime(currentTime)} / {formatTime(duration)}
            </div>
          </motion.div>

          {/* Active Subtitle Display */}
          <div className="h-28 md:h-36 flex items-center justify-center text-center relative overflow-visible">
            <AnimatePresence mode="wait">
              {activeSubtitle ? (
                <motion.div
                  key={activeSubtitle.id}
                  initial={{ opacity: 0, y: 15, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -15, scale: 0.98 }}
                  transition={{ 
                    duration: 0.6, 
                    ease: [0.22, 1, 0.36, 1] 
                  }}
                  className="absolute inset-0 flex items-center justify-center w-full"
                >
                  <p className="text-xl md:text-2xl lg:text-3xl font-light leading-relaxed bg-gradient-to-br from-white via-white to-white/60 bg-clip-text text-transparent max-w-lg mx-auto drop-shadow-xl whitespace-pre-wrap">
                    {activeSubtitle.text}
                  </p>
                </motion.div>
              ) : (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 0.4 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 1 }}
                  className="absolute inset-0 flex items-center justify-center"
                >
                  <div className="w-2 h-2 rounded-full bg-[#C9A227] animate-pulse shadow-[0_0_15px_rgba(201,162,39,0.5)]" />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

        </div>
      </div>
    </section>
  );
}
