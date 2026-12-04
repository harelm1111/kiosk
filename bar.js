/* LED4Light kiosk – fixed bottom bar (Back / Search / Home).
   Loaded by the kiosk page itself, and injected into every other page by Fully Kiosk
   (Settings > Advanced Web Settings > Inject JavaScript). */
(function () {
  if (window.__l4lbar) return;
  window.__l4lbar = 1;
  var HOME = 'https://harelm1111.github.io/kiosk/';
  var onHome = location.href.indexOf(HOME) === 0 || location.protocol === 'file:';

  var css =
    '#l4lbar{position:fixed;left:0;right:0;bottom:0;z-index:2147483647;display:flex;gap:10px;' +
    'padding:10px 12px;background:#23262b;direction:rtl;font-family:Rubik,"Segoe UI",Arial,sans-serif;' +
    'box-shadow:0 -4px 18px rgba(0,0,0,.28)}' +
    '#l4lbar button{flex:1;display:flex;align-items:center;justify-content:center;gap:10px;min-height:68px;' +
    'margin:0;border:0;border-radius:16px;background:#33363d;color:#fff;font:700 22px/1 Rubik,"Segoe UI",Arial,sans-serif;' +
    'cursor:pointer;-webkit-tap-highlight-color:transparent}' +
    '#l4lbar button:active{transform:scale(.97)}' +
    '#l4lbar button.l4s{background:#ffd21f;color:#1b1d21}' +
    '#l4lbar button:disabled{opacity:.35}' +
    '#l4lbar svg{width:30px;height:30px;stroke:currentColor;fill:none;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}' +
    'html body{padding-bottom:96px!important}';

  var I = {
    back: '<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    search: '<svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg>',
    home: '<svg viewBox="0 0 24 24"><path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/></svg>'
  };

  function add() {
    if (document.getElementById('l4lbar')) return;
    var st = document.createElement('style');
    st.textContent = css;
    document.head.appendChild(st);

    var bar = document.createElement('div');
    bar.id = 'l4lbar';
    bar.setAttribute('role', 'navigation');
    bar.innerHTML =
      '<button type="button" id="l4lBack">' + I.back + 'חזרה</button>' +
      '<button type="button" id="l4lSearch" class="l4s">' + I.search + 'חיפוש</button>' +
      '<button type="button" id="l4lHome">' + I.home + 'דף הבית</button>';
    document.body.appendChild(bar);

    var back = document.getElementById('l4lBack');
    if (onHome) back.disabled = true;
    back.onclick = function () {
      if (history.length > 1) history.back(); else location.href = HOME;
    };
    document.getElementById('l4lSearch').onclick = function () {
      if (onHome) { location.hash = 'search'; }
      else location.href = HOME + '#search';
    };
    document.getElementById('l4lHome').onclick = function () {
      if (onHome && typeof window.l4lHome === 'function') window.l4lHome();
      else location.href = HOME;
    };
  }

  if (document.body) add();
  else document.addEventListener('DOMContentLoaded', add);
})();
