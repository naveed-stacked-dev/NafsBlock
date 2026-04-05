/**
 * NafsBlock — Helper Utilities
 */

/**
 * Lightweight debounce function.
 */
export function debounce(fn, ms) {
  let timer;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), ms);
  };
}

/**
 * Motivational messages shown during block overlay.
 */
const MOTIVATIONS = [
  "You chose discipline. Stay committed.",
  "Stay strong. Your future self will thank you.",
  "Discipline builds strength.",
  "Lower your gaze. Protect your heart.",
  "Every moment of resistance makes you stronger.",
  "You are stronger than this temptation.",
  "Real strength is self-control.",
  "This moment will pass. Stay firm.",
  "Guard your eyes, guard your soul.",
  "You are not defined by your urges.",
  "Break the chain. Choose freedom.",
  "Your willpower is your greatest weapon.",
  "Patience is the companion of wisdom.",
  "Control your desires before they control you.",
  "True power is mastering yourself."
];

/**
 * Returns a random motivational quote.
 */
export function getRandomMotivation() {
  return MOTIVATIONS[Math.floor(Math.random() * MOTIVATIONS.length)];
}

/**
 * Play an alert beep using Web Audio API (no external files needed).
 * @param {number} volume - Volume from 0 to 1
 * @param {number} durationMs - Duration in milliseconds
 */
export function playAlertSound(volume = 0.5, durationMs = 1500) {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const gainNode = ctx.createGain();
    gainNode.gain.setValueAtTime(volume, ctx.currentTime);
    gainNode.connect(ctx.destination);

    // First tone — warning beep
    const osc1 = ctx.createOscillator();
    osc1.type = 'square';
    osc1.frequency.setValueAtTime(800, ctx.currentTime);
    osc1.connect(gainNode);
    osc1.start(ctx.currentTime);
    osc1.stop(ctx.currentTime + 0.15);

    // Second tone — lower
    const osc2 = ctx.createOscillator();
    osc2.type = 'square';
    osc2.frequency.setValueAtTime(600, ctx.currentTime + 0.2);
    osc2.connect(gainNode);
    osc2.start(ctx.currentTime + 0.2);
    osc2.stop(ctx.currentTime + 0.35);

    // Third tone — alert
    const osc3 = ctx.createOscillator();
    osc3.type = 'square';
    osc3.frequency.setValueAtTime(800, ctx.currentTime + 0.4);
    osc3.connect(gainNode);
    osc3.start(ctx.currentTime + 0.4);
    osc3.stop(ctx.currentTime + 0.55);

    // Cleanup
    setTimeout(() => {
      ctx.close().catch(() => {});
    }, durationMs);
  } catch (e) {
    // Audio not available — fail silently
  }
}
