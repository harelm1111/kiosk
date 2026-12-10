/* LED4Light kiosk – fixed bottom bar (Back / Search / Home) + return-home on idle.
   Loaded by the kiosk page itself, and injected into every other page by Fully Kiosk
   (Settings > Advanced Web Settings > Inject JavaScript). */
(function () {
  if (window.__l4lbar) return;
  window.__l4lbar = 1;
  var HOME = 'https://harelm1111.github.io/kiosk/';
  var onHome = location.href.indexOf(HOME) === 0 || location.protocol === 'file:';
  var BAR_H = 90;            // bar height in px (used to lift the site's own bottom widgets)
  var IDLE = 150, WARN = 15; // on the website: ask "still here?" after IDLE s, go home WARN s later

  var css =
    '#l4lbar{position:fixed;left:0;right:0;bottom:0;z-index:2147483647;display:flex;gap:10px;' +
    'padding:10px 12px;background:#23262b;direction:rtl;font-family:Rubik,"Segoe UI",Arial,sans-serif;' +
    'box-shadow:0 -4px 18px rgba(0,0,0,.28)}' +
    '#l4lbar button,#l4lask button{display:flex;align-items:center;justify-content:center;gap:10px;' +
    'margin:0;border:0;border-radius:16px;font:700 22px/1 Rubik,"Segoe UI",Arial,sans-serif;cursor:pointer;-webkit-tap-highlight-color:transparent}' +
    '#l4lbar button{flex:1;min-height:68px;background:#33363d;color:#fff}' +
    '#l4lbar button:active,#l4lask button:active{transform:scale(.97)}' +
    '#l4lbar button.l4s,#l4lask button.l4s{background:#ffd21f;color:#1b1d21}' +
    '#l4lbar button:disabled{opacity:.35}' +
    '#l4lbar svg{width:30px;height:30px;stroke:currentColor;fill:none;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}' +
    '#l4lask{position:fixed;inset:0;z-index:2147483647;display:none;align-items:center;justify-content:center;background:rgba(10,11,13,.6);direction:rtl;font-family:Rubik,"Segoe UI",Arial,sans-serif}' +
    '#l4lask.on{display:flex}' +
    '#l4lask div{background:#fff;color:#1b1d21;border-radius:24px;padding:28px 26px;max-width:520px;margin:16px;text-align:center}' +
    '#l4lask h3{margin:0 0 8px;font-size:30px}#l4lask p{margin:0 0 20px;font-size:19px;color:#5d626b}' +
    '#l4lask nav{display:flex;gap:12px;justify-content:center;flex-wrap:wrap}' +
    '#l4lask button{min-height:60px;padding:0 26px;background:#f3f3f0;color:#1b1d21}' +
    'html body{padding-bottom:' + (BAR_H + 6) + 'px!important}';

  var I = {
    back: '<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    search: '<svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg>',
    home: '<svg viewBox="0 0 24 24"><path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/></svg>'
  };

  /* Usage stats -> Google Form "סטטיסטיקת מסך לקוחות" (responses go to a Google Sheet). Anonymous: only what was tapped. */
  var FORM = 'https://docs.google.com/forms/d/e/1FAIpQLSfYbs9P6fC229ycwxosYaaMFbqH6TjKh6Vy4PAXG-KXBxXBJw/formResponse';
  function log(ev) {
    try {
      fetch(FORM, { method: 'POST', mode: 'no-cors', keepalive: true,
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: 'entry.109431101=' + encodeURIComponent(String(ev).slice(0, 150)) });
    } catch (e) {}
  }
  window.l4lLog = log;
  var txt = function (el) { return (el && el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 60); };

  function goHome(why) { if (why) log(why); location.href = HOME; }

  /* Exact SKU search with a single result -> open the product page directly */
  function skuDirect() {
    if (onHome || !/\/items\.asp$/i.test(location.pathname)) return false;
    var q = (new URLSearchParams(location.search).get('Qsearch') || '').trim();
    if (!/^\d{4,8}$/.test(q)) return false;
    var links = {}, n = 0;
    Array.prototype.forEach.call(document.querySelectorAll('a[href*="/product/"]'), function (a) {
      if (a.host === location.host && !links[a.pathname]) { links[a.pathname] = a.href; n++; }
    });
    if (n !== 1) return false;
    for (var k in links) { location.replace(links[k]); return true; }
  }

  /* Lift the website's own bottom-fixed widgets (cookie banner, WhatsApp, accessibility) above the bar */
  function lift() {
    if (onHome) return;
    var H = window.innerHeight, w = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT), el;
    while ((el = w.nextNode())) {
      if (el.id === 'l4lbar' || el.id === 'l4lask' || el.dataset.l4lLift) continue;
      var cs = getComputedStyle(el);
      if (cs.position !== 'fixed') continue;
      var r = el.getBoundingClientRect();
      if (!r.height || r.bottom < H - BAR_H || r.top < H * 0.35) continue;
      var b = parseFloat(cs.bottom); if (isNaN(b)) b = 0;
      el.style.setProperty('bottom', (b + BAR_H) + 'px', 'important');
      el.dataset.l4lLift = '1';
    }
  }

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
    back.onclick = function () {
      if (onHome) { if (window.l4lBack) window.l4lBack(); return; }
      log('פס: חזרה (באתר)');
      if (history.length > 1) history.back(); else goHome();
    };
    if (onHome) {
      // on the kiosk page "Back" only closes an open window (search, catalog, QR)
      var sync = function () { back.disabled = !(window.l4lCanBack && window.l4lCanBack()); };
      sync(); setInterval(sync, 400);
    }
    document.getElementById('l4lSearch').onclick = function () {
      log(onHome ? 'פס: חיפוש' : 'פס: חיפוש (באתר)');
      if (onHome) location.hash = 'search'; else location.href = HOME + '#search';
    };
    document.getElementById('l4lHome').onclick = function () {
      if (onHome && typeof window.l4lHome === 'function') window.l4lHome(); else goHome('פס: דף הבית (באתר)');
    };

    if (onHome) {
      // what customers tap on the kiosk start page
      document.addEventListener('click', function (e) {
        var t = e.target.closest && e.target.closest('.tile, #cats a');
        if (!t || e.defaultPrevented) return;
        log(t.classList.contains('tile') ? 'אריח: ' + txt(t.querySelector('h2')) : 'קטגוריה: ' + txt(t));
      }, true);
    } else {
      if (skuDirect()) return;
      var path = decodeURIComponent(location.pathname);
      var q = new URLSearchParams(location.search).get('Qsearch');
      log(q ? 'אתר: תוצאות חיפוש "' + q + '"' : 'אתר: ' + (path === '/' ? 'דף הבית של האתר' : path.replace(/^\//, '')));
    }
    if (!onHome) {
      [300, 1500, 4000, 8000].forEach(function (ms) { setTimeout(lift, ms); });
      idleWatch();
    }
  }

  /* On the website: after IDLE seconds without a touch ask "still here?", then return home */
  function idleWatch() {
    var ask = document.createElement('div');
    ask.id = 'l4lask';
    ask.innerHTML = '<div><h3>עדיין כאן?</h3><p>חוזרים למסך הבית בעוד <b id="l4lN">' + WARN + '</b> שניות</p>' +
      '<nav><button type="button" class="l4s" id="l4lStay">כן, להמשיך</button><button type="button" id="l4lGo">למסך הבית</button></nav></div>';
    document.body.appendChild(ask);
    var t = 0;
    var reset = function () { t = 0; ask.classList.remove('on'); };
    ['pointerdown', 'touchstart', 'keydown', 'input', 'wheel'].forEach(function (ev) {
      document.addEventListener(ev, function (e) { if (e.target && e.target.id === 'l4lGo') return; reset(); }, { capture: true, passive: true });
    });
    document.getElementById('l4lStay').onclick = reset;
    document.getElementById('l4lGo').onclick = function () { goHome('עדיין כאן? – למסך הבית'); };
    setInterval(function () {
      t++;
      if (t === IDLE) ask.classList.add('on');
      if (t >= IDLE) document.getElementById('l4lN').textContent = Math.max(0, IDLE + WARN - t);
      if (t >= IDLE + WARN) goHome('חזרה אוטומטית מהאתר (אין מגע)');
    }, 1000);
  }

  if (document.body) add();
  else document.addEventListener('DOMContentLoaded', add);
})();
