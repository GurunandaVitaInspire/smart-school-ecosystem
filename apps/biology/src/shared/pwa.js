// Registers the offline helper and lets a page ask it to save the whole app.
export function registerSW() {
  if (!('serviceWorker' in navigator) || import.meta.env.DEV) return;
  addEventListener('load', () => {
    navigator.serviceWorker.register(import.meta.env.BASE_URL + 'sw.js').catch(() => {});
  });
}

export async function saveOffline(onProgress, lang) {
  if (!('serviceWorker' in navigator)) throw new Error('unsupported');
  const reg = await navigator.serviceWorker.ready;
  const sw = reg.active;
  if (!sw) throw new Error('not ready');
  return new Promise((resolve, reject) => {
    const ch = new MessageChannel();
    ch.port1.onmessage = (e) => {
      if (e.data.error) reject(new Error(e.data.error));
      else if (e.data.finished) resolve();
      else onProgress && onProgress(e.data.done, e.data.total);
    };
    sw.postMessage({ type: 'precache', lang }, [ch.port2]);
    // a helper from before this version only understands the plain word: ask again that way if it stays silent
    let heard = false;
    const on = ch.port1.onmessage;
    ch.port1.onmessage = (e) => ((heard = true), on(e));
    setTimeout(() => {
      if (heard) return;
      const ch2 = new MessageChannel();
      ch2.port1.onmessage = on;
      sw.postMessage('precache', [ch2.port2]);
    }, 5000);
  });
}

// Each save keeps only one language's voice, so the saved languages are remembered one by one ("te hi").
const savedLangs = () => {
  try {
    return (localStorage.getItem('bio-offline') || '').split(' ');
  } catch (_) {
    return [];
  }
};
export const isOfflineSaved = (lang) => savedLangs().includes(lang);
export const markOfflineSaved = (lang) => {
  try {
    localStorage.setItem('bio-offline', [...new Set([...savedLangs(), lang])].join(' ').trim());
  } catch (_) {}
};

const slowOrSaver = () => {
  const c = navigator.connection;
  return !!(c && (c.saveData || /2g/.test(c.effectiveType || '')));
};
/** When the page is idle, quietly save the app's code and styles so the next page opens instantly. */
export function warmCache() {
  if (!('serviceWorker' in navigator) || import.meta.env.DEV || slowOrSaver()) return;
  const go = () =>
    navigator.serviceWorker.ready.then((reg) => reg.active && reg.active.postMessage('precache-shell')).catch(() => {});
  if ('requestIdleCallback' in window) addEventListener('load', () => requestIdleCallback(go, { timeout: 6000 }));
  else addEventListener('load', () => setTimeout(go, 3000));
}
let modelsAsked = false;
/** Start downloading the 3D organ models early (e.g. when the body world is chosen). */
export function prefetchModels() {
  if (modelsAsked || slowOrSaver()) return;
  modelsAsked = true;
  for (const m of ['heart', 'lung', 'liver', 'kidney']) fetch(`${import.meta.env.BASE_URL}models/${m}.glb`, { priority: 'low' }).catch(() => {});
  ['draco_wasm_wrapper.js', 'draco_decoder.wasm'].map((f) => import.meta.env.BASE_URL + 'draco/' + f).forEach((u) => fetch(u, { priority: 'low' }).catch(() => {}));
}
/** Ask the browser to fetch another page ahead of time. */
export function prefetchPage(href) {
  if (document.querySelector(`link[rel=prefetch][href="${href}"]`)) return;
  const l = document.createElement('link');
  l.rel = 'prefetch';
  l.href = href;
  document.head.appendChild(l);
}
