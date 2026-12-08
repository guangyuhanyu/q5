/* Guangyu Hanyu · Quyển 5 · đăng nhập bằng mã học viên */
(function () {
  var SK = 'gy-q5-sess', DK = 'gy-dev';
  function ls(k, v) {
    try {
      if (v === undefined) return localStorage.getItem(k);
      if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v);
    } catch (e) { return null; }
  }
  function dev() {
    var d = ls(DK);
    if (!d) {
      d = 'd' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
      ls(DK, d);
    }
    return d || 'nostore';
  }
  function label() {
    var u = navigator.userAgent || '', os = 'Máy khác', br = 'trình duyệt';
    if (/iPhone/.test(u)) os = 'iPhone'; else if (/iPad/.test(u)) os = 'iPad';
    else if (/Android/.test(u)) os = 'Android'; else if (/Windows/.test(u)) os = 'Windows';
    else if (/Mac OS X/.test(u)) os = 'Mac'; else if (/Linux/.test(u)) os = 'Linux';
    if (/Zalo/i.test(u)) br = 'Zalo'; else if (/FBAN|FBAV/.test(u)) br = 'Facebook';
    else if (/Edg\//.test(u)) br = 'Edge'; else if (/CriOS|Chrome\//.test(u)) br = 'Chrome';
    else if (/Firefox|FxiOS/.test(u)) br = 'Firefox'; else if (/Safari/.test(u)) br = 'Safari';
    return os + ' · ' + br;
  }
  function get() { try { return JSON.parse(ls(SK) || 'null'); } catch (e) { return null; } }
  function put(s) { ls(SK, JSON.stringify(s)); }
  function digits(c) { return String(c || '').replace(/\D/g, ''); }
  var MSG = {
    notfound: 'Mã không đúng. Bạn kiểm tra lại đủ 8 chữ số nhé.',
    expired: 'Mã đã hết hạn sử dụng. Bạn liên hệ Thầy để gia hạn nhé.',
    locked: 'Mã đang tạm khóa. Bạn liên hệ Thầy nhé.',
    nodate: 'Mã chưa được kích hoạt. Bạn liên hệ Thầy nhé.',
    missing: 'Bạn chưa nhập mã học viên.',
    config: 'Trang đang được cài đặt, bạn quay lại sau ít phút nhé.',
    network: 'Không kết nối được máy chủ. Bạn kiểm tra mạng rồi thử lại nhé.',
    nolesson: 'Mã đúng, nhưng bài này chưa được mở cho bạn. Bạn liên hệ Thầy nhé.'
  };
  async function ask(code) {
    code = digits(code);
    if (!code) return { ok: false, error: 'missing' };
    var base = window.GY_SCRIPT_URL || '';
    if (!/^https?:\/\//.test(base)) return { ok: false, error: 'config' };
    var url = base + (base.indexOf('?') < 0 ? '?' : '&') + 'code=' + code +
      '&dev=' + encodeURIComponent(dev()) + '&label=' + encodeURIComponent(label()) + '&t=' + Date.now();
    var j;
    try {
      var r = await fetch(url, { cache: 'no-store' });
      j = await r.json();
    } catch (e) { return { ok: false, error: 'network' }; }
    if (j && j.ok) {
      var s = { code: code, name: j.name, exp: j.exp, expires: j.expires, lessons: j.lessons || [], keys: j.keys || {}, total: j.total || 20, ts: Date.now() };
      put(s);
      s.ok = true;
      return s;
    }
    j = j || { ok: false, error: 'network' };
    if (/notfound|expired|locked|nodate/.test(j.error)) {
      var old = get();
      if (old && old.code === code) put({ code: code, name: old.name, lessons: [], keys: {}, error: j.error, ts: Date.now() });
    }
    return j;
  }
  window.GY = {
    session: get,
    login: ask,
    refresh: function () { var s = get(); return s && s.code ? ask(s.code) : Promise.resolve({ ok: false, error: 'missing' }); },
    logout: function () { ls(SK, null); },
    expired: function (s) { return !!(s && s.exp && Date.now() > s.exp); },
    key: function (unit) { var s = get(); return s && !this.expired(s) && s.keys && s.keys[unit] || null; },
    msg: function (e) { return MSG[e] || MSG.network; },
    zalo: function () { return 'https://zalo.me/' + (window.GY_ZALO || '0358840411'); }
  };
})();

/* ====== Tự điền tên: học viên đã đăng nhập bằng mã thì không phải nhập lại tên khi làm bài ====== */
(function () {
  if (window.__gyTen) return; window.__gyTen = 1;
  function ten() {
    try { var G = window.GY || {}, s = (G.rawSession && G.rawSession()) || (G.session && G.session()); return s && s.name ? String(s.name).trim() : ''; } catch (e) { return ''; }
  }
  function gyDienTen(N) {
    if (!N) return;
    window.GY_TEN = N;
    try { localStorage.setItem('gy-name', N); } catch (e) { }
    function dien() {
      var l = document.querySelectorAll('#nameIn,#studentName,#nm,#sname');
      for (var k = 0; k < l.length; k++) {
        var i = l[k];
        if (i.getAttribute('data-gy-ten') && i.value === N) continue;
        i.value = N; i.readOnly = true; i.setAttribute('data-gy-ten', '1');
        i.title = 'Tên theo mã học viên đã đăng nhập';
        i.style.background = 'rgba(120,140,150,.08)';
        try { i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); } catch (e) { }
      }
    }
    dien();
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', dien);
    try { new MutationObserver(dien).observe(document.documentElement, { childList: true, subtree: true }); } catch (e) { }
  }
  /* trang mở tự do có nạp gy-auth.js */
  gyDienTen(ten());
  /* trang khoá: chèn đoạn tự điền vào bài vừa giải mã trước khi hiện ra */
  var w = document.write;
  document.write = function (h) {
    if (arguments.length === 1 && typeof h === 'string') {
      var N = ten(), p = h.toLowerCase().lastIndexOf('</body>');
      if (N && p > -1) h = h.slice(0, p) + '<script>(' + gyDienTen.toString() + ')(' + JSON.stringify(N).replace(/</g, '\\u003c') + ')<\/script>' + h.slice(p);
    }
    return w.apply(document, arguments.length === 1 ? [h] : arguments);
  };
})();

