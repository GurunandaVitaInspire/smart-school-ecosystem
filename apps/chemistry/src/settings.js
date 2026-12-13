// User settings for reading aloud. Stored only in this browser.
const KEY = 'ssl.settings.v1';

const DEFAULTS = {
  readAloud: true, // read questions, answers and explanations aloud
  rate: 1,         // speaking speed
};

function load() {
  try { return { ...DEFAULTS, ...(JSON.parse(localStorage.getItem(KEY)) || {}) }; } catch { return { ...DEFAULTS }; }
}

export const settings = load();

export function saveSettings(patch) {
  Object.assign(settings, patch);
  try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch { /* private mode */ }
  document.dispatchEvent(new CustomEvent('settingschange', { detail: patch }));
}
