// GPA site — 2027. English first; «عربي» switches the page. Arabic copy lives in data-ar (HTML) and data-ar-href / data-ar-label.
(function () {
  var q = new URLSearchParams(location.search).get('lang');
  try { if (q === 'en' || q === 'ar') localStorage.setItem('gpaSiteLang', q); } catch (e) {}
  var L = q || (function () { try { return localStorage.getItem('gpaSiteLang'); } catch (e) { return ''; } })();
  var AR = L === 'ar'; window.GPA_EN = !AR;
  var de = document.documentElement;
  if (AR) {
    de.lang = 'ar'; de.dir = 'rtl';
    var t = document.querySelector('meta[name="title-ar"]'); if (t) document.title = t.content;
    document.querySelectorAll('[data-ar]').forEach(function (e) { e.innerHTML = e.getAttribute('data-ar'); });
    document.querySelectorAll('[data-ar-href]').forEach(function (e) { e.setAttribute('href', e.getAttribute('data-ar-href')); });
    document.querySelectorAll('[data-ar-label]').forEach(function (e) { e.setAttribute('aria-label', e.getAttribute('data-ar-label')); });
  } else { de.lang = 'en'; de.dir = 'ltr'; }
  document.querySelectorAll('.lang').forEach(function (b) {
    b.textContent = AR ? 'English' : 'عربي';
    b.addEventListener('click', function () { try { localStorage.setItem('gpaSiteLang', AR ? 'en' : 'ar'); } catch (e) {} location.href = location.pathname + location.hash; });
  });
  var nav = document.querySelector('.n27');
  var sc = function () { if (nav) nav.classList.toggle('sc', window.scrollY > 8); };
  addEventListener('scroll', sc, { passive: true }); sc();
  var mb = document.querySelector('.mb'), lk = document.querySelector('.n27 .lk');
  if (mb && lk) {
    mb.addEventListener('click', function () { var o = lk.classList.toggle('open'); mb.setAttribute('aria-expanded', String(o)); });
    lk.addEventListener('click', function (e) { if (e.target.closest('a')) { lk.classList.remove('open'); mb.setAttribute('aria-expanded', 'false'); } });
  }
  // yearly / monthly on the GPA System price
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-cy]'); if (!b) return;
    var y = b.dataset.cy === 'y';
    document.querySelectorAll('[data-cy]').forEach(function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', String(x === b)); });
    var p = document.querySelector('[data-p]'), s = document.querySelector('[data-s]'), k = document.querySelector('[data-buy]');
    if (p) p.textContent = y ? '660' : '880';
    if (s) s.textContent = AR ? (y ? '7,920 ج.م مرة واحدة في السنة · بتوفّر 2,640 ج.م · بعد الـ 14 يوم' : 'بيتجدد كل شهر · تلغي وقت ما تحب') : (y ? '7,920 EGP once a year · you save 2,640 EGP · after the 14 days' : 'Renews monthly · cancel any time');
    if (k) k.href = '/checkout.html?p=' + (y ? 'system-yearly' : 'system-monthly');
  });
  var yr = document.getElementById('year'); if (yr) yr.textContent = new Date().getFullYear();
})();
