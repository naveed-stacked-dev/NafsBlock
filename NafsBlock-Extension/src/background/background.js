/**
 * NafsBlock — Background Service Worker (v4)
 * Handles install defaults, onboarding, daily counter resets,
 * tab closing, and duration expiry checks.
 */

// Default configuration
const DEFAULT_CONFIG = {
  blockDurationInMonths: 1,
  blockUntilTimestamp: 0,
  cooldownDuration: 30,
  customKeywords: [],
  blockUntil: 0,
  totalBlocked: 0,
  dailyBlocked: 0,
  lastBlockDate: '',
  hasSaved: false
};

// Initialize defaults on install + open setup tab
chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    chrome.storage.local.set(DEFAULT_CONFIG, () => {
      console.log('[NafsBlock] Extension installed — defaults initialized.');

      // Open the popup as a setup page in a new tab
      chrome.tabs.create({
        url: chrome.runtime.getURL("popup/index.html")
      });
    });
  }
});

// On startup, check if daily counter needs to be reset + enforce setup
chrome.runtime.onStartup.addListener(() => {
  resetDailyCounterIfNeeded();
  enforceSetupOnStartup();
});

// Also run on service worker wake
resetDailyCounterIfNeeded();
checkDurationExpiry();

function resetDailyCounterIfNeeded() {
  chrome.storage.local.get(['lastBlockDate', 'dailyBlocked'], (result) => {
    const today = new Date().toDateString();
    if (result.lastBlockDate && result.lastBlockDate !== today) {
      chrome.storage.local.set({
        dailyBlocked: 0,
        lastBlockDate: today
      });
    }
  });
}

function checkDurationExpiry() {
  chrome.storage.local.get(['hasSaved', 'blockUntilTimestamp'], (result) => {
    if (result.hasSaved && result.blockUntilTimestamp > 0 && Date.now() >= result.blockUntilTimestamp) {
      chrome.storage.local.set({ hasSaved: false }, () => {
        console.log('[NafsBlock] Duration expired — hasSaved reset to false.');
      });
    }
  });
}

/**
 * Specifically run on browser startup. Opens the setup tab if unconfigured or expired.
 */
function enforceSetupOnStartup() {
  chrome.storage.local.get(['hasSaved', 'blockUntilTimestamp'], (result) => {
    let needsSetup = !result.hasSaved;
    
    if (result.hasSaved && result.blockUntilTimestamp > 0 && Date.now() >= result.blockUntilTimestamp) {
      needsSetup = true;
      chrome.storage.local.set({ hasSaved: false });
    }

    if (needsSetup) {
      const popupUrl = chrome.runtime.getURL("popup/index.html");
      chrome.tabs.query({ url: popupUrl }, (tabs) => {
        if (tabs.length === 0) {
          chrome.tabs.create({ url: popupUrl });
        }
      });
    }
  });
}

// Listen for messages from popup or content scripts
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {

  // === CLOSE TAB === (from content script after cooldown)
  if (message.action === 'CLOSE_TAB') {
    if (sender.tab && sender.tab.id) {
      chrome.tabs.remove(sender.tab.id).catch(() => {});
    }
    return false;
  }

  // === CHECK EXPIRY === (from popup or content script)
  if (message.type === 'CHECK_EXPIRY') {
    checkDurationExpiry();
    sendResponse({ success: true });
    return false;
  }

  // === GET CONFIG ===
  if (message.type === 'GET_CONFIG') {
    chrome.storage.local.get(null, (result) => {
      sendResponse(result);
    });
    return true;
  }

  // === GET STATS ===
  if (message.type === 'GET_STATS') {
    chrome.storage.local.get(['totalBlocked', 'dailyBlocked'], (result) => {
      sendResponse(result);
    });
    return true;
  }

  // === RESET STATS ===
  if (message.type === 'RESET_STATS') {
    chrome.storage.local.set({
      totalBlocked: 0,
      dailyBlocked: 0,
      lastBlockDate: ''
    }, () => {
      sendResponse({ success: true });
    });
    return true;
  }

  // === AI DETECTION PROXY (CORS Fix) ===
  if (message.type === 'CHECK_AI') {
    const HF_API_URL = "https://api-inference.huggingface.co/models/unitary/toxic-bert";
    
    fetch(HF_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ inputs: message.text })
    })
    .then(res => res.ok ? res.json() : Promise.reject('API Error'))
    .then(data => {
      let isHarmful = false;
      if (Array.isArray(data) && Array.isArray(data[0])) {
        isHarmful = data[0].some(
          item => (item.label === "TOXIC" || item.label === "OBSCENE") && item.score > 0.6
        );
      }
      sendResponse({ success: true, isHarmful });
    })
    .catch(err => {
      sendResponse({ success: false, error: err.toString() });
    });
    
    return true; // Keep message channel open for async response
  }
});
