// Voice explanation controls shared by both apps.
import { lang } from './i18n.js';
import { voiceEnabled, setVoice, replay, narrate, stopSpeak, soundOn, setSound } from './sound.js';
import { icon } from './ink.js';
import { toast } from './fx.js';

const W = {
  en: { voice: 'Voice', von: 'on', voff: 'off', on: 'Voice explanations on', off: 'Voice explanations off', listen: 'Listen', again: 'Listen again', noVoice: 'This device has no Telugu voice, so explanations are read in English. On Android, add Telugu in Settings → Text-to-speech.' },
  te: { voice: 'వాయిస్', von: 'ఆన్', voff: 'ఆఫ్', on: 'వాయిస్ వివరణలు ఆన్', off: 'వాయిస్ వివరణలు ఆఫ్', listen: 'వినండి', again: 'మళ్ళీ వినండి', noVoice: 'ఈ పరికరంలో తెలుగు వాయిస్ లేదు, అందుకే వివరణలు ఇంగ్లీష్‌లో వినిపిస్తాయి. Android లో సెట్టింగ్స్ → టెక్స్ట్-టు-స్పీచ్ లో తెలుగు జోడించండి.' },
  hi: { voice: 'आवाज़', von: 'चालू', voff: 'बंद', on: 'आवाज़ में समझाना चालू', off: 'आवाज़ में समझाना बंद', listen: 'सुनिए', again: 'फिर से सुनिए', noVoice: 'इस डिवाइस में हिंदी आवाज़ नहीं है, इसलिए समझाने वाली बातें अंग्रेज़ी में सुनाई जाती हैं। Android पर सेटिंग्स → टेक्स्ट-टू-स्पीच में हिंदी जोड़िए।' },
};
export const vw = (k) => W[lang][k];

/** Header button that turns spoken explanations on or off. */
export function voiceToggle() {
  const b = document.createElement('button');
  b.className = 'icon-btn voice-btn';
  const paint = () => {
    const on = voiceEnabled() && soundOn();
    b.classList.toggle('on', on);
    b.innerHTML = `${icon(on ? 'speak' : 'speakoff')}<span class="vlabel">${vw('voice')} <b>${on ? vw('von') : vw('voff')}</b></span>`;
    b.title = on ? vw('on') : vw('off');
    b.setAttribute('aria-label', b.title);
    b.setAttribute('aria-pressed', String(on));
  };
  b.onclick = () => {
    const next = !(voiceEnabled() && soundOn());
    setVoice(next);
    if (next && !soundOn()) setSound(true); // turning the voice on also un-mutes the page
    paint();
    dispatchEvent(new CustomEvent('bio-sound-change'));
    toast(next ? vw('on') : vw('off'), { ms: 1600 });
  };
  paint();
  b.repaint = paint;
  return b;
}

/** Small "Listen again" button markup; wire with wireListen(). */
export const listenBtn = (again = true) => `<button class="listen-btn" type="button" data-listen>${icon('sound')}<span>${again ? vw('again') : vw('listen')}</span></button>`;

/** Any [data-listen] button replays the last explanation; [data-say] buttons read their own text. */
export function wireListen(root = document) {
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-listen]');
    if (b) {
      e.stopPropagation();
      replay();
      return;
    }
    const s = e.target.closest('[data-say]');
    if (s && s.sayText) {
      e.stopPropagation();
      narrate(s.sayText, lang, { force: true });
    }
  });
  addEventListener('bio-no-voice', () => toast(vw('noVoice'), { ms: 6000 }));
  addEventListener('pagehide', stopSpeak);
}

/** A "Listen" button that reads a given { en, te, hi } text (e.g. how to play). */
export function sayBtn(textObj) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'listen-btn';
  b.dataset.say = '';
  b.sayText = textObj;
  b.innerHTML = `${icon('sound')}<span>${vw('listen')}</span>`;
  return b;
}
