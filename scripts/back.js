// "Back" button added to every app by build.mjs (__HOME__ is the app's folder, e.g. /maths/;
// __LIST__ is its list on the landing page, teacher or student).
// Inside the app it steps back one screen; on the app's home it goes to that list.
(function () {
  var HOME = '__HOME__', KEY = 'ssBackStart' + HOME;
  // history length when this app was opened in this tab: never step back past it (that would leave the site)
  if (!sessionStorage.getItem(KEY)) sessionStorage.setItem(KEY, history.length);
  var start = +sessionStorage.getItem(KEY);
  function atHome() {
    var p = location.pathname.replace(/index\.html$/, '');
    return p === HOME && /^(#\/?(home)?)?$/.test(location.hash);
  }
  function back() {
    if (atHome()) location.href = '/#__LIST__';
    else if (history.length > start) history.back();
    else location.href = HOME;
  }
  function add() {
    var b = document.createElement('button');
    b.id = 'ss-back'; b.type = 'button'; b.setAttribute('aria-label', 'Back'); b.title = 'Back';
    b.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg><span>Back</span>';
    b.addEventListener('click', back);
    var s = document.createElement('style');
    s.textContent = '#ss-back{position:fixed;left:0;top:50%;transform:translateY(-50%);z-index:2147483000;display:flex;align-items:center;gap:2px;height:44px;padding:0 12px 0 6px;border-radius:0 22px 22px 0;border:0;background:#4f46e5;color:#fff;font:700 14px/1 system-ui,-apple-system,sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.25);cursor:pointer;-webkit-tap-highlight-color:transparent}#ss-back:active{background:#4338ca;padding-left:10px}#ss-back.ss-mini{padding:0 6px 0 2px;opacity:.85}#ss-back.ss-mini span{display:none}@media print{#ss-back{display:none}}';
    document.head.appendChild(s); document.body.appendChild(b);
    // say "Back" at first, then shrink to an arrow so it does not cover answers or the lab bench
    setTimeout(function () { b.classList.add('ss-mini') /* its own name: the teacher home has a .mini */; }, 4000);
  }
  if (document.body) add(); else addEventListener('DOMContentLoaded', add);
})();
