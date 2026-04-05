/**
 * NafsBlock — Content Script (v4)
 * Two-step blocking: soft prompt modal → full overlay with dual audio.
 * Conditional blocking: only active when hasSaved && not expired.
 * Hybrid detection: keywords + HuggingFace AI classification.
 * Fixes Google DOM compatibility issues.
 */

import { detectContent } from '../utils/detection.js';

(function () {
  'use strict';

  // =========================================================================
  // CONSTANTS
  // =========================================================================

  const PROMPT_ID = '__nafsblock_prompt__';
  const OVERLAY_ID = '__nafsblock_overlay__';
  const WRAPPER_ID = '__nafsblock_wrapper__';
  const TIMER_ID = '__nafsblock_timer__';
  const MSG_ID = '__nafsblock_message__';
  const SUBMSG_ID = '__nafsblock_submessage__';

  // HuggingFace free inference API (no key needed for public models)
  const HF_API_URL = 'https://api-inference.huggingface.co/models/michellejieli/NSFW_text_classifier';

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

  // =========================================================================
  // STATE
  // =========================================================================

  let config = {
    cooldownDuration: 30,
    customKeywords: [],
    blockUntil: 0,
    hasSaved: false,
    blockUntilTimestamp: 0
  };

  let isBlocked = false;
  let isPromptShowing = false;
  let reinjectionInterval = null;
  let observer = null;
  let countdownTimer = null;
  let ayatAudio = null;

  // =========================================================================
  // PROTECTION ACTIVE CHECK
  // =========================================================================

  /**
   * Returns true only if the user has saved a duration AND it hasn't expired.
   * ALL detection should be gated behind this check.
   */
  function isProtectionActive() {
    return config.hasSaved === true && Date.now() < config.blockUntilTimestamp;
  }

  /**
   * Check if duration has expired and reset hasSaved if so.
   */
  function checkAndHandleExpiry() {
    if (config.hasSaved && config.blockUntilTimestamp > 0 && Date.now() >= config.blockUntilTimestamp) {
      config.hasSaved = false;
      try {
        chrome.storage.local.set({ hasSaved: false });
      } catch (e) {}
    }
  }

  // =========================================================================
  // AUDIO SYSTEM (two-step: warning → ayat loop)
  // =========================================================================

  function playWarningThenCallback(onFinished) {
    try {
      const warning = new Audio(chrome.runtime.getURL("warning-alarm.mp3"));
      warning.volume = 1;
      warning.onended = () => {
        if (onFinished) onFinished();
      };
      warning.onerror = () => {
        if (onFinished) onFinished();
      };
      warning.play().catch(() => {
        if (onFinished) onFinished();
      });
    } catch (e) {
      if (onFinished) onFinished();
    }
  }

  function startAyatLoop() {
    try {
      stopAyatLoop();
      ayatAudio = new Audio(chrome.runtime.getURL("ayat.mpeg"));
      ayatAudio.loop = true;
      ayatAudio.volume = 1;
      ayatAudio.play().catch(() => {});
    } catch (e) {}
  }

  function stopAyatLoop() {
    if (ayatAudio) {
      try {
        ayatAudio.pause();
        ayatAudio.currentTime = 0;
        ayatAudio.src = '';
      } catch (e) {}
      ayatAudio = null;
    }
  }

  // =========================================================================
  // UTILITY
  // =========================================================================

  function getRandomMotivation() {
    return MOTIVATIONS[Math.floor(Math.random() * MOTIVATIONS.length)];
  }

  function getIconURL() {
    try {
      return chrome.runtime.getURL("icons/icon128.png");
    } catch (e) {
      return '';
    }
  }

  // =========================================================================
  // STEP 1: SOFT PROMPT MODAL
  // =========================================================================

  function createPromptHTML() {
    const iconUrl = getIconURL();
    return `
      <div style="
        position: fixed;
        top: 0; left: 0; right: 0; bottom: 0;
        width: 100vw; height: 100vh;
        background: rgba(15, 23, 42, 0.98);
        backdrop-filter: blur(8px);
        -webkit-backdrop-filter: blur(8px);
        z-index: 2147483646;
        display: flex;
        align-items: center;
        justify-content: center;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        animation: nafsblockFadeIn 0.3s ease-out;
      " id="${PROMPT_ID}">
        <div style="
          background: #0F172A;
          border-radius: 16px;
          padding: 32px;
          max-width: 420px;
          width: 90%;
          text-align: center;
          box-shadow: 0 25px 60px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(255,255,255,0.05);
          animation: nafsblockSlideUp 0.35s ease-out;
        ">
          ${iconUrl ? `
          <img src="${iconUrl}" alt="NafsBlock" style="
            width: 80px; height: 80px;
            margin: 0 auto 20px;
            display: block;
            border-radius: 16px;
          " />
          ` : `
          <div style="
            width: 80px; height: 80px;
            margin: 0 auto 20px;
            border-radius: 50%;
            border: 3px solid #f59e0b;
            display: flex; align-items: center; justify-content: center;
          ">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
            </svg>
          </div>
          `}

          <div style="
            color: #f59e0b;
            font-size: 22px;
            font-weight: 700;
            margin-bottom: 12px;
            letter-spacing: 0.5px;
          ">⚠️ Warning</div>

          <div style="
            color: #94a3b8;
            font-size: 15px;
            line-height: 1.6;
            margin-bottom: 28px;
          ">This content may harm your discipline.<br>Do you want to close this tab?</div>

          <div style="display: flex; gap: 12px; justify-content: center;">
            <button id="__nafsblock_yes__" style="
              padding: 12px 32px;
              background: linear-gradient(135deg, #0F6A4E, #12855f);
              border: none;
              border-radius: 10px;
              color: white;
              font-size: 15px;
              font-weight: 700;
              cursor: pointer;
              transition: all 0.2s;
              box-shadow: 0 4px 12px rgba(15, 106, 78, 0.4);
              letter-spacing: 0.3px;
            ">Yes, Close</button>

            <button id="__nafsblock_no__" style="
              padding: 12px 32px;
              background: transparent;
              border: 1px solid #334155;
              border-radius: 10px;
              color: #94a3b8;
              font-size: 15px;
              font-weight: 600;
              cursor: pointer;
              transition: all 0.2s;
              letter-spacing: 0.3px;
            ">No</button>
          </div>
        </div>

        <style>
          @keyframes nafsblockFadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
          }
          @keyframes nafsblockSlideUp {
            from { opacity: 0; transform: translateY(20px) scale(0.95); }
            to { opacity: 1; transform: translateY(0) scale(1); }
          }
        </style>
      </div>
    `;
  }

  function showSoftPrompt() {
    if (isPromptShowing || isBlocked) return;
    isPromptShowing = true;

    const existing = document.getElementById(PROMPT_ID);
    if (existing) existing.remove();

    const container = document.createElement('div');
    container.innerHTML = createPromptHTML();
    const promptEl = container.firstElementChild;

    const appendTarget = document.body || document.documentElement;
    if (!appendTarget) {
      isPromptShowing = false;
      return;
    }
    appendTarget.appendChild(promptEl);

    const yesBtn = document.getElementById('__nafsblock_yes__');
    if (yesBtn) {
      yesBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        handleYesClick();
      });
    }

    const noBtn = document.getElementById('__nafsblock_no__');
    if (noBtn) {
      noBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        handleNoClick();
      });
    }
  }

  function removePrompt() {
    const prompt = document.getElementById(PROMPT_ID);
    if (prompt) prompt.remove();
    isPromptShowing = false;
  }

  // =========================================================================
  // BUTTON HANDLERS
  // =========================================================================

  function handleYesClick() {
    const prompt = document.getElementById(PROMPT_ID);
    if (prompt) {
      // Clear the parent's opaque background so the transparency works
      prompt.style.background = 'transparent';
      prompt.style.backdropFilter = 'none';
      prompt.style.webkitBackdropFilter = 'none';

      prompt.innerHTML = `
        <div style="
          position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
          background: rgba(220, 38, 38, 0.6); /* Semi-transparent red */
          backdrop-filter: blur(8px); /* Blurs the content slightly behind it */
          -webkit-backdrop-filter: blur(8px);
          display: flex; flex-direction: column; align-items: center; justify-content: center;
          color: white; font-family: -apple-system, sans-serif;
          z-index: 2147483647;
          animation: nafsblockFadeIn 0.2s ease-out;
        ">
          <svg style="width: 64px; height: 64px; margin-bottom: 24px; animation: nafsblockPulse 2s infinite;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
          </svg>
          <div style="font-size: 36px; font-weight: 800; letter-spacing: 4px; margin-bottom: 16px;">CLOSING TAB</div>
          <div style="font-size: 16px; opacity: 0.9;">NafsBlock is protecting you...</div>
          <div style="font-size: 16px; opacity: 0.9;">Protect your Chastity</div>
        </div>
      `;
    }

    playWarningThenCallback(() => {
      try {
        chrome.runtime.sendMessage({ action: "CLOSE_TAB" });
      } catch (e) {
        try { window.close(); } catch (e2) {}
      }
    });
    updateStats();
  }

  function handleNoClick() {
    removePrompt();
    playWarningThenCallback(() => {
      startAyatLoop();
    });
    triggerFullBlock();
    updateStats();
  }

  // =========================================================================
  // STEP 2: FULL BLOCK OVERLAY (only after NO click)
  // =========================================================================

  function createOverlayHTML(remainingSeconds) {
    const iconUrl = getIconURL();
    return `
      <div style="
        position: fixed;
        top: 0; left: 0; right: 0; bottom: 0;
        width: 100vw; height: 100vh;
        background: linear-gradient(135deg, #1a0000 0%, #0d0d0d 30%, #1a0000 60%, #330000 100%);
        z-index: 2147483647;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        pointer-events: all;
        cursor: not-allowed;
        user-select: none;
        -webkit-user-select: none;
        animation: nafsblockOverlayFadeIn 0.4s ease-out;
      " id="${OVERLAY_ID}">

        <!-- Blinking red border -->
        <div style="
          position: absolute;
          top: 0; left: 0; right: 0; bottom: 0;
          border: 4px solid transparent;
          pointer-events: none;
          animation: nafsblockBorderBlink 1s ease-in-out infinite;
        "></div>

        <!-- Logo / Shield Icon -->
        ${iconUrl ? `
        <img src="${iconUrl}" alt="NafsBlock" style="
          width: 100px; height: 100px;
          border-radius: 20px;
          margin-bottom: 24px;
          box-shadow: 0 0 40px rgba(220, 38, 38, 0.3);
        " />
        ` : `
        <div style="
          width: 100px; height: 100px;
          border: 4px solid #dc2626;
          border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
          margin-bottom: 24px;
          box-shadow: 0 0 40px rgba(220, 38, 38, 0.4);
          animation: nafsblockPulse 2s ease-in-out infinite;
        ">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#dc2626" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
            <line x1="4.5" y1="4.5" x2="19.5" y2="19.5"/>
          </svg>
        </div>
        `}

        <!-- Blocked Message -->
        <div style="
          color: #dc2626;
          font-size: 28px;
          font-weight: 800;
          letter-spacing: 4px;
          text-transform: uppercase;
          margin-bottom: 16px;
          text-shadow: 0 0 20px rgba(220, 38, 38, 0.5);
        ">BLOCKED</div>

        <!-- Quranic Verse -->
        <div style="
          max-width: 600px;
          text-align: center;
          margin-bottom: 40px;
          padding: 0 20px;
          opacity: 0.95;
          animation: nafsblockSlideUp 0.6s ease-out 0.2s both;
        ">
          <!-- Arabic text -->
          <p style="
            font-family: 'Amiri', 'Traditional Arabic', serif;
            font-size: clamp(1.5rem, 4vw, 2.5rem);
            line-height: 2;
            color: #10b981;
            direction: rtl;
            margin: 0 0 16px 0;
            text-shadow: 0 0 20px rgba(16, 185, 129, 0.2);
          ">
            \u0648\u064e\u0644\u064e\u0627 \u062a\u064e\u0642\u0652\u0631\u064e\u0628\u064f\u0648\u0627\u06df \u0671\u0644\u0632\u0650\u0651\u0646\u064e\u0649\u0670\u0653 \u06d6 \u0625\u0650\u0646\u064e\u0651\u0647\u064f\u06e5 \u0643\u064e\u0627\u0646\u064e \u0641\u064e\u0640\u0670\u062d\u0650\u0634\u064e\u0629\u064b\u06ed \u0648\u064e\u0633\u064e\u0622\u0621\u064e \u0633\u064e\u0628\u0650\u064a\u0644\u064b\u06ed\u0627
          </p>

          <!-- English translation -->
          <p style="
            font-size: clamp(1rem, 2vw, 1.25rem);
            color: #94a3b8;
            font-weight: 300;
            font-style: italic;
            line-height: 1.8;
            margin: 0 0 16px 0;
          ">
            &ldquo;Do not go near adultery.<br/>It is truly a shameful deed and an evil way.&rdquo;
          </p>

          <!-- Citation -->
          <p style="
            font-size: 14px;
            color: #086848ff;
            letter-spacing: 0.1em;
            font-weight: 500;
            margin: 0;
            text-transform: uppercase;
          ">
            — Surah Al-Isra (17:32)
          </p>
        </div>

        <!-- Timer -->
        <div style="
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
        ">
          <div id="${TIMER_ID}" style="
            color: #dc2626;
            font-size: 48px;
            font-weight: 700;
            font-variant-numeric: tabular-nums;
            text-shadow: 0 0 15px rgba(220, 38, 38, 0.4);
          ">${remainingSeconds}s</div>
          <div id="${SUBMSG_ID}" style="
            color: #737373;
            font-size: 13px;
            letter-spacing: 2px;
            text-transform: uppercase;
            margin-bottom: 24px;
          ">COOLDOWN ACTIVE</div>
          
          <!-- Motivational Message -->
          <div id="${MSG_ID}" style="
            color: #e5e5e5;
            font-size: 16px;
            font-weight: 400;
            max-width: 500px;
            text-align: center;
            line-height: 1.6;
            opacity: 0.8;
            font-style: italic;
          ">${getRandomMotivation()}</div>
        </div>

        <!-- Realistic Fire Animation at Bottom -->
        <div style="
          position: absolute;
          bottom: 0; left: 0; right: 0;
          height: 180px;
          pointer-events: none;
          overflow: hidden;
          z-index: 1;
        ">
          <!-- Fire Layer 1 (core bright flames) -->
          <div style="
            position: absolute;
            bottom: -20px; left: -10%; right: -10%;
            height: 160px;
            background:
              radial-gradient(ellipse at 20% 100%, #ff4500cc 0%, transparent 55%),
              radial-gradient(ellipse at 50% 100%, #ff6600dd 0%, transparent 50%),
              radial-gradient(ellipse at 80% 100%, #ff4500cc 0%, transparent 55%),
              radial-gradient(ellipse at 35% 100%, #ff8c00bb 0%, transparent 45%),
              radial-gradient(ellipse at 65% 100%, #ff8c00bb 0%, transparent 45%);
            filter: blur(8px);
            animation: nafsblockFire1 3s ease-in-out infinite alternate;
          "></div>
          <!-- Fire Layer 2 (mid orange glow) -->
          <div style="
            position: absolute;
            bottom: -10px; left: -5%; right: -5%;
            height: 120px;
            background:
              radial-gradient(ellipse at 30% 100%, #ff6600aa 0%, transparent 50%),
              radial-gradient(ellipse at 70% 100%, #ff6600aa 0%, transparent 50%),
              radial-gradient(ellipse at 50% 100%, #ffaa00cc 0%, transparent 40%);
            filter: blur(12px);
            animation: nafsblockFire2 2.5s ease-in-out infinite alternate-reverse;
          "></div>
          <!-- Fire Layer 3 (outer red glow) -->
          <div style="
            position: absolute;
            bottom: -30px; left: -15%; right: -15%;
            height: 200px;
            background:
              radial-gradient(ellipse at 25% 100%, #dc262688 0%, transparent 60%),
              radial-gradient(ellipse at 75% 100%, #dc262688 0%, transparent 60%),
              radial-gradient(ellipse at 50% 100%, #cc000066 0%, transparent 50%);
            filter: blur(20px);
            animation: nafsblockFire3 4s ease-in-out infinite alternate;
          "></div>
          <!-- Sparks / Embers -->
          <div style="
            position: absolute;
            bottom: 30px; left: 10%; width: 4px; height: 4px;
            background: #ffcc00;
            border-radius: 50%;
            box-shadow: 0 0 6px 2px #ffcc00;
            animation: nafsblockSpark1 2s ease-out infinite;
          "></div>
          <div style="
            position: absolute;
            bottom: 40px; left: 55%; width: 3px; height: 3px;
            background: #ff8800;
            border-radius: 50%;
            box-shadow: 0 0 4px 2px #ff8800;
            animation: nafsblockSpark2 2.8s ease-out infinite;
          "></div>
          <div style="
            position: absolute;
            bottom: 25px; left: 80%; width: 3px; height: 3px;
            background: #ffaa00;
            border-radius: 50%;
            box-shadow: 0 0 5px 2px #ffaa00;
            animation: nafsblockSpark3 3.2s ease-out infinite;
          "></div>
        </div>

        <!-- Bottom Bar -->
        <div style="
          position: absolute;
          bottom: 24px;
          color: #404040;
          font-size: 12px;
          letter-spacing: 1px;
          z-index: 2;
        ">NafsBlock — Discipline Shield Active</div>

        <style>
          @keyframes nafsblockPulse {
            0%, 100% { box-shadow: 0 0 40px rgba(220, 38, 38, 0.4); }
            50% { box-shadow: 0 0 60px rgba(220, 38, 38, 0.7); }
          }
          @keyframes nafsblockOverlayFadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
          }
          @keyframes nafsblockBorderBlink {
            0%, 100% { border-color: transparent; }
            50% { border-color: #dc2626; }
          }
          @keyframes nafsblockSlideUp {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
          }
          @keyframes nafsblockFire1 {
            0%   { transform: scaleY(1) scaleX(1); opacity: 0.8; }
            25%  { transform: scaleY(1.15) scaleX(0.95); opacity: 0.9; }
            50%  { transform: scaleY(0.9) scaleX(1.05); opacity: 1; }
            75%  { transform: scaleY(1.1) scaleX(0.98); opacity: 0.85; }
            100% { transform: scaleY(1.05) scaleX(1.02); opacity: 0.9; }
          }
          @keyframes nafsblockFire2 {
            0%   { transform: scaleY(1) translateX(0); opacity: 0.7; }
            33%  { transform: scaleY(1.2) translateX(5px); opacity: 0.9; }
            66%  { transform: scaleY(0.85) translateX(-5px); opacity: 0.75; }
            100% { transform: scaleY(1.1) translateX(0); opacity: 0.85; }
          }
          @keyframes nafsblockFire3 {
            0%   { transform: scaleY(1); opacity: 0.5; }
            50%  { transform: scaleY(1.2); opacity: 0.7; }
            100% { transform: scaleY(0.95); opacity: 0.55; }
          }
          @keyframes nafsblockSpark1 {
            0%   { transform: translateY(0) scale(1); opacity: 1; }
            100% { transform: translateY(-120px) translateX(15px) scale(0); opacity: 0; }
          }
          @keyframes nafsblockSpark2 {
            0%   { transform: translateY(0) scale(1); opacity: 1; }
            100% { transform: translateY(-100px) translateX(-20px) scale(0); opacity: 0; }
          }
          @keyframes nafsblockSpark3 {
            0%   { transform: translateY(0) scale(1); opacity: 1; }
            100% { transform: translateY(-140px) translateX(10px) scale(0); opacity: 0; }
          }
        </style>
      </div>
    `;
  }

  function injectOverlay() {
    const existingWrapper = document.getElementById(WRAPPER_ID);
    if (existingWrapper) existingWrapper.remove();
    const existingOverlay = document.getElementById(OVERLAY_ID);
    if (existingOverlay) existingOverlay.remove();

    const wrapper = document.createElement('div');
    wrapper.id = WRAPPER_ID;
    wrapper.style.cssText = 'position:fixed;top:0;left:0;width:100vw;height:100vh;z-index:2147483647;pointer-events:all;';

    const remaining = Math.max(0, Math.ceil((config.blockUntil - Date.now()) / 1000));
    wrapper.innerHTML = createOverlayHTML(remaining);

    const blockEvent = (e) => {
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      return false;
    };

    ['click', 'mousedown', 'mouseup', 'keydown', 'keyup', 'keypress',
     'touchstart', 'touchend', 'touchmove', 'contextmenu', 'selectstart',
     'focus', 'scroll', 'wheel'
    ].forEach(evt => {
      wrapper.addEventListener(evt, blockEvent, true);
    });

    if (document.body) {
      document.body.appendChild(wrapper);
    }

    startCountdown();
    startAntiBypass();

    return wrapper;
  }

  function startCountdown() {
    if (countdownTimer) {
      clearTimeout(countdownTimer);
      countdownTimer = null;
    }

    const tick = () => {
      if (!isBlocked) return;

      const remaining = Math.max(0, Math.ceil((config.blockUntil - Date.now()) / 1000));
      const timerEl = document.getElementById(TIMER_ID);
      const subMsgEl = document.getElementById(SUBMSG_ID);
      const msgEl = document.getElementById(MSG_ID);

      if (timerEl) timerEl.textContent = `${remaining}s`;

      if (remaining <= 0) {
        if (timerEl) timerEl.textContent = '';
        if (subMsgEl) subMsgEl.textContent = 'CLOSING TAB...';
        if (msgEl) msgEl.textContent = 'This tab will be closed for your protection.';

        stopAyatLoop();

        setTimeout(() => {
          try {
            chrome.runtime.sendMessage({ action: "CLOSE_TAB" });
          } catch (e) {
            try { window.close(); } catch (e2) {}
          }
        }, 4000);
        return;
      }

      countdownTimer = setTimeout(tick, 250);
    };

    tick();
  }

  function removeOverlay() {
    isBlocked = false;

    if (countdownTimer) {
      clearTimeout(countdownTimer);
      countdownTimer = null;
    }

    const wrapper = document.getElementById(WRAPPER_ID);
    if (wrapper) wrapper.remove();

    const overlay = document.getElementById(OVERLAY_ID);
    if (overlay) overlay.remove();

    if (reinjectionInterval) {
      clearInterval(reinjectionInterval);
      reinjectionInterval = null;
    }
    if (observer) {
      observer.disconnect();
      observer = null;
    }
  }

  // =========================================================================
  // ANTI-BYPASS SYSTEM
  // =========================================================================

  function startAntiBypass() {
    if (observer) observer.disconnect();

    observer = new MutationObserver(() => {
      if (!isBlocked) return;

      const wrapper = document.getElementById(WRAPPER_ID);
      const overlay = document.getElementById(OVERLAY_ID);

      if (!wrapper || !overlay) {
        injectOverlay();
      }
    });

    if (document.body) {
      observer.observe(document.body, {
        childList: true,
        subtree: false
      });
    }

    if (reinjectionInterval) clearInterval(reinjectionInterval);
    reinjectionInterval = setInterval(() => {
      if (!isBlocked) {
        clearInterval(reinjectionInterval);
        reinjectionInterval = null;
        return;
      }
      const wrapper = document.getElementById(WRAPPER_ID);
      if (!wrapper) {
        injectOverlay();
      }
    }, 500);
  }

  // =========================================================================
  // BLOCK TRIGGER (Two-step — gated by protection check)
  // =========================================================================

  /**
   * Called by detection engine. Shows soft prompt (Step 1).
   * ONLY triggers if protection is active (hasSaved && not expired).
   */
  function triggerSoftPrompt() {
    // ── CRITICAL GUARD ──
    if (!isProtectionActive()) return;
    if (isBlocked || isPromptShowing) return;

    setTimeout(() => {
      if (document.body) {
        showSoftPrompt();
      }
    }, 300);
  }

  /**
   * Triggers full block overlay (Step 2 — only after NO click).
   */
  function triggerFullBlock() {
    if (isBlocked) return;
    isBlocked = true;

    const cooldownMs = Math.max(config.cooldownDuration || 30, 30) * 1000;
    config.blockUntil = Date.now() + cooldownMs;

    try {
      chrome.storage.local.set({ blockUntil: config.blockUntil });
    } catch (e) {}

    injectOverlay();
  }

  // =========================================================================
  // STATS TRACKING
  // =========================================================================

  function updateStats() {
    try {
      chrome.storage.local.get(['totalBlocked', 'dailyBlocked', 'lastBlockDate'], (result) => {
        const today = new Date().toDateString();
        let totalBlocked = (result.totalBlocked || 0) + 1;
        let dailyBlocked = result.dailyBlocked || 0;

        if (result.lastBlockDate === today) {
          dailyBlocked += 1;
        } else {
          dailyBlocked = 1;
        }

        chrome.storage.local.set({
          totalBlocked,
          dailyBlocked,
          lastBlockDate: today
        });
      });
    } catch (e) {}
  }

  // =========================================================================
  // DETECTION ENGINE (Hybrid: keywords + AI)
  // =========================================================================

  async function checkURL() {
    if (!isProtectionActive()) return false;

    // Bonus feature: fast domain-level catch
    const currentHost = window.location.hostname;
    if (currentHost.includes('porn') || currentHost.includes('xxx') || currentHost.includes('adult')) {
      triggerSoftPrompt();
      return true;
    }

    const fullURL = decodeURIComponent(window.location.href);

    if (await detectContent(fullURL, config.customKeywords)) {
      triggerSoftPrompt();
      return true;
    }
    return false;
  }

  async function checkPageContent() {
    if (!isProtectionActive()) return false;

    const title = document.title || '';
    const metaDesc = document.querySelector('meta[name="description"]')?.content || '';
    const metaKw = document.querySelector('meta[name="keywords"]')?.content || '';

    const text = [title, metaDesc, metaKw].join(' ');

    if (await detectContent(text, config.customKeywords)) {
      triggerSoftPrompt();
      return true;
    }
    return false;
  }

  function checkGoogleSearch() {
    if (!isProtectionActive()) return;

    const params = new URLSearchParams(window.location.search);
    const query = params.get("q");

    if (!query) return;

    detectContent(query, config.customKeywords).then(isUnsafe => {
      if (isUnsafe) triggerSoftPrompt();
    });
  }

  function setupTypingDetection() {
    let debounceTimer = null;

    const handleInput = (e) => {
      if (isBlocked || isPromptShowing || !isProtectionActive()) return;

      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(async () => {
        const value = e.target.value || e.target.innerText || e.target.textContent || '';
        if (!value) return;

        if (await detectContent(value, config.customKeywords)) {
          if (e.target.value !== undefined) {
            e.target.value = '';
          } else {
            e.target.textContent = '';
          }
          triggerSoftPrompt();
        }
      }, 300);
    };

    document.addEventListener('input', handleInput, true);
  }

  function setupClickDetection() {
    document.addEventListener('click', async (e) => {
      if (isBlocked || isPromptShowing || !isProtectionActive()) return;

      let target = e.target;
      while (target && target !== document) {
        if (target.tagName === 'A' && target.href) {
          if (await detectContent(target.href, config.customKeywords)) {
            e.preventDefault();
            e.stopPropagation();
            e.stopImmediatePropagation();
            triggerSoftPrompt();
            return;
          }
        }
        if (target.tagName === 'BUTTON') {
          const text = target.textContent || target.innerText || '';
          if (await detectContent(text, config.customKeywords)) {
            e.preventDefault();
            e.stopPropagation();
            triggerSoftPrompt();
            return;
          }
        }
        target = target.parentElement;
      }
    }, true);
  }

  function setupSPADetection() {
    const origPushState = history.pushState;
    history.pushState = function (...args) {
      origPushState.apply(this, args);
      setTimeout(() => {
        checkURL();
        checkPageContent();
        checkGoogleSearch();
      }, 200);
    };

    const origReplaceState = history.replaceState;
    history.replaceState = function (...args) {
      origReplaceState.apply(this, args);
      setTimeout(() => {
        checkURL();
        checkPageContent();
        checkGoogleSearch();
      }, 200);
    };

    window.addEventListener('popstate', () => {
      setTimeout(() => {
        checkURL();
        checkPageContent();
        checkGoogleSearch();
      }, 200);
    });
  }

  // =========================================================================
  // STORAGE INTEGRATION
  // =========================================================================

  function loadConfig(callback) {
    try {
      chrome.storage.local.get(
        ['cooldownDuration', 'customKeywords', 'blockUntil', 'hasSaved', 'blockUntilTimestamp'],
        (result) => {
          if (result.cooldownDuration !== undefined) {
            config.cooldownDuration = Math.max(result.cooldownDuration, 30);
          }
          if (result.customKeywords !== undefined) {
            config.customKeywords = result.customKeywords;
          }
          if (result.blockUntil !== undefined) {
            config.blockUntil = result.blockUntil;
          }
          if (result.hasSaved !== undefined) {
            config.hasSaved = result.hasSaved;
          }
          if (result.blockUntilTimestamp !== undefined) {
            config.blockUntilTimestamp = result.blockUntilTimestamp;
          }

          // Check for expiry and reset if needed
          checkAndHandleExpiry();

          // Resume block if still in cooldown period
          if (config.blockUntil && Date.now() < config.blockUntil) {
            isBlocked = true;
            if (document.body) {
              injectOverlay();
            } else {
              document.addEventListener('DOMContentLoaded', () => {
                if (isBlocked) injectOverlay();
              });
            }
          }

          if (callback) callback();
        }
      );
    } catch (e) {
      if (callback) callback();
    }
  }

  function listenForConfigChanges() {
    try {
      chrome.storage.onChanged.addListener((changes, area) => {
        if (area !== 'local') return;

        if (changes.cooldownDuration !== undefined) {
          config.cooldownDuration = Math.max(changes.cooldownDuration.newValue, 30);
        }
        if (changes.customKeywords !== undefined) {
          config.customKeywords = changes.customKeywords.newValue;
        }
        if (changes.hasSaved !== undefined) {
          config.hasSaved = changes.hasSaved.newValue;
        }
        if (changes.blockUntilTimestamp !== undefined) {
          config.blockUntilTimestamp = changes.blockUntilTimestamp.newValue;
        }
      });
    } catch (e) {}
  }

  // =========================================================================
  // CLEANUP
  // =========================================================================

  window.addEventListener('beforeunload', () => {
    stopAyatLoop();
    if (countdownTimer) {
      clearTimeout(countdownTimer);
      countdownTimer = null;
    }
    if (reinjectionInterval) {
      clearInterval(reinjectionInterval);
      reinjectionInterval = null;
    }
    if (observer) {
      observer.disconnect();
      observer = null;
    }
  });

  // =========================================================================
  // INITIALIZATION
  // =========================================================================

  function init() {
    loadConfig(() => {
      // If protection is not active, don't run detection
      if (!isProtectionActive()) return;

      const isGoogle = location.hostname.includes('google.com');
      const delay = isGoogle ? 500 : 0;

      const runChecks = () => {
        checkGoogleSearch();
        checkURL();

        if (document.readyState === 'loading') {
          document.addEventListener('DOMContentLoaded', () => checkPageContent());
        } else {
          checkPageContent();
        }

        window.addEventListener('load', () => checkPageContent());
      };

      if (delay > 0) {
        setTimeout(runChecks, delay);
      } else {
        runChecks();
      }

      setupTypingDetection();
      setupClickDetection();
      setupSPADetection();

      listenForConfigChanges();
    });
  }

  // Start!
  init();

})();
