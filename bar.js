/* LED4Light store kiosk – runs on every page of www.led4light.co.il inside Fully Kiosk
   (Settings > Advanced Web Settings > Inject JavaScript loads this file).
   - Fixed bottom bar: Back / Search (big on-screen keyboard) / Home
   - After a while without touch: "still here?" -> back to the site home + screensaver of new products
   - Anonymous usage stats to the Google Form "סטטיסטיקת מסך לקוחות" */
(function () {
  if (window.__l4lbar) return;
  window.__l4lbar = 1;

  var SITE = 'https://www.led4light.co.il/';
  var onSite = location.hostname.replace(/^www\./, '') === 'led4light.co.il';
  var isKioskPage = location.hostname === 'harelm1111.github.io';
  if (!onSite && !isKioskPage) return;          // never touch other sites
  if (isKioskPage) { location.replace(SITE + '#l4lrest'); return; } // the old start page (Fully's start URL / reload) forwards to the site and shows the screensaver

  var BAR_H = 90;            // bar height in px (used to lift the site's own bottom widgets)
  var IDLE = 120, WARN = 15; // ask "still here?" after IDLE s without touch, go to rest WARN s later
  var SLIDE = 7000;          // screensaver: ms per product
  var REST = 'l4lRest';      // sessionStorage flag: show the screensaver after the next page load
  var FONT = 'Rubik,"Segoe UI",Arial,sans-serif';

  /* ---------- stats ---------- */
  var FORM = 'https://docs.google.com/forms/d/e/1FAIpQLSfYbs9P6fC229ycwxosYaaMFbqH6TjKh6Vy4PAXG-KXBxXBJw/formResponse';
  function log(ev) {
    try {
      fetch(FORM, { method: 'POST', mode: 'no-cors', keepalive: true,
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: 'entry.109431101=' + encodeURIComponent(String(ev).slice(0, 150)) });
    } catch (e) {}
  }
  window.l4lLog = log;
  function ss(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); if (v === null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch (e) { return null; } }

  var isHome = location.pathname === '/' || /^\/default\.asp$/i.test(location.pathname);
  function goHome(why) { if (why) log(why); location.href = SITE; }
  function goRest(why) {
    if (why) log(why);
    clearVisitor();
    if (isHome) { showSaver(); return; }
    ss(REST, '1'); location.href = SITE;
  }
  /* forget what the previous customer did (readable cookies + storage; the cart session itself is cleared by Fully) */
  function clearVisitor() {
    try {
      document.cookie.split(';').forEach(function (c) {
        var n = c.split('=')[0].trim();
        if (!n || /^l4l/.test(n)) return;
        ['', '; domain=' + location.hostname, '; domain=.' + location.hostname.replace(/^www\./, '')].forEach(function (d) {
          document.cookie = n + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + d;
        });
      });
      Object.keys(localStorage).forEach(function (k) { if (!/^l4l/.test(k)) localStorage.removeItem(k); });
    } catch (e) {}
  }

  /* ---------- styles ---------- */
  var css =
    '#l4lbar{position:fixed;left:0;right:0;bottom:0;z-index:2147483646;display:flex;gap:10px;padding:10px 12px;background:#23262b;direction:rtl;font-family:' + FONT + ';box-shadow:0 -4px 18px rgba(0,0,0,.28)}' +
    '#l4lbar button,.l4lo button{display:flex;align-items:center;justify-content:center;gap:10px;margin:0;border:0;border-radius:16px;font:700 22px/1 ' + FONT + ';cursor:pointer;-webkit-tap-highlight-color:transparent;color:#1b1d21}' +
    '#l4lbar button{flex:1;min-height:68px;background:#33363d;color:#fff}' +
    '#l4lbar button:active,.l4lo button:active{transform:scale(.97)}' +
    '#l4lbar button.l4s,.l4lo button.l4s{background:#ffd21f;color:#1b1d21}' +
    '#l4lbar button:disabled,.l4lo button:disabled{opacity:.35}' +
    '#l4lbar svg{width:30px;height:30px;stroke:currentColor;fill:none;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}' +
    '.l4lo{position:fixed;inset:0;z-index:2147483647;display:none;align-items:center;justify-content:center;background:rgba(10,11,13,.6);direction:rtl;font-family:' + FONT + ';color:#1b1d21}' +
    '.l4lo.on{display:flex}' +
    '.l4lo .box{background:#fff;border-radius:24px;padding:26px;margin:16px;box-shadow:0 20px 60px rgba(0,0,0,.35)}' +
    '#l4lask .box{max-width:520px;text-align:center}' +
    '#l4lask h3{margin:0 0 8px;font-size:30px}#l4lask p{margin:0 0 20px;font-size:19px;color:#5d626b}' +
    '.l4lo nav{display:flex;gap:12px;justify-content:center;flex-wrap:wrap}' +
    '#l4lask nav button{min-height:60px;padding:0 26px;background:#f3f3f0}' +
    /* search keyboard */
    '#l4lkb .box{width:min(920px,96vw);max-height:94vh;overflow:auto;position:relative}' +
    '#l4lkb h3{margin:0 0 4px;font-size:30px}#l4lkb .sub{margin:0 0 14px;font-size:18px;color:#5d626b}' +
    '#l4lkb .x{position:absolute;top:14px;left:14px;width:56px;height:56px;border-radius:99px;background:#f3f3f0;font-size:34px}' +
    '#l4lkb .val{display:flex;align-items:center;min-height:74px;padding:0 20px;margin-bottom:12px;border:3px solid #ffd21f;border-radius:16px;font-size:34px;font-weight:700;direction:rtl;unicode-bidi:plaintext;overflow:hidden;white-space:nowrap}' +
    '#l4lkb .val:empty::before{content:"הקלידו מק״ט או שם מוצר";color:#9a9ea6;font-size:24px;font-weight:400}' +
    '#l4lkb .modes{display:flex;gap:8px;margin-bottom:12px}' +
    '#l4lkb .modes button{flex:1;min-height:54px;border:2px solid #e2e2dc;background:#fff;border-radius:99px;font-size:19px}' +
    '#l4lkb .modes button[aria-pressed=true]{background:#23262b;color:#fff;border-color:#23262b}' +
    '#l4lkb .pad{display:grid;grid-template-columns:repeat(var(--cols,3),minmax(0,1fr));gap:10px;direction:ltr}' +
    '#l4lkb .pad.num{max-width:560px;margin-inline:auto}' +
    '#l4lkb .pad button{min-height:76px;background:#f3f3f0;font-size:32px}' +
    '#l4lkb .pad.txt{gap:7px}#l4lkb .pad.txt button{min-height:64px;font-size:25px;border-radius:12px;padding:0}' +
    '#l4lkb .pad button.fn{font-size:22px}' +
    '#l4lkb .pad button:active{background:#ffd21f}' +
    '#l4lkb .go{width:100%;min-height:74px;margin-top:14px;font-size:28px}' +
    /* screensaver */
    '#l4lsv{position:fixed;inset:0;z-index:2147483647;display:none;background:#121316;color:#fff;overflow:hidden;cursor:pointer;direction:rtl;font-family:' + FONT + '}' +
    '#l4lsv.on{display:block}' +
    '#l4lsv .im{position:absolute;inset:0;background:#121316 center/cover no-repeat;opacity:0;transition:opacity 1.2s ease}' +
    '#l4lsv .im.show{opacity:1;animation:l4lkb 9s ease-out forwards}@keyframes l4lkb{from{transform:scale(1)}to{transform:scale(1.06)}}' +
    '#l4lsv .sh{position:absolute;inset:0;background:linear-gradient(to top,rgba(10,11,13,.95) 0,rgba(10,11,13,.6) 30%,rgba(10,11,13,0) 55%),linear-gradient(to bottom,rgba(10,11,13,.75) 0,rgba(10,11,13,0) 16%)}' +
    '#l4lsv .tp{position:absolute;top:0;inset-inline:0;padding:24px max(4vw,20px);font-size:24px;font-weight:700}#l4lsv .tp b{color:#ffd21f}' +
    '#l4lsv .tx{position:absolute;inset-inline:0;bottom:0;padding:0 max(5vw,24px) clamp(32px,6vh,72px);display:flex;flex-direction:column;align-items:center;text-align:center;gap:12px}' +
    '#l4lsv .nw{background:#ffd21f;color:#1b1d21;font-weight:700;font-size:18px;padding:6px 16px;border-radius:99px}' +
    '#l4lsv .t{font-size:clamp(30px,4.4vw,54px);font-weight:700;line-height:1.12;margin:0;max-width:24ch;text-shadow:0 2px 12px rgba(0,0,0,.45)}' +
    '#l4lsv .s{font-size:clamp(17px,2vw,22px);color:#d9dbe0;margin:0}' +
    '#l4lsv .tc{margin-top:16px;background:rgba(255,255,255,.12);border:2px solid #ffd21f;border-radius:99px;padding:14px 36px;font-size:clamp(20px,2.6vw,30px);font-weight:700;animation:l4lpl 2.4s ease-in-out infinite}@keyframes l4lpl{50%{transform:scale(1.05)}}' +
    'html body{padding-bottom:' + (BAR_H + 6) + 'px!important}';

  var I = {
    back: '<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    search: '<svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg>',
    home: '<svg viewBox="0 0 24 24"><path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/></svg>'
  };
  var $ = function (id) { return document.getElementById(id); };
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* Lift the website's own bottom-fixed widgets (cookie banner, WhatsApp, accessibility) above the bar */
  function lift() {
    var H = window.innerHeight, w = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT), el;
    while ((el = w.nextNode())) {
      if (/^l4l/.test(el.id) || el.closest('.l4lo,#l4lsv,#l4lbar') || el.dataset.l4lLift) continue;
      var cs = getComputedStyle(el);
      if (cs.position !== 'fixed') continue;
      var r = el.getBoundingClientRect();
      if (!r.height || r.bottom < H - BAR_H || r.top < H * 0.35) continue;
      var b = parseFloat(cs.bottom); if (isNaN(b)) b = 0;
      el.style.setProperty('bottom', (b + BAR_H) + 'px', 'important');
      el.dataset.l4lLift = '1';
    }
  }

  /* read a query parameter; the site's own search box sends windows-1255, ours sends UTF-8 */
  function qparam(name) {
    var m = location.search.match(new RegExp('[?&]' + name + '=([^&]*)'));
    if (!m) return null;
    var raw = m[1].replace(/\+/g, ' '), bytes = [];
    for (var i = 0; i < raw.length; i++) {
      if (raw[i] === '%' && /^[0-9a-f]{2}$/i.test(raw.substr(i + 1, 2))) { bytes.push(parseInt(raw.substr(i + 1, 2), 16)); i += 2; }
      else bytes.push(raw.charCodeAt(i) & 255);
    }
    var u8 = new Uint8Array(bytes);
    try { return new TextDecoder('utf-8', { fatal: true }).decode(u8); } catch (e) { return new TextDecoder('windows-1255').decode(u8); }
  }

  /* Exact SKU search with a single result -> open the product page directly */
  function skuDirect() {
    if (!/\/items\.asp$/i.test(location.pathname)) return false;
    var q = (qparam('Qsearch') || '').trim();
    if (!/^\d{4,8}$/.test(q)) return false;
    var links = {}, n = 0;
    Array.prototype.forEach.call(document.querySelectorAll('a[href*="/product/"]'), function (a) {
      if (a.host === location.host && !links[a.pathname]) { links[a.pathname] = a.href; n++; }
    });
    if (n !== 1) return false;
    for (var k in links) { location.replace(links[k]); return true; }
  }

  /* ---------- search keyboard ---------- */
  var BS = '⌫', CLR = 'נקה', SP = 'רווח';
  var PADS = {
    num: { cols: 3, keys: ['1', '2', '3', '4', '5', '6', '7', '8', '9', CLR, '0', BS] },
    he: { cols: 10, keys: 'קראטוןםפ'.split('').concat([[BS, 2]], 'שדגכעיחלךף'.split(''), 'זסבהנמצתץ'.split(''), ['-', [CLR, 3], [SP, 7]]) },
    en: { cols: 10, keys: 'QWERTYUIOP'.split('').concat('ASDFGHJKL'.split(''), [BS], 'ZXCVBNM'.split(''), [[CLR, 3], [SP, 10]]) }
  };
  var q = '';
  function kbShow() { $('l4lVal').textContent = q; $('l4lGoS').disabled = !q.trim(); }
  function kbMode(m) {
    var p = PADS[m], pad = $('l4lPad');
    pad.className = 'pad ' + (m === 'num' ? 'num' : 'txt'); pad.style.setProperty('--cols', p.cols);
    pad.innerHTML = p.keys.map(function (k) {
      var l = Array.isArray(k) ? k[0] : k, s = Array.isArray(k) ? k[1] : 1, fn = l === BS || l === CLR || l === SP;
      return '<button type="button" data-k="' + esc(l) + '"' + (fn ? ' class="fn"' : '') + (s > 1 ? ' style="grid-column:span ' + s + '"' : '') + '>' + esc(l) + '</button>';
    }).join('');
    Array.prototype.forEach.call(document.querySelectorAll('#l4lkb .modes button'), function (b) { b.setAttribute('aria-pressed', b.dataset.m === m); });
  }
  function kbOpen() { q = ''; kbMode('num'); kbShow(); $('l4lkb').classList.add('on'); }
  function kbClose() { $('l4lkb').classList.remove('on'); }
  function buildKb() {
    var o = document.createElement('div');
    o.id = 'l4lkb'; o.className = 'l4lo'; o.setAttribute('role', 'dialog');
    o.innerHTML = '<div class="box"><button type="button" class="x" id="l4lKbX" aria-label="סגירה">×</button>' +
      '<h3>חיפוש מוצר</h3><p class="sub">לפי מק״ט או לפי שם, למשל: מנורת קיר, פס לד</p>' +
      '<div class="val" id="l4lVal"></div>' +
      '<div class="modes"><button type="button" data-m="num">123</button><button type="button" data-m="he">אבג</button><button type="button" data-m="en">ABC</button></div>' +
      '<div class="pad" id="l4lPad"></div>' +
      '<button type="button" class="go l4s" id="l4lGoS">' + I.search + 'חיפוש</button></div>';
    document.body.appendChild(o);
    o.addEventListener('click', function (e) { if (e.target === o) kbClose(); });
    $('l4lKbX').onclick = kbClose;
    Array.prototype.forEach.call(o.querySelectorAll('.modes button'), function (b) { b.onclick = function () { kbMode(b.dataset.m); }; });
    $('l4lPad').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var k = b.dataset.k;
      if (k === CLR) q = ''; else if (k === BS) q = q.slice(0, -1);
      else if (q.length < 30) q += (k === SP ? (q && q.slice(-1) !== ' ' ? ' ' : '') : k);
      kbShow();
    });
    $('l4lGoS').onclick = function () {
      var s = q.trim(); if (!s) return;
      log((/^\d+$/.test(s) ? 'חיפוש מק״ט: ' : 'חיפוש: ') + s);
      location.href = SITE + 'items.asp?IsPostback=true&Qsearch=' + encodeURIComponent(s) + '&qmanufact=&stype=M&key=s';
    };
  }

  /* ---------- screensaver: newest products from the site ---------- */
  var PCACHE = 'l4lProds', svT = null, svI = 0, svFront = 0, swallowUntil = 0, prods = [];
  function parseNewest(text) {
    var out = [], seen = {};
    var attr = function (b, n) { var m = b.match(new RegExp(n + '=(["\'])(.*?)\\1')); return m ? m[2] : ''; };
    var dec = document.createElement('textarea');
    text.split(/class=["']boxItem-wrap["']/).slice(1).forEach(function (b) {
      var img = attr(b, 'image_src'), name = attr(b, 'ee_list_itemname');
      if (!img || !name || seen[img] || !/^[\w-]+$/.test(img) || out.length >= 16) return;
      seen[img] = 1;
      dec.innerHTML = name; name = dec.value;
      name = name.split(/\s+-\s+/).filter(function (p) { return p && !/בהזמנה|מינימום|להזמנה/.test(p); }).join(' - ').replace(/\s+/g, ' ').trim();
      dec.innerHTML = attr(b, 'ee_list_category');
      out.push([img, name, (dec.value.split('/').pop() || '').trim()]);
    });
    return out;
  }
  function loadProducts(cb) {
    try { var c = JSON.parse(localStorage.getItem(PCACHE) || 'null'); if (c && c.items && c.items.length >= 4 && Date.now() - c.t < 6 * 3600e3) return cb(c.items); } catch (e) {}
    fetch('/category/' + encodeURIComponent('המבחר-המלא') + '?OrderBy=7', { credentials: 'omit' })
      .then(function (r) { return r.arrayBuffer(); })
      .then(function (buf) {
        var items = parseNewest(new TextDecoder('windows-1255').decode(buf));
        if (items.length >= 4) { try { localStorage.setItem(PCACHE, JSON.stringify({ t: Date.now(), items: items })); } catch (e) {} }
        cb(items);
      }).catch(function () { cb([]); });
  }
  function buildSaver() {
    var s = document.createElement('div');
    s.id = 'l4lsv'; s.setAttribute('role', 'button'); s.setAttribute('aria-label', 'געו כדי להתחיל');
    s.innerHTML = '<div class="im" id="l4lA"></div><div class="im" id="l4lB"></div><div class="sh"></div>' +
      '<div class="tp"><b>LED4Light</b> לד תאורה</div>' +
      '<div class="tx"><span class="nw" id="l4lNw">חדש באתר</span><p class="t" id="l4lT">LED4Light – לד תאורה</p><p class="s" id="l4lS">אולם תצוגה · הבנאי 9, חולון</p><span class="tc">געו במסך כדי להתחיל</span></div>';
    document.body.appendChild(s);
    var wake = function (e) {
      if (!s.classList.contains('on')) return;
      e.preventDefault(); e.stopPropagation();
      s.classList.remove('on'); clearInterval(svT); swallowUntil = Date.now() + 700;
      log('התחלת שימוש (מסך המתנה)');
      idleReset();
    };
    s.addEventListener('pointerdown', wake, true);
    s.addEventListener('touchstart', wake, { capture: true, passive: false });
    document.addEventListener('click', function (e) { if (Date.now() < swallowUntil) { e.preventDefault(); e.stopPropagation(); } }, true);
  }
  function slide(tries) {
    tries = tries || 0;
    if (!prods.length || tries >= prods.length) { $('l4lNw').style.display = 'none'; return; }
    var p = prods[svI++ % prods.length], img = new Image();
    img.onload = function () {
      var a = svFront ? $('l4lA') : $('l4lB'), b = svFront ? $('l4lB') : $('l4lA');
      svFront = 1 - svFront;
      a.style.backgroundImage = 'url("' + img.src + '")';
      a.classList.remove('show'); void a.offsetWidth; a.classList.add('show'); b.classList.remove('show');
      $('l4lNw').style.display = ''; $('l4lT').textContent = p[1]; $('l4lS').textContent = p[2] || '';
    };
    img.onerror = function () { slide(tries + 1); };
    img.src = '/images/itempics/' + p[0] + '_large.jpg';
  }
  function showSaver() {
    ss(REST, null);
    kbClose(); $('l4lask').classList.remove('on');
    window.scrollTo(0, 0);
    $('l4lsv').classList.add('on');
    loadProducts(function (items) {
      prods = items; svI = 0; slide();
      clearInterval(svT); svT = setInterval(slide, SLIDE);
    });
  }

  /* ---------- idle: "still here?" then rest ---------- */
  var idleT = 0;
  function idleReset() { idleT = 0; var a = $('l4lask'); if (a) a.classList.remove('on'); }
  function buildAsk() {
    var o = document.createElement('div');
    o.id = 'l4lask'; o.className = 'l4lo';
    o.innerHTML = '<div class="box"><h3>עדיין כאן?</h3><p>חוזרים למסך הבית בעוד <b id="l4lN">' + WARN + '</b> שניות</p>' +
      '<nav><button type="button" class="l4s" id="l4lStay">כן, להמשיך</button><button type="button" id="l4lGo">למסך הבית</button></nav></div>';
    document.body.appendChild(o);
    ['pointerdown', 'touchstart', 'keydown', 'input', 'wheel'].forEach(function (ev) {
      document.addEventListener(ev, function (e) { if (e.target && e.target.id === 'l4lGo') return; idleReset(); }, { capture: true, passive: true });
    });
    $('l4lStay').onclick = idleReset;
    $('l4lGo').onclick = function () { goRest('עדיין כאן? – למסך הבית'); };
    setInterval(function () {
      if ($('l4lsv').classList.contains('on')) return;
      idleT++;
      if (idleT === IDLE) o.classList.add('on');
      if (idleT >= IDLE) $('l4lN').textContent = Math.max(0, IDLE + WARN - idleT);
      if (idleT >= IDLE + WARN) { idleT = 0; goRest('חזרה אוטומטית למסך המתנה (אין מגע)'); }
    }, 1000);
  }

  /* ---------- bar ---------- */
  function add() {
    if ($('l4lbar')) return;
    if (skuDirect()) return;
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
    buildKb(); buildAsk(); buildSaver();

    var back = $('l4lBack');
    back.disabled = isHome && history.length <= 1;
    back.onclick = function () {
      if ($('l4lkb').classList.contains('on')) { kbClose(); return; }
      log('פס: חזרה');
      if (history.length > 1) history.back(); else goHome();
    };
    $('l4lSearch').onclick = function () { log('פס: חיפוש'); kbOpen(); };
    $('l4lHome').onclick = function () { kbClose(); if (isHome) { window.scrollTo(0, 0); return; } goHome('פס: דף הבית'); };

    var path = decodeURIComponent(location.pathname);
    var sq = qparam('Qsearch');
    if (location.hash === '#l4lrest') { history.replaceState(null, '', location.pathname + location.search); if (isHome) ss(REST, '1'); }
    if (ss(REST) === '1' && isHome) showSaver();
    else log(sq ? 'אתר: תוצאות חיפוש "' + sq + '"' : 'אתר: ' + (isHome ? 'דף הבית של האתר' : path.replace(/^\//, '')));

    [300, 1500, 4000, 8000].forEach(function (ms) { setTimeout(lift, ms); });
  }

  if (document.body) add();
  else document.addEventListener('DOMContentLoaded', add);
})();
