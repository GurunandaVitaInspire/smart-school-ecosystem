// Settings: language, reading aloud and the device voice.
import { h } from './ui.js';
import { icon } from './icons.js';
import { audio } from './audio.js';
import { t, getLang, setLang, LANGS } from './i18n.js';
import { settings, saveSettings } from './settings.js';
import * as speech from './speech.js';

const esc = v => String(v ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');


export function openSettings() {
  document.querySelector('.settings-back')?.remove();
  const tel = speech.hasDeviceVoice('te');
  const m = h(`<div class="modal-back settings-back"><div class="modal settings" role="dialog" aria-modal="true" aria-label="${t('Settings')}">
    <button class="m-close" aria-label="${t('Close')}">${icon('x')}</button>
    <h2>${t('Settings')}</h2>

    <section class="set-sec">
      <h3>${icon('languages')} ${t('Language')}</h3>
      <div class="seg" data-k="lang">${Object.entries(LANGS).map(([k, v]) => `<button data-v="${k}" class="${getLang() === k ? 'on' : ''}">${v}</button>`).join('')}</div>
      <label class="row"><input type="checkbox" data-k="readAloud" ${settings.readAloud ? 'checked' : ''}> ${t('Read questions, answers and explanations aloud')}</label>
      <label class="row">${t('Speaking speed')} <input type="range" min="0.7" max="1.3" step="0.05" data-k="rate" value="${esc(settings.rate)}"></label>
    </section>

    <section class="set-sec">
      <h3>${icon('listen')} ${t('Voice')}</h3>
      <p class="hint">${tel ? t('This device has a Telugu voice.') : t('This device has no Telugu voice.')}</p>
      <button class="mbtn small" data-a="test">${icon('play')} ${t('Test the voice')}</button>
    </section>


  </div></div>`);
  document.body.appendChild(m);
  const close = () => { m.classList.add('out'); setTimeout(() => m.remove(), 220); };
  m.addEventListener('click', async e => {
    if (e.target === m || e.target.closest('.m-close')) { audio.tap(); close(); return; }
    const segBtn = e.target.closest('.seg button');
    if (segBtn) {
      const k = segBtn.parentElement.dataset.k, v = segBtn.dataset.v;
      segBtn.parentElement.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === segBtn));
      audio.tap();
      if (k === 'lang') { setLang(v); close(); setTimeout(openSettings, 300); return; }
      saveSettings({ [k]: v });
      return;
    }
    const a = e.target.closest('[data-a]')?.dataset.a;
    if (a === 'test') { audio.tap(); speech.say(t('Hello! I am Ravi, your lab buddy. Let us learn chemistry together.')); }
  });
  m.addEventListener('change', e => {
    const el = e.target, k = el.dataset.k;
    if (!k) return;
    saveSettings({ [k]: el.type === 'checkbox' ? el.checked : el.type === 'range' ? +el.value : el.value.trim() });
  });
  addEventListener('keydown', function esc(e) { if (e.key === 'Escape') { close(); removeEventListener('keydown', esc); } });
}
