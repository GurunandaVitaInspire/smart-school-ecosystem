// "Back" button added to every student app by build.mjs (__HOME__ is the app's folder, e.g. /maths/).
// Inside the app it steps back one screen; on the app's home it goes to the Student apps list.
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
    if (atHome()) location.href = '/#student';
    else if (history.length > start) history.back();
    else location.href = HOME;
  }
  function add() {
    var b = document.createElement('button');
    b.id = 'ss-back'; b.type = 'button'; b.setAttribute('aria-label', 'Back'); b.title = 'Back';
    b.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>';
    b.addEventListener('click', back);
    var s = document.createElement('style');
    s.textContent = '#ss-back{position:fixed;left:0;top:50%;transform:translateY(-50%);z-index:2147483000;display:flex;align-items:center;justify-content:center;width:34px;height:58px;padding:0 2px 0 0;border-radius:0 16px 16px 0;border:1px solid rgba(0,0,0,.14);border-left:0;background:rgba(255,255,255,.9);color:#111;box-shadow:0 4px 14px rgba(0,0,0,.18);cursor:pointer;-webkit-tap-highlight-color:transparent}#ss-back:active{background:#fff;width:40px}@media print{#ss-back{display:none}}';
    document.head.appendChild(s); document.body.appendChild(b);
  }
  if (document.body) add(); else addEventListener('DOMContentLoaded', add);
})();