/* ====== Bấm logo trên banner: trong bài → về danh sách bài của khoá; ở trang danh sách → về trang chủ Guangyu Hanyu ====== */
(function () {
  if (window.__gyLogo) return; window.__gyLogo = 1;
  function gyLogo() {
    var f = (location.pathname.split('/').pop() || '').toLowerCase();
    if (/^bai-giang/.test(f)) return;
    try { if (!document.getElementById('gy-bal')) { var st = document.createElement('style'); st.id = 'gy-bal'; st.textContent = '.brand>div>span{display:block}.brand span,.brand b,.bk,.b1,.b2,.box .sub,.lk .vi,.card .kind{text-wrap:balance}'; (document.head || document.documentElement).appendChild(st); } } catch (e) { }
    var dich = (!f || /^index/.test(f)) ? 'https://guangyuhanyu.github.io/' : 'index.html';
    function gan() {
      var l = document.querySelectorAll('img');
      for (var k = 0; k < l.length; k++) {
        var i = l[k];
        if (i.getAttribute('data-gy-logo')) continue;
        var nhan = (i.getAttribute('alt') || '') + ' ' + (i.className || '');
        if (!/logo|guangyu/i.test(nhan)) continue;
        if (!i.closest('header,.banner,.gy-banner,.brand,.lk,.box,.gate-block,.top,.topbar')) continue;
        if (i.closest('.slide,[class*="slide"],.stage,.deck,.wm,.watermark')) continue;
        var cs = getComputedStyle(i);
        if (cs.pointerEvents === 'none' || parseFloat(cs.opacity) < 0.5) continue;
        i.setAttribute('data-gy-logo', '1');
        if (i.closest('a[href]')) continue;
        i.style.cursor = 'pointer'; i.title = 'Về trang chủ';
        i.setAttribute('role', 'link'); i.setAttribute('tabindex', '0');
        i.addEventListener('click', function (e) { e.preventDefault(); location.href = dich; });
        i.addEventListener('keydown', function (e) { if (e.key === 'Enter') location.href = dich; });
      }
    }
    gan();
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', gan);
    window.addEventListener('load', gan);
  }
  if (typeof document !== 'undefined' && document.currentScript && document.currentScript.id === 'gy-logo-js') { gyLogo(); return; }
  gyLogo();
  var w = document.write;
  document.write = function (h) {
    if (arguments.length === 1 && typeof h === 'string') {
      var p = h.toLowerCase().lastIndexOf('</body>');
      if (p > -1) h = h.slice(0, p) + '<script>(' + gyLogo.toString() + ')()<\/script>' + h.slice(p);
    }
    return w.apply(document, arguments.length === 1 ? [h] : arguments);
  };
})();
