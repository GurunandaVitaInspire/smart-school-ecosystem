// Light / dark theme for the page (the 3D code listens for 'themechange'). Saved in this browser.
import { themeState } from './theme-state.js';

function saved() {
  try { return localStorage.getItem('ssl.theme'); } catch { return null; }
}

export function applyTheme(mode) {
  const light = mode === 'light';
  themeState.light = light;
  document.documentElement.classList.toggle('dark', !light);
  document.documentElement.style.colorScheme = light ? 'light' : 'dark';
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', light ? '#fafafa' : '#0a0a0a');
  try { localStorage.setItem('ssl.theme', mode); } catch { /* private mode */ }
  document.dispatchEvent(new CustomEvent('themechange', { detail: mode }));
}

export function initTheme() { applyTheme(saved() || 'light'); }
export function toggleTheme() { applyTheme(themeState.light ? 'dark' : 'light'); }
export const isLightTheme = () => themeState.light;
