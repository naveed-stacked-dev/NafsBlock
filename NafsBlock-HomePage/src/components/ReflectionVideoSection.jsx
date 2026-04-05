import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import ayatVideo from '../assets/ayat-video.mp4';

export default function ReflectionVideoSection() {
    const sectionRef = useRef(null);
    const videoRef = useRef(null);
    const [isPlaying, setIsPlaying] = useState(false);

    useEffect(() => {
        const currentSection = sectionRef.current;

        // Intersection Observer to play/pause video based on visibility
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    if (videoRef.current) {
                        // Use a promise to handle play() to avoid AbortError on rapid scroll
                        const playPromise = videoRef.current.play();
                        if (playPromise !== undefined) {
                            playPromise.catch((error) => {
                                if (error.name === 'NotAllowedError') {
                                    // Browsers often block unmuted autoplay.
                                    console.log("Autoplay with audio was blocked by the browser. Waiting for tap.");
                                } else {
                                    console.log("Autoplay was prevented:", error);
                                }
                            });
                        }
                    }
                } else {
                    if (videoRef.current) {
                        videoRef.current.pause();
                    }
                }
            },
            { threshold: 0.6 } // Video plays when 60% of section is visible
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

    return (
        <section
            ref={sectionRef}
            className="relative bg-[#0F172A] py-32 px-6 md:px-16 overflow-hidden"
        >
            {/* Subtle Islamic Geometric Background Pattern */}
            <div
                className="absolute inset-0 opacity-10 pointer-events-none"
                style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%230F6A4E' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
                    backgroundSize: '30px 30px'
                }}
            />

            <div className="relative max-w-7xl mx-auto z-10">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center flex-col-reverse md:flex-row">

                    {/* Left Side: Islamic Pattern & Text */}
                    <motion.div
                        initial={{ opacity: 0, x: -40 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true, amount: 0.5 }}
                        transition={{ duration: 0.8 }}
                        className="flex flex-col justify-center text-white"
                    >
                        <h2 className="text-3xl md:text-5xl font-bold mb-6 text-white tracking-tight">
                            A Moment of Reflection
                        </h2>

                        <p className="text-gray-300 text-lg md:text-xl leading-relaxed mb-8">
                            The Quran strongly warns believers to stay away from zina and any path that leads toward it. These verses remind us of the importance of purity, discipline, and protecting the soul.            </p>

                        <div className="bg-[#1E293B]/60 border border-[#0F6A4E]/30 backdrop-blur-sm rounded-2xl p-8 relative">
                            <div className="absolute top-0 right-0 -mt-4 -mr-4 text-[#0F6A4E] opacity-20 text-8xl font-serif">"</div>

                            <p className="text-2xl md:text-3xl font-arabic text-right leading-[2.5] mb-6 text-[#10B981]" dir="rtl">
                                يُضَـٰعَفْ لَهُ ٱلْعَذَابُ يَوْمَ ٱلْقِيَـٰمَةِ وَيَخْلُدْ فِيهِۦ مُهَانًا
                            </p>

                            <p className="text-gray-300 italic mb-4">
                                "Their punishment will be multiplied on the Day of Judgment, and they will remain in it forever, in disgrace."
                            </p>

                            <div className="flex items-center gap-3 text-sm text-[#10B981] font-medium tracking-wide uppercase">
                                <div className="w-8 h-[1px] bg-[#10B981]"></div>
                                Surah Al-Furqan (25:69)
                            </div>
                        </div>
                    </motion.div>

                    {/* Right Side: Video Player */}
                    <motion.div
                        initial={{ opacity: 0, x: 40 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true, amount: 0.5 }}
                        transition={{ duration: 0.8, delay: 0.2 }}
                        className="relative w-full order-first md:order-last"
                    >
                        {/* Subtle glow behind the video */}
                        <div className="absolute inset-0 bg-[#10B981] opacity-20 blur-[100px] rounded-full scale-90"></div>

                        <div 
                            className="relative rounded-3xl overflow-hidden shadow-2xl border border-white/10 bg-black/50 aspect-[9/16] md:aspect-auto cursor-pointer group"
                            onClick={() => {
                                if (videoRef.current) {
                                    if (videoRef.current.paused) {
                                        videoRef.current.play().catch(err => console.log('Manual play failed:', err));
                                    } else {
                                        videoRef.current.pause();
                                    }
                                }
                            }}
                        >
                            <video
                                ref={videoRef}
                                src={ayatVideo}
                                loop
                                playsInline
                                preload="metadata"
                                className="w-full h-full object-cover rounded-3xl"
                                onPlay={() => setIsPlaying(true)}
                                onPause={() => setIsPlaying(false)}
                            />

                            {/* Play/Pause Button Overlay */}
                            <div className={`absolute inset-0 flex items-center justify-center transition-opacity duration-300 ${isPlaying ? 'opacity-0 group-hover:opacity-100' : 'opacity-100'}`}>
                                <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/30 text-white shadow-lg transition-transform duration-300 hover:scale-110">
                                    {isPlaying ? (
                                        <svg className="w-8 h-8 ml-1" fill="currentColor" viewBox="0 0 24 24">
                                            <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/>
                                        </svg>
                                    ) : (
                                        <svg className="w-8 h-8 ml-1" fill="currentColor" viewBox="0 0 24 24">
                                            <path d="M8 5v14l11-7z"/>
                                        </svg>
                                    )}
                                </div>
                            </div>
                        </div>
                    </motion.div>

                </div>
            </div>
        </section>
    );
}
