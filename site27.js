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
  // ---------- plans from 4 January 2027 (Cairo). Before that the page stays as it is; ?prices=new shows them early ----------
  if (Date.now() >= Date.parse('2027-01-04T00:00:00+02:00') || new URLSearchParams(location.search).get('prices') === 'new') (function () {
    var T = function (en, ar) { return AR ? ar : en; }, N = function (n) { return n.toLocaleString('en-US'); }, per = T('EGP / month', 'ج.م / شهر');
    var P = [
      { k: 'starter', n: 'Starter', m: 450, y: 340, w: T('Any 2 tools', 'أي أداتين'), d: [T('Pick from Refund, Size and Loyalty', 'اختار من الاستبدال والمقاسات والنادي'), T('Installed by us', 'إحنا بنركّب')] },
      { k: 'system', n: 'GPA System', m: 1100, y: 825, w: T('Everything', 'كل حاجة'), best: 1, d: [T('Refund, Size, Loyalty and Profit', 'الاستبدال والمقاسات والنادي والأرباح'), T('Tia on your site', 'تيا على موقعك'), T('GPA Flow: messages that bring customers back', 'GPA Flow: رسايل بترجّع العملاء'), T('Installed by us, in your brand\'s colours', 'إحنا بنركّب، وبألوان براندك')] },
      { k: 'plus', n: 'Plus', m: 770, y: 580, w: T('Any 4 tools', 'أي 4 أدوات'), d: [T('Refund, Size, Loyalty, Profit or Tia', 'الاستبدال، المقاسات، النادي، الأرباح أو تيا'), T('Installed by us', 'إحنا بنركّب')] }];
    var CK = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l4 4 10-10"/></svg>';
    var g = document.querySelector('#pricing .pg'), yv = false;
    var draw = function () {
      g.innerHTML = P.map(function (p) { return '<div class="' + (p.best ? 'pmain' : 'c p3') + '"><div class="p3h"><b>' + p.n + '</b>' + (p.best ? '<span>' + T('Best value', 'الأوفر') + '</span>' : '') + '</div><b class="p3w">' + p.w + '</b><div class="p3a"><b class="num">' + N(yv ? p.y : p.m) + '</b><span>' + per + '</span></div><span class="p3s">' + (yv ? T(N(p.y * 12) + ' EGP once a year', N(p.y * 12) + ' ج.م مرة واحدة في السنة') : T('Renews monthly · cancel any time', 'بيتجدد كل شهر · تلغي وقت ما تحب')) + '</span><div class="p3l">' + p.d.map(function (x) { return '<div class="chk">' + CK + '<span>' + x + '</span></div>'; }).join('') + '</div><a class="b ' + (p.best ? 'k' : 'y') + '" href="/checkout.html?p=' + p.k + (yv ? '-yearly' : '-monthly') + '">' + T('Start 14 days free', 'ابدأ الـ 14 يوم ببلاش') + '</a></div>'; }).join('');
    };
    if (g) {
      var st = document.createElement('style'); st.textContent = '#pricing .pg{grid-template-columns:1fr 1.15fr 1fr!important;align-items:center}#pricing .p3{display:grid;gap:14px;padding:28px;align-content:start}#pricing .pmain{gap:14px;padding:32px}.p3h{display:flex;gap:10px;align-items:center;font-size:21px}.p3h span{background:#0B0B0C;color:#FFDE59;border-radius:99px;padding:3px 10px;font-size:12px;font-weight:700}.p3w{font-size:16px}.p3a{display:flex;gap:8px;align-items:baseline;flex-wrap:wrap}.p3a b{font:800 50px/1 var(--latin);letter-spacing:-.03em}.pmain .p3a b{font-size:64px}.p3a span{font-weight:700;font-size:15px}.p3s{font-size:14px;opacity:.8}.p3l{display:grid;gap:10px}.p3c{display:flex;justify-content:center;margin-bottom:20px}.p3c .cyc{background:var(--card,#17171a);border:1px solid rgba(255,255,255,.14)}.p3c .cyc button{color:inherit}.p3c .cyc button.on{background:#FFDE59;color:#0B0B0C}.p3x{margin-top:16px;padding:22px 24px;display:grid;gap:12px}.p3x .r{display:flex;justify-content:space-between;gap:12px;font-size:15px}.p3x .r b{font-family:var(--latin);white-space:nowrap}@media(max-width:860px){#pricing .pg{grid-template-columns:1fr!important}#pricing .pmain{order:-1}}'; document.head.appendChild(st);
      g.insertAdjacentHTML('beforebegin', '<div class="p3c"><div class="cyc" role="group" aria-label="Billing"><button type="button" class="on" data-cy3="m" aria-pressed="true">' + T('Monthly', 'شهري') + '</button><button type="button" data-cy3="y" aria-pressed="false">' + T('Yearly · save 25%', 'سنوي · وفّر 25%') + '</button></div></div>');
      g.insertAdjacentHTML('afterend', '<div class="c p3x"><a class="r" href="/checkout.html?p=confirm-addon"><span>' + T('Confirm cash orders on WhatsApp, on any plan · + 780 setup', 'تأكيد أوردرات الكاش على الواتساب، مع أي باقة · + 780 setup') + '</span><b>+300</b></a><a class="r" href="/checkout.html?p=flow-addon"><span>' + T('Extra Flow, with GPA System', 'Flow إضافي مع GPA System') + '</span><b>+200</b></a><a class="r" href="/start"><span>' + T('Outside Egypt: everything in one plan', 'برا مصر: كل حاجة في باقة واحدة') + '</span><b dir="ltr">$40</b></a><span class="mu" style="font-size:12px">' + T('Per month. WhatsApp messages are billed by Meta on your brand\'s number.', 'في الشهر. رسايل الواتساب بتتحاسب من Meta على رقم براندك.') + '</span></div>');
      document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-cy3]'); if (!b) return; yv = b.dataset.cy3 === 'y'; document.querySelectorAll('[data-cy3]').forEach(function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', String(x === b)); }); draw(); });
      draw();
      document.querySelectorAll('#faq p').forEach(function (p) { if (/880/.test(p.textContent)) p.textContent = T('If you continue you pay for the plan you picked, monthly or yearly. If not, you cancel and pay nothing.', 'لو كمّلت بتدفع الباقة اللي اخترتها، شهري أو سنوي. لو مكمّلتش بتلغي ومش بتدفع أي حاجة.'); });
    }
    // the app pages: the price line and the two buttons
    var bx = document.querySelector('a[href="/checkout.html?p=refund"],a[href="/checkout.html?p=size"],a[href="/checkout.html?p=loyalty"]');
    if (bx && !g) { var k = bx.href.split('p=')[1], row = bx.parentNode, tx = row.querySelector('span[data-ar]'); bx.href = '/checkout.html?p=starter-monthly&t=' + k; if (tx) tx.textContent = T('In Starter: this tool and one more for 450 EGP / month · or in GPA System', 'في باقة Starter: الأداة دي وواحدة كمان بـ 450 ج.م/شهر · أو جوه GPA System'); }
    document.querySelectorAll('a[href="/#pricing"]').forEach(function (a) { if (/880/.test(a.textContent)) a.textContent = T('Or GPA System — everything for 1,100', 'أو GPA System — كله بـ 1,100'); });
  })();
  var yr = document.getElementById('year'); if (yr) yr.textContent = new Date().getFullYear();
})();
