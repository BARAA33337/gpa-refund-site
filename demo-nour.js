/* Nour — animated chat character for SiteForge (drop-in, no dependencies).
   Usage: <script src="/nour.js" defer></script>   Optional before it: window.NourConfig = {...} (see DEFAULTS).
   Talks in a typed speech bubble (story style), optional voice, walks, blinks, thinks with hand on chin.
   Answers from a built-in brain; if the server has /api/chat (AI) it uses that, and falls back if not. */
(() => {
  if (window.__nour && !window.__nourLinesOnly) return; window.__nour = true;
  const DEFAULTS = {
    name: 'Nour', nameAr: 'نور', brand: 'SiteForge', whatsapp: '201110599367', api: '/api/chat', lang: 'auto', voice: true,
    onBook: (data) => window.sfOpenBook ? window.sfOpenBook(data) : window.open('https://wa.me/' + C.whatsapp, '_blank')
  };
  const C = Object.assign({}, DEFAULTS, window.NourConfig || {});
  const isAr = s => /[؀-ۿ]/.test(s || '');
  let LANG = C.lang === 'auto' ? ((navigator.language || '').startsWith('ar') ? 'ar' : 'ar') : (C.lang === 'en' ? 'en' : 'ar'); // Egyptian audience: Arabic first
  const L = (ar, en) => LANG === 'ar' ? ar : en;

  // ---------- every scripted line: shown text (t) and the script the voice actress records (s, when different) ----------
  // Record them in /dashboard → Voice. File id = <key>_<ar|en>.
  const LINES = {
    hi:        { ar: { t: 'أهلاً! أنا {name}، اضغط عليا لو محتاج حاجة' }, en: { t: "Hi! I'm {name} — tap me if you need anything" } },
    greet1:    { ar: { t: 'أهلاً! أنا {name} من {brand} 👋' }, en: { t: "Hi! I'm {name} from {brand} 👋" } },
    greet2:    { ar: { t: 'بساعد البراندات يبيعوا أكتر أونلاين. قولّي، اسم البراند بتاعك إيه؟' }, en: { t: 'I help brands sell more online. So tell me — what is your brand called?' } },
    nobrand:   { ar: { t: 'ولا يهمك! كتير من عملائنا بدأوا من الصفر معانا. إنت محتاج إيه أكتر دلوقتي؟' }, en: { t: 'No worries! Many of our clients started from zero with us. What do you need most right now?' } },
    brandOk:   { ar: { t: '{b}؟ اسم حلو جدًا 😍 قولّي، بتبيعوا على Shopify ولا لسه؟', s: 'اسم حلو جدًا! قولّي، بتبيعوا على شوبيفاي ولا لسه؟' }, en: { t: '{b}? Love the name 😍 Are you selling on Shopify already?', s: 'Love the name! Are you selling on Shopify already?' } },
    shopYes:   { ar: { t: 'حلو! يبقى نقدر نطوّر المتجر أو نضيفلك تطبيقات GPA. محتاج إيه أكتر؟' }, en: { t: 'Nice! Then we can level up the store or add GPA apps. What do you need most?' } },
    shopNo:    { ar: { t: 'ولا يهمك، هنبدأ معاك من الأول خطوة بخطوة. محتاج إيه أكتر؟' }, en: { t: 'No problem, we will start with you from zero, step by step. What do you need most?' } },
    recReturn: { ar: { t: 'لـ {b2}، أنصحك تبدأ بـ GPA Refund + GPA Size في باقة بـ 640 جنيه بس، وأول 14 يوم ببلاش. وفيه GPA System بـ 880 بس في الشهر بسعر الـ Early bird، فيه كل التطبيقات وGPA Assistant وGPA Flow.', s: 'أنصحك تبدأ بـ جي بي إيه ريفاند وجي بي إيه سايز، في باقة بستمية وأربعين جنيه بس، وأول أربعتاشر يوم ببلاش.' }, en: { t: 'For {b2}, start with GPA Refund + GPA Size: a 640 bundle, first 14 days free.', s: 'I would start with GPA Refund and GPA Size: a six hundred forty pound bundle, and the first fourteen days are free.' } },
    recTheme:  { ar: { t: 'أرشحلك {theme} — جرّبه لايف من قسم الثيمات وقولّي رأيك 👀', s: 'عندي ثيم هيليق عليك جدًا. جرّبه لايف من قسم الثيمات وقولّي رأيك.' }, en: { t: "I'd go with {theme} — try it live in the themes section and tell me what you think 👀", s: 'I have a theme that will suit you perfectly. Try it live in the themes section and tell me what you think.' } },
    recCall:   { ar: { t: 'تمام. أحسن حاجة لـ {b2} نعمل مكالمة 15 دقيقة نفهم فيها البراند ونقولك الخطة والسعر. أحجزلك؟', s: 'تمام. أحسن حاجة نعمل مكالمة ربع ساعة نفهم فيها البراند ونقولك الخطة والسعر. أحجزلك؟' }, en: { t: 'Got it. Best next step for {b2} is a 15-minute call to plan it and price it. Shall I book it?', s: 'Got it. The best next step is a fifteen-minute call to plan it and price it. Shall I book it?' } },
    themes:    { ar: { t: 'عندنا 4 ثيمات جاهزة: Forge Pro بـ 1,999، Forge Luxe بـ 3,000، Forge Relic بـ 3,980، وSYVE بـ 5,999 جنيه. كلهم عربي وإنجليزي، وتقدر تجرّب أي واحد لايف من الموقع على الموبايل والديسكتوب. تحب أوريك أنهي واحد يناسب البراند بتاعك؟', s: 'عندنا أربع ثيمات جاهزة: فورج برو بألفين إلا جنيه، فورج لوكس بتلات آلاف، فورج ريليك بأربع آلاف إلا عشرين، وسايف بستة آلاف إلا جنيه. كلهم عربي وإنجليزي، وتقدر تجرّب أي واحد لايف. تحب أقولك أنهي واحد يناسبك؟' }, en: { t: 'We have 4 ready themes: Forge Pro (LE 1,999), Forge Luxe (3,000), Forge Relic (3,980) and SYVE (5,999). All Arabic + English, and you can try each one live on desktop and mobile. Want me to suggest one for your brand?' } },
    gpa:       { ar: { t: 'GPA هي تطبيقاتنا لـ Shopify: Refund للاستبدال (280)، Size للمقاسات (550)، Loyalty للنقاط (450)، Confirm لتأكيد أوردرات الكاش على الواتساب (550)، وProfit للربح الصافي (780). وأي تطبيقين بـ 640 أو 3 بـ 790 في الشهر، وأول 14 يوم ببلاش.', s: 'جي بي إيه هي تطبيقاتنا لشوبيفاي: ريفاند للاستبدال، سايز للمقاسات، لويالتي للنقاط، كونفيرم لتأكيد أوردرات الكاش على الواتساب، وبروفيت للربح الصافي. أي تطبيقين بستمية وأربعين، أو تلاتة بسبعمية وتسعين في الشهر، وأول أربعتاشر يوم ببلاش.' }, en: { t: 'GPA are our Shopify apps: Refund (LE 280), Size (550), Loyalty (450), Confirm for cash orders on WhatsApp (550) and Profit (780). Any 2 apps for 640 or 3 for 790 a month, and the first 14 days are free. Or GPA System: every app plus GPA Assistant and GPA Flow for LE 880 a month, an early bird price.' } },
    gpaSystem: { ar: { t: 'GPA System فيه كل تطبيقات GPA + GPA Assistant + GPA Flow بـ 880 جنيه في الشهر بس، وده سعر Early bird لأول البراندات وهيزيد بعد كده. قيمتهم لوحدهم 2,950. تحب أحجزلك مكالمة نشرحهولك؟', s: 'جي بي إيه سيستم فيه كل تطبيقات جي بي إيه، وجي بي إيه أسيستانت، وجي بي إيه فلو، بتمنمية وتمانين جنيه في الشهر بس. وده سعر إيرلي بيرد لأول البراندات، وهيزيد بعد كده. تحب أحجزلك مكالمة نشرحهولك؟' }, en: { t: 'GPA System has every GPA app plus GPA Assistant and GPA Flow for LE 880 a month. That is an early bird price for the first brands and it goes up later. Worth LE 2,950 separately. Want me to book you a call?' } },
    bundle:    { ar: { t: 'الباقات: أي تطبيقين من (Refund, Size, Loyalty, Profit) بـ 640 جنيه، وأي 3 بـ 790 في الشهر. Confirm لوحده بـ 550.', s: 'الباقات: أي تطبيقين بستمية وأربعين جنيه، وأي تلاتة بسبعمية وتسعين في الشهر. وكونفيرم لوحده بخمسمية وخمسين.' }, en: { t: 'Bundles: any 2 of Refund, Size, Loyalty, Profit for LE 640, any 3 for 790 a month. Confirm is 550 on its own.' } },
    price:     { ar: { t: 'الموسم اتقفل على 40 براند، بس فتحنا {offerLeft} أماكن جديدة بعرض {offerPrice} جنيه للمتجر، ومعاه مكالمة ببلاش عن GPA System وGPA Assistant على متجرك. تحب أحجزلك مكان؟', s: 'الموسم اتقفل على أربعين براند، بس فتحنا سبع أماكن جديدة بعرض خمس آلاف وخمسمية جنيه للمتجر، ومعاه مكالمة ببلاش عن جي بي إيه سيستم، وجي بي إيه أسيستانت على متجرك. تحب أحجزلك مكان؟' }, en: { t: 'The season is full at 40 brands, but we just opened {offerLeft} new spots at LE {offerPrice} per store, with a free GPA System call and GPA Assistant on your store. Shall I book you one?', s: 'The season is full at forty brands, but we just opened seven new spots at five thousand five hundred pounds per store, with a free GPA System call and GPA Assistant on your store. Shall I book you one?' } },
    offer:     { ar: { t: 'العرض: متجرك على Shopify بـ {offerPrice} جنيه، ومكالمة ببلاش نخططلك فيها GPA System (كل تطبيقات GPA)، وGPA Assistant متركّب على متجرك. فاضل {offerLeft} أماكن بس.', s: 'العرض: متجرك على شوبيفاي بخمس آلاف وخمسمية جنيه، ومكالمة ببلاش نخططلك فيها جي بي إيه سيستم، وجي بي إيه أسيستانت متركّب على متجرك. الأماكن قليلة جدًا.' }, en: { t: 'The offer: your Shopify store for LE {offerPrice}, a free call to plan GPA System (every GPA app), and GPA Assistant set up on your store. Only {offerLeft} spots left.', s: 'The offer: your Shopify store for five thousand five hundred pounds, a free call to plan GPA System, and GPA Assistant set up on your store. Spots are very limited.' } },
    custom:    { ar: { t: 'الموقع المخصوص بنبنيه من الصفر حوالين هوية البراند والعميل بتاعك، مع سكاشن بتبيع: أبسيل، عروض، وثقة. وبعد ما ينزل بنفضل معاك في التعديلات.' }, en: { t: 'A custom store is built from zero around your brand and customer, with sections that sell: upsells, offers and trust. We stay with you after launch for edits.' } },
    work:      { ar: { t: 'عملنا أكتر من 22 متجر، زي Driphouse وCaldo91 وYurcloset وAsoula وMeya. تقدر تشوفهم كلهم في قسم Selected work.', s: 'عملنا أكتر من اتنين وعشرين متجر، زي دريب هاوس وكالدو وانا وتسعين ويور كلوزيت وعسولة وميا. تقدر تشوفهم كلهم تحت.' }, en: { t: 'We built 22+ stores like Driphouse, Caldo91, Yurcloset, Asoula and Meya. See them all under Selected work.' } },
    time:      { ar: { t: 'الثيم الجاهز بنركّبه في أيام قليلة، والموقع المخصوص بياخد وقت أكتر حسب الحجم. في المكالمة بنديك ميعاد واضح.' }, en: { t: 'A ready theme goes live in a few days; custom stores take longer depending on scope. You get a clear date on the call.' } },
    book:      { ar: { t: 'تمام! هفتحلك فورم الحجز، دقيقتين وخلصنا ✨' }, en: { t: 'Great! Opening the booking form — two minutes and done ✨' } },
    wa:        { ar: { t: 'تقدر تكلمنا على الواتساب على طول: ' }, en: { t: 'Message us on WhatsApp: ' } },
    thanks:    { ar: { t: 'العفو! لو احتجت أي حاجة أنا هنا 💛' }, en: { t: 'Anytime! I am right here if you need me 💛' } },
    hello:     { ar: { t: 'أهلاً بيك! 👋' }, en: { t: 'Hey there! 👋' } },
    unknown:   { ar: { t: 'سؤال حلو! مش متأكدة من الإجابة دي، بس فريقنا هيرد عليك على الواتساب في دقايق.' }, en: { t: 'Good question! I am not sure about that one, but our team will answer you on WhatsApp in minutes.' } },
    langAr:    { ar: { t: 'تمام، هكلمك عربي 😊' }, en: { t: 'تمام، هكلمك عربي 😊' } },
    langEn:    { ar: { t: 'Sure, switching to English 😊' }, en: { t: 'Sure, switching to English 😊' } },
    idle1:     { ar: { t: 'محتاج مساعدة تختار ثيم؟ 👀' }, en: { t: 'Need help picking a theme? 👀' } },
    idle2:     { ar: { t: 'جرّبت ثيم Relic لايف؟ 🖤', s: 'جرّبت ثيم ريليك لايف؟' }, en: { t: 'Tried the Relic theme live? 🖤' } },
    idle3:     { ar: { t: 'فتحنا {offerLeft} أماكن جديدة بعرض {offerPrice} جنيه ✨', s: 'فتحنا سبع أماكن جديدة بعرض خاص' }, en: { t: 'We just opened {offerLeft} new spots at LE {offerPrice} ✨', s: 'We just opened seven new spots with a special offer' } },
    // store mode (GPA Assistant on a brand's store)
    st_hi:      { ar: { t: 'أهلاً! أنا {name}، لو محتاج مساعدة اضغط عليا' }, en: { t: "Hi! I'm {name} — tap me if you need help" } },
    st_greet1:  { ar: { t: 'أهلاً بيك في {brand}! أنا {name} 👋' }, en: { t: "Welcome to {brand}! I'm {name} 👋" } },
    st_greet2:  { ar: { t: 'تحب أساعدك تلاقي حاجة؟ قولّي بتدوّر على إيه، أو اختار من تحت.' }, en: { t: 'Want help finding something? Tell me what you are looking for, or pick below.' } },
    st_found:   { ar: { t: 'لقيتلك دول، أظن هيعجبوك 😍' }, en: { t: 'I found these — I think you will love them 😍' } },
    st_best:    { ar: { t: 'دول من أكتر الحاجات اللي الناس بتحبها عندنا ✨' }, en: { t: 'These are some of our customers\' favourites ✨' } },
    st_none:    { ar: { t: 'مش لاقية حاجة بالاسم ده، بس بص على دول كمان:' }, en: { t: "I couldn't find that exactly, but have a look at these:" } },
    st_added:   { ar: { t: 'ضفتهولك في الشنطة 🛍️ تحب تكمّل الطلب ولا تشوف حاجة تانية؟' }, en: { t: 'Added to your bag 🛍️ Ready to check out, or want to see more?' } },
    st_size:    { ar: { t: 'اختار المقاس الأول:' }, en: { t: 'Pick your size first:' } },
    st_ship:    { ar: { t: '{text}' }, en: { t: '{text}' } },
    st_track:   { ar: { t: 'تقدر تتابع طلبك من رسالة التأكيد اللي وصلتك، ولو محتاج حد يكلمك خدمة العملاء معاك على الواتساب:' }, en: { t: 'You can track your order from your confirmation message. Need a person? Customer care is on WhatsApp:' } },
    st_human:   { ar: { t: 'أكيد! كلّم فريقنا على الواتساب وهيردوا عليك بسرعة:' }, en: { t: 'Of course! Message our team on WhatsApp and they will reply fast:' } },
    st_wear:    { ar: { t: 'اللي أنا {wearing} ده {product} من {brand} 😍 تحب تشوفه؟' }, en: { t: "What I'm wearing is the {product} from {brand} 😍 Want to see it?" } },
    st_unknown: { ar: { t: 'سؤال حلو! مش متأكدة من الإجابة، بس فريقنا هيرد عليك على الواتساب حالًا.' }, en: { t: "Good question! I'm not sure, but our team will answer you on WhatsApp right away." } },
    st_idle1:   { ar: { t: 'محتاج مساعدة تختار مقاسك؟ 👀' }, en: { t: 'Need help picking your size? 👀' } },
    st_idle2:   { ar: { t: 'عندي اقتراحات حلوة ليك ✨' }, en: { t: 'I have some great picks for you ✨' } },
    st_idle3:   { ar: { t: 'أي سؤال عن الشحن أو الاستبدال؟ أنا هنا 💬' }, en: { t: 'Questions about shipping or exchanges? I am here 💬' } }
  };
  window.NOUR_LINES = LINES;
  if (window.__nourLinesOnly && !window.__nourRenderOnly) return;
  // V(key, vars) → { t: text to show, id: recorded clip id, lang }
  const V = (key, vars = {}, lang = LANG) => {
    const l = (LINES[key] || {})[lang] || (LINES[key] || {}).en || { t: key };
    const O = (window.SF_SPOTS || {}).offer || { price: 5500, left: 7 };
    const all = Object.assign({ name: lang === 'ar' ? (C.nameAr || C.name) : C.name, brand: C.brand, offerPrice: Number(O.price).toLocaleString('en-US'), offerLeft: O.left }, vars);
    let t = l.t.replace(/\{(\w+)\}/g, (_, k) => all[k] ?? '');
    if (/^boy/.test(C.character) && lang === 'ar') t = t.replace(/متأكدة/g, 'متأكد').replace(/لاقية/g, 'لاقي');
    return { t, id: key + '_' + lang + (/^boy/.test(C.character) ? '_m' : '') };
  };

  // ---------- styles ----------
  const css = `
  .nr{color-scheme:light;position:fixed;right:18px;bottom:0;z-index:2147483000;font:15px/1.5 system-ui,-apple-system,"Segoe UI",Tahoma,sans-serif;color:#1b1b1f}
  .nr *{box-sizing:border-box}
  .nr-stage{position:relative;width:150px;height:202px;pointer-events:none}
  .nr-char{position:absolute;bottom:0;right:0;width:136px;height:198px;pointer-events:auto;cursor:pointer;transition:right 2.4s linear;filter:drop-shadow(0 10px 10px rgba(0,0,0,.18))}
  .nr-char:focus-visible{outline:3px solid #ff6a3d;outline-offset:4px;border-radius:12px}
  .nr-char svg{width:100%;height:100%;overflow:visible}
  .nr-shadow{transform-origin:65px 184px;animation:nrShadow 3.2s ease-in-out infinite}
  .nr-body{transform-origin:65px 182px;animation:nrBreath 3.2s ease-in-out infinite}
  .nr-head{transform-origin:65px 92px;animation:nrNod 6s ease-in-out infinite}
  .nr-eye{transform-origin:center;transform-box:fill-box;animation:nrBlink 4.6s infinite}
  .nr-mouth-o{opacity:0}
  .nr.talk .nr-mouth-c{opacity:0}
  .nr.lips .nr-mouth-o{animation:none!important}
  .nr.talk .nr-mouth-o{opacity:1;transform-origin:center;transform-box:fill-box;animation:nrTalk .22s ease-in-out infinite alternate}
  .nr-armR-down,.nr-armR-chin,.nr-armR-wave{transition:opacity .2s}
  .nr-armR-chin,.nr-armR-wave{opacity:0}
  .nr.think .nr-armR-down,.nr.wave .nr-armR-down{opacity:0}
  .nr.think .nr-armR-chin{opacity:1}
  .nr.think .nr-head{animation:nrTilt 1.6s ease-in-out infinite alternate}
  .nr.wave .nr-armR-wave{opacity:1}
  .nr.wave .nr-hand-wave{transform-origin:93px 93px;animation:nrWave .35s ease-in-out infinite alternate}
  .nr.walk .nr-legL{transform-origin:59px 137px;animation:nrStep .45s ease-in-out infinite alternate}
  .nr.walk .nr-legR{transform-origin:71px 137px;animation:nrStep .45s ease-in-out infinite alternate-reverse}
  .nr.walk .nr-body{animation:nrBob .225s ease-in-out infinite alternate}
  .nr.walk .nr-armL{transform-origin:50px 99px;animation:nrSwing .45s ease-in-out infinite alternate}
  .nr.flip .nr-char svg{transform:scaleX(-1)}
  @keyframes nrBreath{50%{transform:translateY(-1.5px) scaleY(1.01)}}
  @keyframes nrShadow{50%{transform:scaleX(.94)}}
  @keyframes nrNod{0%,100%{transform:rotate(0)}30%{transform:rotate(-2deg)}60%{transform:rotate(1.5deg)}}
  @keyframes nrTilt{to{transform:rotate(-7deg) translateY(1px)}}
  @keyframes nrBlink{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.1)}}
  @keyframes nrTalk{from{transform:scaleY(.35)}to{transform:scaleY(1)}}
  @keyframes nrWave{from{transform:rotate(-14deg)}to{transform:rotate(16deg)}}
  @keyframes nrStep{from{transform:rotate(-13deg)}to{transform:rotate(13deg)}}
  @keyframes nrSwing{from{transform:rotate(12deg)}to{transform:rotate(-12deg)}}
  @keyframes nrBob{to{transform:translateY(-3px)}}
  .nr-bubble{position:absolute;right:116px;bottom:160px;width:min(280px,calc(100vw - 150px));background:#fff;border-radius:18px 18px 4px 18px;padding:12px 14px;box-shadow:0 12px 34px rgba(0,0,0,.18);opacity:0;transform:translateY(8px) scale(.96);transform-origin:bottom right;transition:.25s;pointer-events:none}
  .nr-bubble.on{opacity:1;transform:none;pointer-events:auto}
  .nr-panel.on~.nr-bubble{display:none}
  .nr-bubble[dir=rtl]{text-align:right}
  .nr-bubble b{display:block;font-size:12px;color:#ff6a3d;margin-bottom:2px}
  .nr-caret{display:inline-block;width:2px;height:1em;background:#1b1b1f;vertical-align:-2px;margin-inline-start:2px;animation:nrCaret .7s steps(1) infinite}
  @keyframes nrCaret{50%{opacity:0}}
  .nr-panel{position:absolute;right:0;bottom:202px;width:min(360px,calc(100vw - 24px));height:min(480px,calc(100vh - 250px));background:#fff;border-radius:22px;box-shadow:0 24px 60px rgba(0,0,0,.25);display:none;flex-direction:column;overflow:hidden}
  .nr-panel.on{display:flex}
  .nr-top{display:flex;align-items:center;gap:10px;padding:12px 14px;background:#3a0010;color:#f4e9dc}
  .nr-top .av{width:36px;height:36px;border-radius:50%;background:#f4e9dc;overflow:hidden;flex:none}
  .nr-top b{display:block;font-size:15px}.nr-top small{opacity:.75;font-size:12px}
  .nr-top .sp{flex:1}
  .nr-top button{background:transparent;border:0;color:inherit;width:36px;height:36px;border-radius:50%;cursor:pointer;font-size:18px}
  .nr-top button:hover{background:rgba(255,255,255,.12)}
  .nr-log{flex:1;overflow:auto;padding:14px;display:flex;flex-direction:column;gap:8px;background:#faf6f2}
  .nr-msg{max-width:85%;padding:9px 12px;border-radius:16px;white-space:pre-wrap;overflow-wrap:anywhere}
  .nr-msg.bot{background:#fff;align-self:flex-start;border-bottom-left-radius:4px;box-shadow:0 1px 2px rgba(0,0,0,.06)}
  .nr-msg.me{background:#3a0010;color:#f4e9dc;align-self:flex-end;border-bottom-right-radius:4px}
  .nr-msg[dir=rtl]{text-align:right}
  .nr-dots{align-self:flex-start;background:#fff;padding:10px 14px;border-radius:16px;display:flex;gap:4px}
  .nr-dots i{width:6px;height:6px;border-radius:50%;background:#bbb;animation:nrDot 1s infinite}
  .nr-dots i:nth-child(2){animation-delay:.15s}.nr-dots i:nth-child(3){animation-delay:.3s}
  @keyframes nrDot{50%{transform:translateY(-4px);background:#888}}
  .nr-credit{display:block;text-align:center;background:#fff;padding:2px 0 8px;font:500 10px/1.4 system-ui,sans-serif;letter-spacing:.05em;color:#8a8580;text-decoration:none}
  .nr-chips{display:flex;gap:6px;flex-wrap:wrap;padding:8px 12px 0;background:#fff}
  .nr-chips button{border:1.5px solid #e7d9d0;background:#fff;color:#1b1b1f;border-radius:20px;padding:7px 12px;font:inherit;font-size:13px;cursor:pointer;min-height:36px}
  .nr-chips button:hover{border-color:#ff6a3d}
  .nr-form{display:flex;gap:8px;padding:10px 12px 12px;background:#fff}
  .nr-form input{background:#fff;color:#1b1b1f;flex:1;border:1.5px solid #e7d9d0;border-radius:22px;padding:10px 14px;font:inherit;font-size:16px;min-height:44px;outline:0}
  .nr-form input:focus{border-color:#ff6a3d}
  .nr-form button{width:44px;height:44px;border-radius:50%;border:0;background:#ff6a3d;color:#2a0710;font-size:18px;cursor:pointer}
  .nr-cta{display:inline-block;margin-top:6px;background:#ff6a3d;color:#2a0710!important;border-radius:16px;padding:6px 12px;font-weight:700;text-decoration:none;cursor:pointer;border:0;font:inherit}
  @media (max-width:520px){.nr{right:6px}.nr-stage{width:116px;height:162px}.nr-char{width:110px;height:160px}.nr-bubble{right:90px;bottom:126px}.nr-panel{bottom:162px;right:0}}
  @media (prefers-reduced-motion:reduce){.nr *{animation:none!important;transition:none!important}}`;
  const st = document.createElement('style'); st.textContent = css + `
  /* chat style: a Chat button + a sheet (like Shopify's store chat) instead of the character */
  .nr.chat{right:18px;bottom:18px}
  .nr.chat .nr-stage,.nr.chat .nr-bubble{display:none!important}
  .nr-pill{display:none}
  .nr.chat{bottom:calc(16px + env(safe-area-inset-bottom,0px))}
  .nr.chat .nr-pill{display:inline-flex;align-items:center;gap:8px;background:#2f2f2f;color:#fff;border:0;border-radius:16px;padding:0 18px;height:48px;font:600 15px/1 system-ui,-apple-system,sans-serif;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.18)}
  .nr.chat .nr-pill svg{width:19px;height:19px}
  .nr-dim{display:none;position:fixed;inset:0;background:rgba(0,0,0,.38);z-index:-1;opacity:0;transition:opacity .25s}
  .nr.chat.open .nr-dim{display:block;opacity:1}
  .nr.chat .nr-panel.on~.nr-pill{display:none}
  .nr.chat .nr-panel{position:fixed;right:16px;bottom:16px;width:min(420px,calc(100vw - 16px));height:min(680px,calc(100vh - 32px));border-radius:26px;background:#eef0f0;box-shadow:0 24px 70px rgba(0,0,0,.28)}
  .nr.chat .nr-top{background:transparent;color:#1b1b1f;padding:14px 14px 4px}
  .nr.chat .nr-top .av{display:none}
  .nr.chat .nr-top button{background:#fff;color:#1b1b1f;width:44px;height:44px;box-shadow:0 2px 8px rgba(0,0,0,.08)}
  .nr.chat .nr-log{background:transparent;padding:10px 18px}
  .nr.chat .nr-msg.bot{background:transparent;box-shadow:none;padding:4px 0;font-size:16px}
  .nr.chat .nr-msg.me{background:#1b1b1f;color:#fff}
  .nr.chat .nr-chips{background:transparent;padding:8px 12px 0;flex-wrap:nowrap;overflow-x:auto}
  .nr.chat .nr-chips button{background:#fff;border:1px solid #dadcdc;white-space:nowrap;font-size:14px;min-height:42px;padding:0 16px}
  .nr.chat .nr-form{background:transparent;padding:10px 12px 12px}
  .nr.chat .nr-form input{border-radius:26px;border:1.5px solid #cfd2d2;background:#fff;min-height:52px;padding:0 18px;font-size:16px}
  .nr.chat .nr-credit{background:transparent}
  .nr.chat .nr-form button{background:#1b1b1f!important;color:#fff}
  @media (max-width:520px){.nr.chat{right:12px}.nr.chat .nr-panel{right:8px;left:8px;bottom:calc(8px + env(safe-area-inset-bottom,0px));width:auto;height:72vh;max-height:620px;border-radius:24px;animation:nrUp .28s ease-out}}
  @keyframes nrUp{from{transform:translateY(40px);opacity:0}to{transform:none;opacity:1}}
`; document.head.appendChild(st);

  // ---------- the character (SVG, drawn from the reference photo: light updo, black blazer, coral lips, gold earrings) ----------
  // ---------- characters: girl / boy, outfit presets, optional hijab (set from the GPA portal or NourConfig) ----------
  const OUTFITS = {
    navy:   { suit: '#212a40', suit2: '#2f3a58', suitd: '#151b2b', top: '#f4ede3', topd: '#ddd2c4', pants: '#212a40', label: 'Navy suit' },
    black:  { suit: '#1b1b1f', suit2: '#2c2c33', suitd: '#0e0e11', top: '#ffffff', topd: '#e2e2e2', pants: '#1b1b1f', label: 'Black suit' },
    beige:  { suit: '#c8ad8a', suit2: '#d9c2a2', suitd: '#a98e6c', top: '#ffffff', topd: '#ece6dc', pants: '#c8ad8a', label: 'Beige suit' },
    burgundy:{ suit: '#5c1428', suit2: '#7a1f38', suitd: '#3d0c1a', top: '#f6eee6', topd: '#e4d6c8', pants: '#2a1a20', label: 'Burgundy' },
    casual: { suit: '#4f74a8', suit2: '#6189bf', suitd: '#36547c', top: '#ffffff', topd: '#e6e6e6', pants: '#26374f', label: 'Denim casual' },
    olivehoodie: { suit: '#5b6b3c', suit2: '#6e7f4a', suitd: '#3f4b29', top: '#f2efe6', topd: '#d9d4c6', pants: '#1f2430', style: 'hoodie', label: 'Olive hoodie' },
    redtee: { suit: '#e5322d', suit2: '#f2554f', suitd: '#b7231f', top: '#ffffff', topd: '#e6e6e6', pants: '#2f3e5c', style: 'tee', graphic: true, label: 'Red oversized tee' }
  };
  const HIJABS = { sand: ['#d9c2a2', '#c4aa86'], rose: ['#e7b7b0', '#d39d95'], navy: ['#2c3756', '#1e2740'], black: ['#26262b', '#151518'], white: ['#f3efe9', '#ddd6cc'] };
  // styles: suit (blazer), tee, hoodie, shirt. Brands can dress the character in one of their products (o.wear) or pick their own colours (o.custom).
  const STYLES = ['suit', 'tee', 'hoodie', 'shirt'];
  const HEX = /^#[0-9a-f]{6}$/i;
  const shade = (h, p) => { const n = parseInt(h.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255; const f = v => Math.max(0, Math.min(255, Math.round(p < 0 ? v * (1 + p) : v + (255 - v) * p))); return '#' + [f(r), f(g), f(b)].map(x => x.toString(16).padStart(2, '0')).join(''); };
  const lum = h => { const n = parseInt(h.slice(1), 16); return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255; };
  const xmlEsc = s => String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  function outfitOf(o) {
    const src = o.wear && HEX.test(o.wear.color || '') ? o.wear : o.outfit === 'custom' && o.custom && HEX.test(o.custom.color || '') ? o.custom : null;
    if (!src) { const P = OUTFITS[o.outfit] || OUTFITS.navy; return Object.assign({ style: 'suit' }, P); }
    const c = src.color, style = STYLES.includes(src.style) ? src.style : 'tee';
    const top = HEX.test(src.top || '') ? src.top : '#ffffff';
    return { suit: c, suit2: shade(c, lum(c) < .3 ? .14 : -.1), suitd: shade(c, -.28), top, topd: shade(top, -.12), pants: HEX.test(src.pants || '') ? src.pants : '#2b3a55', tie: HEX.test(src.tie || '') ? src.tie : null, style, print: String(src.print || '').slice(0, 12), ink: lum(c) > .6 ? '#1b1b1f' : '#ffffff' };
  }
  function charSVG(o = {}, idp = 'nr') {
    const boy = o.character === 'boy', F = outfitOf(o), hj = !boy && o.hijab ? (HIJABS[o.hijabColor] || HIJABS.sand) : null;
    const SKIN = boy ? '#f3cfb4' : '#f8d7c0', SKIN2 = boy ? '#e2ad8c' : '#ecb99c', HAIR = boy ? '#5a3c28' : '#d2a46f', HAIR2 = boy ? '#3c271a' : '#a97a4c', HAIRL = boy ? '#7d5a40' : '#efcf9f', LIP = boy ? '#d9867a' : '#ec6b63', GOLD = '#e2b95b';
    const S = F.suit, S2 = F.suit2, SD = F.suitd, id = k => idp + k;
    const legs = `<g class="nr-legL"><path d="M54 136 h10.5 l-.6 37 h-9.2 z" fill="${F.pants}"/>${boy ? `<path d="M52.6 173 h11.4 q2.6 1.6 1 5.6 h-13.4 q-1.2-3 1-5.6z" fill="#2a1c14"/>` : `<path d="M53 173 h11 q3 3.4 -1 5.6 h-12.4 q-1.4-3 2.4-5.6z" fill="#101014"/><path d="M54.4 178.6 v3" stroke="#101014" stroke-width="1.8" stroke-linecap="round"/>`}</g>
    <g class="nr-legR"><path d="M65.5 136 h10.5 l-.3 37 h-9.4 z" fill="${F.pants}"/>${boy ? `<path d="M66 173 h11.4 q2.2 2.6 1 5.6 h-13.4 q-1.6-4 1-5.6z" fill="#2a1c14"/>` : `<path d="M66 173 h11 q3.8 2.6 2.4 5.6 h-12.4 q-4-2.2 -1-5.6z" fill="#101014"/><path d="M75.6 178.6 v3" stroke="#101014" stroke-width="1.8" stroke-linecap="round"/>`}</g>`;
    const body = `<path d="M49 96 Q65 90 81 96 L${boy ? '84 137 Q65 141 46 137' : '85 139 Q65 144 45 139'} Z" fill="url(#${id('Suit')})"/>`;
    const print = F.print ? `<text x="65" y="${F.style === 'hoodie' ? 113 : 116}" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="800" font-size="${F.print.length > 8 ? 3.6 : 4.6}" letter-spacing=".3" fill="${F.ink}">${xmlEsc(F.print)}</text>` : '';
    const tieC = F.tie || (o.outfit === 'black' ? '#7a1f38' : '#1b2238');
    let torso;
    if (F.style === 'suit') torso = `${body}
    <path d="M58.6 92 L65 113 L71.4 92 Q65 89 58.6 92 Z" fill="url(#${id('Skin')})"/>
    <path d="M59.6 ${boy ? 93 : 95.6} Q65 ${boy ? 96 : 100.6} 70.4 ${boy ? 93 : 95.6} L65 113 Z" fill="${F.top}"/><path d="M59.6 ${boy ? 93 : 95.6} l3 4.4 M70.4 ${boy ? 93 : 95.6} l-3 4.4" stroke="${F.topd}" stroke-width=".7"/>
    ${boy && o.outfit !== 'casual' ? `<path d="M65 96 l-2.2 2.6 1.4 12 0.8 1.6 0.8-1.6 1.4-12z" fill="${tieC}"/>` : ''}
    ${!boy && !hj ? `<path d="M60 93.5 Q65 101 70 93.5" stroke="${GOLD}" stroke-width=".7" fill="none"/><circle cx="65" cy="99.4" r="1.25" fill="${GOLD}"/>` : ''}
    <path d="M58.4 91.6 L50 97 L55.4 117 L65 126 L61 110 Z" fill="${S2}"/><path d="M71.6 91.6 L80 97 L74.6 117 L65 126 L69 110 Z" fill="${S2}"/>
    <circle cx="65" cy="128.6" r="1.9" fill="${SD}"/><path d="M50 131 h8 M72 131 h8" stroke="${SD}" stroke-width="1.1" stroke-linecap="round"/>`;
    else if (F.style === 'shirt') torso = `${body}
    <path d="M60.4 91.6 Q65 95 69.6 91.6 L65 99 Z" fill="url(#${id('Skin')})"/>
    <path d="M58.6 91.4 L65 99 L60.6 102.4 L56.6 94.6 Z" fill="${S2}"/><path d="M71.4 91.4 L65 99 L69.4 102.4 L73.4 94.6 Z" fill="${S2}"/>
    <path d="M65 99 V136" stroke="${SD}" stroke-width=".7"/><g fill="${SD}"><circle cx="66.6" cy="106" r=".8"/><circle cx="66.6" cy="114" r=".8"/><circle cx="66.6" cy="122" r=".8"/><circle cx="66.6" cy="130" r=".8"/></g>
    <path d="M52 104 h8 v6 h-8z" fill="none" stroke="${SD}" stroke-width=".6"/>${F.tie ? `<path d="M65 98 l-2.2 2.6 1.4 12 0.8 1.6 0.8-1.6 1.4-12z" fill="${F.tie}"/>` : ''}
    <path d="M45.6 136 Q65 141 84.4 136" stroke="${SD}" stroke-width="1" fill="none"/>`;
    else torso = `${body}
    ${F.style === 'hoodie' ? `<path d="M51 93.6 Q65 82 79 93.6 Q76 101 65 101.4 Q54 101 51 93.6 Z" fill="${S2}"/><path d="M55 94.6 Q65 99.4 75 94.6" stroke="${SD}" stroke-width="1" fill="none"/>` : ''}
    <path d="M59.6 92 Q65 ${F.style === 'hoodie' ? 97 : 98.4} 70.4 92 Q65 89.6 59.6 92 Z" fill="url(#${id('Skin')})"/>
    <path d="M59.2 92.2 Q65 ${F.style === 'hoodie' ? 97.6 : 99.4} 70.8 92.2" stroke="${SD}" stroke-width="1.3" fill="none"/>
    ${F.style === 'hoodie' ? `<path d="M62.4 98 v9 M67.6 98 v9" stroke="${F.top}" stroke-width=".9" stroke-linecap="round"/><path d="M54 121 h22 l-2.6 10 h-16.8 z" fill="${S2}" stroke="${SD}" stroke-width=".6"/>` : ''}
    ${!boy && !hj && F.style === 'tee' ? `<path d="M61 92.6 Q65 99 69 92.6" stroke="${GOLD}" stroke-width=".6" fill="none"/>` : ''}
    ${F.graphic && !F.print ? `<g transform="translate(52 102)"><rect x="0" y="0" width="9" height="7" rx="1" fill="#f4f2ee"/><path d="M1.6 2.4 h5.8 M1.6 4.6 h4" stroke="#1f2a44" stroke-width=".8"/><path d="M11 1 h14 l-2 6 h-12z" fill="#2f6fd6"/><path d="M13 4 h9" stroke="#f4f2ee" stroke-width=".9"/><circle cx="13" cy="18" r="7.4" fill="#2f6fd6"/><path d="M13 12.4 l1.6 3.6 3.9.3-3 2.5.9 3.8-3.4-2-3.4 2 .9-3.8-3-2.5 3.9-.3z" fill="#f4f2ee"/><path d="M20 12 l5-2 -1 4 4 1 -4 2 1 4 -5-2z" fill="#f5c542"/><rect x="1" y="10" width="5.6" height="4.4" rx="2" fill="#41b86b"/><path d="M2 26 h22" stroke="#1f2a44" stroke-width="1.2" stroke-dasharray="2 1.4"/></g>` : ''}
    ${print}
    <path d="M45.6 135.4 Q65 141 84.4 135.4" stroke="${SD}" stroke-width="1.2" fill="none"/>`;    const arms = `<g class="nr-armL"><path d="M50.5 99 Q43.5 113 44.6 126" stroke="${S}" stroke-width="8.5" stroke-linecap="round" fill="none"/>${''}<path d="M40.6 124.5 h8" stroke="${SD}" stroke-width="1"/><circle cx="44.8" cy="130" r="4.4" fill="${SKIN}"/></g>
    <g class="nr-armR-down"><path d="M79.5 99 Q86.5 113 85.4 126" stroke="${S}" stroke-width="8.5" stroke-linecap="round" fill="none"/><path d="M81.4 124.5 h8" stroke="${SD}" stroke-width="1"/><circle cx="85.2" cy="130" r="4.4" fill="${SKIN}"/></g>
    <g class="nr-armR-wave"><path d="M79.5 99 Q89 101 93 93" stroke="${S}" stroke-width="8.5" stroke-linecap="round" fill="none"/><g class="nr-hand-wave"><path d="M93 93 L96 79" stroke="${S}" stroke-width="8" stroke-linecap="round"/><path d="M91.6 81 h8.4" stroke="${SD}" stroke-width="1"/><circle cx="96.6" cy="74" r="4.8" fill="${SKIN}"/><path d="M93.4 70.4 l-1-3 M95.6 69.4 l-.4-3.4 M97.8 69.4 l.4-3.4 M99.8 70.6 l1.2-2.8" stroke="${SKIN}" stroke-width="2" stroke-linecap="round"/></g></g>`;
    const chin = `<g class="nr-armR-chin"><path d="M79.5 99 Q88 112 82 121" stroke="${S}" stroke-width="8.5" stroke-linecap="round" fill="none"/><path d="M82 121 Q75 106 71.6 94" stroke="${S}" stroke-width="8" stroke-linecap="round" fill="none"/><path d="M68 96.4 l7.6 -2" stroke="${SD}" stroke-width="1"/><ellipse cx="71" cy="89.6" rx="5.2" ry="4.4" fill="${SKIN}"/><path d="M66.6 88.6 q4-1.6 8.6-.4" stroke="${SKIN2}" stroke-width=".8" fill="none"/></g>`;
    const face = `<path d="M38.4 60 Q38.4 34 65 34 Q91.6 34 91.6 60 Q91.6 78 81 86 Q73.6 91 65 91 Q56.4 91 49 86 Q38.4 78 38.4 60 Z" fill="url(#${id('Skin')})"/>`;
    let back = '', front = '', ears = `<ellipse cx="38.6" cy="66" rx="3.4" ry="5" fill="${SKIN2}"/><ellipse cx="91.4" cy="66" rx="3.4" ry="5" fill="${SKIN2}"/>`;
    if (hj) {
      back = `<path d="M30 66 Q28 24 65 22 Q102 24 100 66 Q101 86 92 98 Q80 104 65 104 Q50 104 38 98 Q29 86 30 66 Z" fill="${hj[0]}"/>`;
      ears = '';
      front = `<path d="M37 62 Q37 30 65 29.6 Q93 30 93 62 Q93 46 84 39 Q75 33.6 65 33.6 Q55 33.6 46 39 Q37 46 37 62 Z" fill="${hj[1]}"/><path d="M37.6 64 Q36.6 84 49 92 Q57 97 65 97.4 Q73 97 81 92 Q93.4 84 92.4 64 Q93 88 80 96 Q72 100.6 65 100.6 Q58 100.6 50 96 Q37 88 37.6 64 Z" fill="${hj[1]}"/><path d="M44 36 q21-12 42 0" stroke="${hj[0]}" stroke-width="1.4" fill="none" opacity=".7"/>`;
    } else if (boy) {
      back = `<path d="M38 58 Q36 30 65 28 Q94 30 92 58 Q92 66 90 70 L40 70 Q38 66 38 58 Z" fill="${HAIR2}"/>`;
      front = `<path d="M38.4 58 Q37 31 62 28.6 Q86 27 91.6 50 Q90.6 56 90.4 60 Q86 44 76 41 Q70 46 60 44.6 Q50 43.6 44 48 Q40 53 39.6 62 Z" fill="url(#${id('Hair')})"/><path d="M48 33 q12-6 26-3 q-6 2 -8 6 q-8-4 -18-3z" fill="${HAIR}"/><path d="M52 36 q10-4 20-2 M58 31 q8-2 14 0" stroke="${HAIRL}" stroke-width="1" fill="none" stroke-linecap="round"/>`;
    } else {
      back = `<ellipse cx="65" cy="21" rx="13" ry="10" fill="url(#${id('Hair')})"/><path d="M56 20 q9-7 18 0 M58 16 q7-4 14 0" stroke="${HAIRL}" stroke-width="1" fill="none" stroke-linecap="round"/><path d="M36 62 Q34 28 65 27 Q96 28 94 62 Q95 76 89 84 L41 84 Q35 76 36 62 Z" fill="${HAIR2}"/>`;
      front = `<path d="M37.4 60 Q35 30 63 29 Q93 28 93 56 Q86 41 72 40.6 Q60 40.4 52 46 Q43 52 40.6 64 Z" fill="url(#${id('Hair')})"/><path d="M60.5 30.4 Q80 31.4 92.4 52 Q82 42.6 68 43 Q56.6 43.4 47 52 Q50 36 60.5 30.4 Z" fill="url(#${id('Hair')})"/><path d="M58 33 q14 0 26 11 M50 42 q7-6 16-6" stroke="${HAIRL}" stroke-width="1.1" fill="none" stroke-linecap="round"/><path d="M40.4 52 q-4.6 10 -1.6 19 q1.6 5 -.4 10" stroke="${HAIR}" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M89.6 52 q4.6 10 1.6 19 q-1.6 5 .4 10" stroke="${HAIR}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
    }
    const earrings = !boy && !hj ? `<circle cx="38.8" cy="72.4" r="1.6" fill="${GOLD}"/><ellipse cx="38.8" cy="76.4" rx="1.4" ry="2.3" fill="${GOLD}"/><circle cx="91.2" cy="72.4" r="1.6" fill="${GOLD}"/><ellipse cx="91.2" cy="76.4" rx="1.4" ry="2.3" fill="${GOLD}"/>` : '';
    const brows = boy ? `<path d="M47.6 55 q5-3 10.6-1.2 M71.8 53.8 q5.6-1.8 10.6 1.2" stroke="#4a3122" stroke-width="2.2" fill="none" stroke-linecap="round"/>` : `<path d="M48.6 55.4 q4.6-3 9.4-1 M72 54.4 q4.8-2 9.4 1" stroke="#9a7353" stroke-width="1.4" fill="none" stroke-linecap="round"/>`;
    const lashL = boy ? '' : ' M49 61.4 l-2 -1.6 M49.8 59.8 l-1.6 -2', lashR = boy ? '' : ' M81 61.4 l2 -1.6 M80.2 59.8 l1.6 -2';
    const eyes = `<g class="nr-eye"><ellipse cx="54" cy="64" rx="${boy ? 4.2 : 4.6}" ry="${boy ? 5 : 5.6}" fill="#3b2418"/><ellipse cx="54" cy="65" rx="3" ry="3.6" fill="#6e4528"/><circle cx="55.6" cy="62" r="1.6" fill="#fff"/><circle cx="52.6" cy="66.6" r=".8" fill="#fff"/><path d="M48.6 60.6 q5.4-4.6 10.4-.4${lashL}" stroke="#2a170e" stroke-width="1.2" fill="none" stroke-linecap="round"/></g>
      <g class="nr-eye"><ellipse cx="76" cy="64" rx="${boy ? 4.2 : 4.6}" ry="${boy ? 5 : 5.6}" fill="#3b2418"/><ellipse cx="76" cy="65" rx="3" ry="3.6" fill="#6e4528"/><circle cx="77.6" cy="62" r="1.6" fill="#fff"/><circle cx="74.6" cy="66.6" r=".8" fill="#fff"/><path d="M71 60.2 q5-4.2 10.4.4${lashR}" stroke="#2a170e" stroke-width="1.2" fill="none" stroke-linecap="round"/></g>`;
    const mouth = `<g class="nr-mouth-c">${boy ? `<path d="M59.6 76.6 q5.4 4.4 10.8 0" stroke="${'#b9675c'}" stroke-width="1.6" fill="none" stroke-linecap="round"/>` : `<path d="M59.6 76.4 q5.4 5.6 10.8 0 q-5.4 1.8 -10.8 0 z" fill="${LIP}"/><path d="M59.6 76.4 q2.6-1 5.4 0 q2.8-1 5.4 0" stroke="#d2504a" stroke-width=".8" fill="none"/>`}</g>
      <g class="nr-mouth-o"><ellipse cx="65" cy="78" rx="4" ry="3.3" fill="#7b2a2c" stroke="${LIP}" stroke-width="1.8"/><ellipse cx="65" cy="79.8" rx="2.2" ry="1.1" fill="#f08a86"/></g>`;
    return `<svg viewBox="0 0 130 190" aria-hidden="true" class="nr-c-${boy ? 'boy' : 'girl'}">
  <defs>
    <radialGradient id="${id('Skin')}" cx=".5" cy=".42" r=".62"><stop offset="0" stop-color="${boy ? '#f9dcc6' : '#fde3d0'}"/><stop offset="1" stop-color="${SKIN}"/></radialGradient>
    <linearGradient id="${id('Hair')}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${HAIRL}"/><stop offset=".5" stop-color="${HAIR}"/><stop offset="1" stop-color="${HAIR2}"/></linearGradient>
    <linearGradient id="${id('HairV')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${HAIR2}"/><stop offset=".6" stop-color="${HAIR}"/><stop offset="1" stop-color="${HAIR}"/></linearGradient>
    <linearGradient id="${id('Suit')}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${SD}"/><stop offset=".5" stop-color="${S}"/><stop offset="1" stop-color="${SD}"/></linearGradient>
  </defs>
  <ellipse class="nr-shadow" cx="65" cy="184" rx="24" ry="3.6" fill="rgba(0,0,0,.2)"/>
  <g class="nr-body">${''}${legs}${torso}${''}${arms}
    <g class="nr-head"><path d="M61 86 h8 v8 q-4 2.4 -8 0 z" fill="${SKIN2}"/>${back}${ears}${face}${earrings}${front}${brows}${eyes}
      <ellipse cx="47.4" cy="73.4" rx="${4.6}" ry="${2.8}" fill="${'#f59b92'}" opacity="${boy ? .28 : .5}"/><ellipse cx="82.6" cy="73.4" rx="${4.6}" ry="${2.8}" fill="${'#f59b92'}" opacity="${boy ? .28 : .5}"/>
      ${'<path d="M64.2 70.6 q.8 1.4 2 .2" stroke="#d99a7c" stroke-width="1" fill="none" stroke-linecap="round"/>'}${mouth}
    </g>${chin}
  </g></svg>`;
  }
  window.NourCharacter = { svg: charSVG, OUTFITS, HIJABS, STYLES, outfitOf };
  if (window.__nourRenderOnly) return;
  const LOOK = { character: C.character || 'girl', outfit: C.outfit || 'navy', hijab: !!C.hijab, hijabColor: C.hijabColor || 'sand', wear: C.wear || null, custom: C.custom || null };
  const svg = charSVG(LOOK, 'nr' + Math.random().toString(36).slice(2, 6));

  // ---------- DOM ----------
  const CHAT = C.style === 'chat';
  const root = document.createElement('div'); root.className = 'nr' + (CHAT ? ' chat' : '');
  root.innerHTML = `<div class="nr-panel" role="dialog" aria-label="${C.name} chat"><div class="nr-top"><span class="av">${charSVG(LOOK, 'nrav' + Math.random().toString(36).slice(2, 6)).replace('viewBox="0 0 130 190"', 'viewBox="33 24 64 64"')}</span><div><b>${C.name}</b><small class="nr-status"></small></div><span class="sp"></span><button class="nr-voice" aria-label="Voice on/off" title="Voice" hidden>🔊</button><button class="nr-lang" aria-label="Language" title="Language">EN</button><button class="nr-close" aria-label="Close">×</button></div><div class="nr-log" aria-live="polite"></div><div class="nr-chips"></div><form class="nr-form"><input aria-label="Message" autocomplete="off"><button aria-label="Send">➤</button></form>${C.mode === 'store' && !C.hideCredit ? '<a class="nr-credit" href="https://gpa-refund-site-production.up.railway.app/?utm_source=assistant" target="_blank" rel="noopener" dir="ltr">Powered by <b>GPA</b></a>' : ''}</div>
  <div class="nr-bubble"><b>${C.name}</b><span class="nr-btext"></span></div>
  <div class="nr-stage"><div class="nr-char" tabindex="0" role="button" aria-label="Chat with ${C.name}">${svg}</div></div><div class="nr-dim"></div><button class="nr-pill" type="button" aria-label="Chat"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M5 4h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-7l-5 4v-4H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/></svg><span class="nr-pilltx">Chat</span></button>`;
  const mount = () => document.body.appendChild(root);
  document.body ? mount() : document.addEventListener('DOMContentLoaded', mount);
  const $ = s => root.querySelector(s);
  const panel = $('.nr-panel'), log = $('.nr-log'), chips = $('.nr-chips'), bubble = $('.nr-bubble'), btext = $('.nr-btext'), ch = $('.nr-char'), input = $('.nr-form input');
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const setMood = (m, on = true) => root.classList.toggle(m, on);
  const sleep = ms => new Promise(r => setTimeout(r, ms));

  // ---------- voice: real recorded clips first, then optional natural TTS from the server; no robotic browser voice ----------
  const BASE = (C.api || '').replace(/\/api\/chat$/, '');
  let voiceOn = C.voice !== false, CLIPS = new Set(), TTS = false, actx = null, curAudio = null;
  fetch(BASE + '/api/voice').then(r => r.ok ? r.json() : {}).then(j => { CLIPS = new Set(j.clips || []); TTS = !!j.tts; $('.nr-voice').hidden = !CLIPS.size && !TTS; }).catch(() => { $('.nr-voice').hidden = true; });
  const mouthO = () => root.querySelector('.nr-char .nr-mouth-o');
  function lipSync(audio) {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      if (actx.state === 'suspended') actx.resume();
      const src = actx.createMediaElementSource(audio), an = actx.createAnalyser(); an.fftSize = 512;
      src.connect(an); an.connect(actx.destination);
      const buf = new Uint8Array(an.fftSize); root.classList.add('lips');
      const tick = () => { if (audio.paused || audio.ended) { root.classList.remove('lips'); return; } an.getByteTimeDomainData(buf); let sum = 0; for (const v of buf) sum += (v - 128) ** 2; const lvl = Math.min(1, Math.sqrt(sum / buf.length) / 28); const m = mouthO(); if (m) m.style.transform = `scaleY(${(0.15 + lvl * 0.95).toFixed(2)})`; requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    } catch (e) {}
  }
  function play(line, text) {
    if (!voiceOn) return null;
    let url = null;
    if (line && line.id && CLIPS.has(line.id)) url = BASE + '/voice/' + encodeURIComponent(line.id);
    else if (TTS && text) url = BASE + '/api/tts?lang=' + (isAr(text) ? 'ar' : 'en') + '&text=' + encodeURIComponent(text.replace(/[\u{1F300}-\u{1FAFF}☀-➿]/gu, '').slice(0, 450));
    if (!url) return null;
    return new Promise(res => {
      if (curAudio) { try { curAudio.pause(); } catch (e) {} }
      const a = new Audio(); a.preload = 'auto'; a.src = url; curAudio = a;
      a.onended = a.onerror = () => { root.classList.remove('lips'); res(); };
      a.onplay = () => lipSync(a);
      a.play().catch(() => res());
    });
  }
  $('.nr-voice').onclick = () => { voiceOn = !voiceOn; $('.nr-voice').textContent = voiceOn ? '🔊' : '🔇'; if (!voiceOn && curAudio) curAudio.pause(); };

  // ---------- story-style talking: type into bubble + log with mouth moving ----------
  let talking = Promise.resolve();
  function say(line, opts = {}) {
    const lineObj = typeof line === 'object' ? line : null, text = lineObj ? lineObj.t : line;
    talking = talking.then(async () => {
      const dir = isAr(text) ? 'rtl' : 'ltr';
      setMood('think', false); setMood('talk');
      bubble.setAttribute('dir', dir); bubble.classList.add('on');
      const m = document.createElement('div'); m.className = 'nr-msg bot'; m.dir = dir; log.appendChild(m);
      const voice = play(lineObj, text);
      const speed = Math.max(12, Math.min(32, 1600 / text.length));
      for (let i = 1; i <= text.length; i++) {
        const part = esc(text.slice(0, i));
        btext.innerHTML = part + '<span class="nr-caret"></span>'; m.innerHTML = part;
        log.scrollTop = log.scrollHeight;
        await sleep(/[.!?؟،,\n]/.test(text[i - 1]) ? speed * 6 : speed);
      }
      btext.innerHTML = esc(text);
      if (opts.html) { m.insertAdjacentHTML('beforeend', opts.html); }
      if (voice) await voice;
      setMood('talk', false);
      clearTimeout(say.hide); say.hide = setTimeout(() => { if (!panel.classList.contains('on')) bubble.classList.remove('on'); }, 6000);
    });
    return talking;
  }
  function me(text) { const m = document.createElement('div'); m.className = 'nr-msg me'; m.dir = isAr(text) ? 'rtl' : 'ltr'; m.textContent = text; log.appendChild(m); log.scrollTop = log.scrollHeight; }
  function setChips(list) { chips.innerHTML = list.map(c => `<button type="button">${esc(c)}</button>`).join(''); }
  async function thinking(ms = 700) { setMood('think'); const d = document.createElement('div'); d.className = 'nr-dots'; d.innerHTML = '<i></i><i></i><i></i>'; log.appendChild(d); log.scrollTop = log.scrollHeight; $('.nr-status').textContent = L('بتكتب…', 'typing…'); await sleep(ms); d.remove(); $('.nr-status').textContent = L('أونلاين', 'online'); }

  // ---------- brain: asks questions, remembers answers, answers SiteForge FAQs ----------
  const mem = { brand: '', platform: '', need: '', step: 'brand', history: [] };
  const KB = [
    { k: /(ثيم|ثيمات|تيم|theme|template|قالب)/i, a: () => V('themes'), chips: () => [L('أنهي ثيم يناسبني؟', 'Which theme fits me?'), L('عايز أجرب ثيم', 'Try a theme'), L('احجز', 'Book')] },
    { k: /(gpa system|جي بي ايه سيستم|سيستم|system)/i, a: () => V('gpaSystem'), chips: () => [L('احجز مكالمة GPA System', 'Book a GPA System call'), L('تطبيقات GPA', 'GPA apps')] },
    { k: /(gpa|استبدال|استرجاع|مرتجع|refund|exchange|confirm|تأكيد|loyalty|نقاط|ولاء|size|مقاس|profit|ربح)/i, a: () => V('gpa'), chips: () => [L('أبدأ تجربة 14 يوم', 'Start a 14-day trial'), L('أنهي تطبيق أبدأ بيه؟', 'Which app first?')] },
    { k: /(باكدج|باقة|بندل|bundle|package)/i, a: () => V('bundle') },
    { k: /(عرض|العرض|offer|5500|5,500|اماكن|أماكن|مكان)/i, a: () => V('offer'), chips: () => [L('احجز مكان', 'Book a spot'), L('GPA System', 'GPA System')] },
    { k: /(سعر|بكام|كام|اسعار|أسعار|تكلفة|price|cost|how much)/i, a: () => V('price'), chips: () => [L('احجز مكان', 'Book a spot'), L('العرض', 'The offer'), L('الثيمات', 'Themes')] },
    { k: /(custom|مخصوص|من الصفر|تصميم خاص|موقع خاص|unique)/i, a: () => V('custom'), chips: () => [L('احجز مكان', 'Book a spot'), L('شوف شغلنا', 'See our work')] },
    { k: /(شغل|بورتفوليو|اعمال|أعمال|عملاء|portfolio|work|clients|examples)/i, a: () => V('work'), go: '#work' },
    { k: /(مدة|وقت|امتى|إمتى|كام يوم|delivery|how long|timeline|days)/i, a: () => V('time') },
    { k: /(حجز|احجز|أحجز|book|booking|spot|مكالمة|call)/i, a: () => V('book'), book: true },
    { k: /(واتساب|واتس|تواصل|رقم|contact|whatsapp|phone)/i, a: () => V('wa'), wa: true },
    { k: /(شكرا|شكراً|ميرسي|thanks|thank you|thx)/i, a: () => V('thanks') },
    { k: /^(اهلا|أهلا|هاي|هلو|السلام|مرحبا|hi|hello|hey)\b/i, a: () => V('hello') }
  ];
  function suggestTheme() {
    const t = mem.platform === 'none' ? 'Forge Pro' : /lux|فخم|luxury/i.test(mem.need) ? 'SYVE' : /drop|دروب/i.test(mem.need) ? 'Forge Luxe' : 'Forge Pro';
    return t;
  }
  async function brain(text) {
    const t = text.trim();
    // guided questions first (she asks, remembers)
    if (mem.step === 'brand' && /(معنديش|مفيش|ماعنديش|لسه مش|no brand|don't have|dont have)/i.test(t)) {
      mem.step = 'need'; mem.platform = 'none';
      await say(V('nobrand'));
      return setChips([L('موقع جديد', 'A new store'), L('ثيم جاهز', 'A ready theme'), L('الأسعار', 'Prices')]);
    }
    if (mem.step === 'brand' && !KB.some(x => x.k.test(t) && !/^(اهلا|أهلا|هاي|هلو|hi|hello|hey)/i.test(t))) {
      mem.brand = t.replace(/^(اسمه|اسمها|اسم البراند|البراند|my brand is|it's|its|we are)\s*/i, '').slice(0, 40); mem.step = 'platform';
      await say(V('brandOk', { b: mem.brand }));
      return setChips([L('أيوه على Shopify', 'Yes, Shopify'), L('على انستجرام بس', 'Instagram only'), L('لسه هبدأ', 'Just starting')]);
    }
    if (mem.step === 'platform') {
      mem.platform = /shopify|شوبيفاي|أيوه|ايوه|yes/i.test(t) ? 'shopify' : /انستا|insta/i.test(t) ? 'insta' : 'none'; mem.step = 'need';
      await say(V(mem.platform === 'shopify' ? 'shopYes' : 'shopNo'));
      return setChips([L('موقع جديد', 'A new store'), L('ثيم جاهز', 'A ready theme'), L('تقليل المرتجعات', 'Fewer returns'), L('مبيعات أكتر', 'More sales')]);
    }
    if (mem.step === 'need') {
      mem.need = t; mem.step = 'free';
      if (/مرتجع|استبدال|return|refund|مقاس|size/i.test(t)) await say(V('recReturn', { b2: mem.brand || L('البراند', 'your brand') }));
      else if (/ثيم|جاهز|theme/i.test(t)) await say(V('recTheme', { theme: suggestTheme() }), { html: `<br><button class="nr-cta" data-go="#themes">${L('جرّب الثيمات', 'Try the themes')}</button>` });
      else await say(V('recCall', { b2: mem.brand || L('البراند', 'your brand') }));
      return setChips([L('احجز', 'Book'), L('الأسعار', 'Prices'), L('واتساب', 'WhatsApp')]);
    }
    // try AI on the server
    try {
      mem.history.push({ role: 'user', content: t });
      const r = await fetch(C.api, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: mem.history.slice(-12), memory: { brand: mem.brand, platform: mem.platform, need: mem.need }, lang: LANG }) });
      if (r.ok) { const j = await r.json(); if (j.reply) { mem.history.push({ role: 'assistant', content: j.reply }); await say(j.reply); if (j.action === 'book') C.onBook({ brand: mem.brand }); return setChips(j.chips || [L('احجز', 'Book'), L('الثيمات', 'Themes'), L('GPA', 'GPA')]); } }
    } catch (e) {}
    // built-in answers
    const hit = KB.find(x => x.k.test(t));
    if (hit) {
      await say(hit.a(), hit.wa ? { html: `<br><a class="nr-cta" href="https://wa.me/${C.whatsapp}" target="_blank" rel="noopener">WhatsApp ↗</a>` } : {});
      if (hit.book) setTimeout(() => C.onBook({ brand: mem.brand }), 600);
      if (hit.go) document.querySelector(hit.go)?.scrollIntoView({ behavior: 'smooth' });
      return setChips(hit.chips ? hit.chips() : [L('الثيمات', 'Themes'), L('تطبيقات GPA', 'GPA apps'), L('احجز', 'Book')]);
    }
    await say(V('unknown'), { html: `<br><a class="nr-cta" href="https://wa.me/${C.whatsapp}?text=${encodeURIComponent(t)}" target="_blank" rel="noopener">${L('اسأل على واتساب', 'Ask on WhatsApp')} ↗</a>` });
    setChips([L('الثيمات', 'Themes'), L('الأسعار', 'Prices'), L('احجز', 'Book')]);
  }
  // ---------- store mode: GPA Assistant on a brand's Shopify store ----------
  const STORE = C.mode === 'store';
  const HUB = (C.hub || '').replace(/\/$/, '');
  function hubEvent(type, data = {}) { if (!HUB || !C.key) return; try { const b = JSON.stringify(Object.assign({ key: C.key, type }, data)); navigator.sendBeacon ? navigator.sendBeacon(HUB + '/hub/event', new Blob([b], { type: 'text/plain' })) : fetch(HUB + '/hub/event', { method: 'POST', body: b, keepalive: true }); } catch (e) {} }
  let PRODUCTS = null;
  async function products() {
    if (PRODUCTS) return PRODUCTS;
    try { const c = JSON.parse(sessionStorage.getItem('gpaCat') || 'null'); if (c && Date.now() - c.at < 30 * 60e3) return (PRODUCTS = c.list); } catch (e) {}
    // the whole store, page by page (Shopify gives 250 a page)
    let all = []; try { for (let pg = 1; pg <= 8; pg++) { const j = await (await fetch('/products.json?limit=250&page=' + pg)).json(); const L = j.products || []; all = all.concat(L); if (L.length < 250) break; } } catch (e) {}
    PRODUCTS = all.filter(p => p.variants && p.variants.some(v => v.available !== false)).map(p => ({ id: p.id, handle: p.handle, title: p.title, product_type: p.product_type, vendor: p.vendor, tags: p.tags, images: (p.images || []).slice(0, 1).map(i => ({ src: i.src })), options: p.options, variants: (p.variants || []).map(v => ({ id: v.id, title: v.title, price: v.price, compare_at_price: v.compare_at_price, available: v.available, option1: v.option1, option2: v.option2, option3: v.option3 })) }));
    try { sessionStorage.setItem('gpaCat', JSON.stringify({ at: Date.now(), list: PRODUCTS })); } catch (e) {}
    return PRODUCTS;
  }
  const norm = x => String(x || '').toLowerCase().replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');
  const AR_EN = { 'هودي': 'hoodie', 'تيشيرت': 'tee t-shirt shirt', 'بنطلون': 'pants trousers', 'جينز': 'jeans denim', 'جاكيت': 'jacket', 'شنطه': 'bag tote', 'كاب': 'cap hat', 'فستان': 'dress', 'شورت': 'shorts', 'قميص': 'shirt', 'سويت': 'sweatshirt crewneck', 'جزمه': 'shoes sneakers', 'برفان': 'perfume parfum', 'عطر': 'perfume parfum' };

  const money = v => (C.currency || 'LE') + ' ' + Number(v).toLocaleString('en-US', { maximumFractionDigits: 2 });
  function cards(list) {
    list = uniq(list);
    return '<div style="display:grid;gap:8px;margin-top:8px">' + list.map(p => { const v = p.variants.find(x => x.available !== false) || p.variants[0], img = (p.images && p.images[0] && p.images[0].src) || ''; const multi = p.variants.filter(x => x.available !== false).length > 1;
      return `<div style="display:flex;gap:10px;align-items:center;background:#faf6f2;border-radius:12px;padding:8px"><img src="${esc(img)}" alt="" style="width:56px;height:56px;object-fit:cover;border-radius:8px;background:#eee"><div style="flex:1;min-width:0"><a href="/products/${esc(p.handle)}" style="color:inherit;font-weight:700;font-size:13px;display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(p.title)}</a><span style="font-size:13px">${esc(money(v.price))}</span></div><button class="nr-cta" style="margin:0" data-pick="${esc(p.handle)}" data-multi="${multi ? 1 : ''}">${L('أضف', 'Add')}</button></div>`; }).join('') + '</div>';
  }
  async function addToCart(variantId, title, price) {
    try {
      const r = await fetch('/cart/add.js', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ items: [{ id: Number(variantId), quantity: 1, properties: { _gpa_assistant: '1' } }] }) });
      if (!r.ok) throw new Error('add');
      await fetch('/cart/update.js', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ attributes: { gpa_assistant: C.key || '1' } }) });
      hubEvent('assistant_add', { amount: Number(price) || 0, ref: String(variantId) + '-' + Date.now(), meta: { title } });
      try { document.dispatchEvent(new CustomEvent('cart:refresh')); } catch (e) {}
      await say(V('st_added'), { html: `<br><a class="nr-cta" href="/checkout" data-checkout="1">${L('كمّل الطلب', 'Check out')}</a>` });
      setChips([L('اقترحلي حاجة تانية', 'Show me more'), L('الشحن والتوصيل', 'Shipping'), L('المقاسات', 'Sizes')]);
    } catch (e) { await say(V('st_unknown'), { html: `<br><a class="nr-cta" href="/products/${''}" style="display:none"></a>` }); }
  }
  log.addEventListener('click', async e => {
    const pk = e.target.closest('[data-pick]'); if (pk) {
      const p = (await products()).find(x => x.handle === pk.dataset.pick); if (!p) return;
      const av = p.variants.filter(v => v.available !== false);
      if (av.length === 1) return addToCart(av[0].id, p.title, av[0].price);
      await say(V('st_size'), { html: '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">' + av.slice(0, 12).map(v => `<button class="nr-cta" style="margin:0" data-var="${v.id}" data-title="${esc(p.title)}" data-price="${v.price}">${esc(v.title)}</button>`).join('') + '</div>' });
      return;
    }
    const vb = e.target.closest('[data-var]'); if (vb) return addToCart(vb.dataset.var, vb.dataset.title, vb.dataset.price);
    if (e.target.closest('[data-checkout]')) hubEvent('assistant_checkout');
  });
  const FAQ = Object.assign({}, C.faq || {});
  const waLink = (t = '') => `<br><a class="nr-cta" href="https://wa.me/${esc(C.whatsapp)}${t ? '?text=' + encodeURIComponent(t) : ''}" target="_blank" rel="noopener">WhatsApp ↗</a>`;
  // ---------- what the store itself says (its policies, FAQ page, announcement bar) — read once per visit ----------
  let KNOW = null;
  const txtOf = html => { try { const d = new DOMParser().parseFromString(html, 'text/html'); d.querySelectorAll('script,style,nav,header,footer,form,h1,h2,h3,title').forEach(x => x.remove()); d.querySelectorAll('p,li,div,br').forEach(x => x.append(' ')); const m = d.querySelector('.shopify-policy__body, main, #MainContent, .rte') || d.body; return (m.innerText || m.textContent || '').replace(/\s+\n/g, '\n').replace(/[ \t]+/g, ' ').trim(); } catch (e) { return ''; } };
  const firstBits = (x, n = 2) => String(x || '').split(/(?<=[.!؟?])\s+|\n+/).map(y => y.trim()).filter(y => y.length > 20 && !/^(shipping|refund|return)\s*policy$/i.test(y)).slice(0, n).join(' ').slice(0, 320);
  async function know() {
    if (KNOW) return KNOW;
    try { const c = sessionStorage.getItem('gpaKnow'); if (c) return (KNOW = JSON.parse(c)); } catch (e) {}
    const get = u => fetch(u, { credentials: 'same-origin' }).then(r => r.ok ? r.text() : '').then(txtOf).catch(() => '');
    const [ship, refund, faq] = await Promise.all([get('/policies/shipping-policy'), get('/policies/refund-policy'), get('/pages/faq')]);
    const page = (document.body.innerText || '').slice(0, 6000), all = [page, ship, faq].join('\n');
    const free = all.match(/free shipping[^.\n]{0,40}?(\d[\d,.]*)/i) || all.match(/شحن مجاني[^.\n]{0,30}?(\d[\d,.]*)/);
    KNOW = { ship: firstBits(ship), refund: firstBits(refund), faq: faq.slice(0, 2500), cod: /cash on delivery|\bcod\b|الدفع عند الاستلام|كاش عند الاستلام/i.test(all), egypt: /egypt|مصر|محافظ/i.test(all), free: free ? free[1] : '', cards: /visa|mastercard|credit card|فيزا/i.test(all), instapay: /instapay|انستاباي/i.test(all) };
    try { sessionStorage.setItem('gpaKnow', JSON.stringify(KNOW)); } catch (e) {}
    return KNOW;
  }
  // answer from the store's FAQ page: the paragraph that shares the most words with the question
  function faqLine(q, faq) { const ws = norm(q).split(/\s+/).filter(w => w.length > 2); if (!faq || !ws.length) return ''; let best = '', sc = 0; faq.split(/\n+/).forEach(par => { const n = norm(par), k = ws.filter(w => n.includes(w)).length; if (k > sc && par.length > 25) { sc = k; best = par; } }); return sc >= 2 ? best.slice(0, 320) : ''; }

  // ---------- smarter product search: Shopify's own store search + collections + local matching ----------
  Object.assign(AR_EN, { 'ميسي': 'messi', 'رونالدو': 'ronaldo cr7', 'كريستيانو': 'cristiano ronaldo cr7', 'صلاح': 'salah', 'الاهلي': 'ahly', 'الزمالك': 'zamalek', 'برشلونه': 'barcelona barca', 'ريال': 'real madrid', 'ليفربول': 'liverpool', 'علم': 'flag', 'اعلام': 'flags flag', 'فريم': 'frame framed', 'برواز': 'frame framed', 'بوستر': 'poster', 'صوره': 'poster print', 'كوره': 'football', 'فوتبول': 'football', 'افلام': 'movies movie', 'فيلم': 'movie', 'مسلسلات': 'tv series', 'راب': 'rap', 'شوز': 'shoes sneakers', 'سنيكرز': 'sneakers', 'ساعه': 'watch', 'نضاره': 'sunglasses glasses', 'شراب': 'socks', 'بيجامه': 'pajama', 'جيبه': 'skirt', 'بلوزه': 'blouse top', 'توب': 'top', 'اسود': 'black', 'ابيض': 'white', 'احمر': 'red', 'ازرق': 'blue', 'اخضر': 'green', 'رمادي': 'grey gray', 'بيج': 'beige', 'وردي': 'pink', 'بينك': 'pink' });
  const STOP = new Set(['عايز', 'عاوز', 'عايزه', 'محتاج', 'ممكن', 'في', 'عندكم', 'عندكو', 'حاجه', 'حاجة', 'اللي', 'ده', 'دي', 'من', 'على', 'عن', 'و', 'ايه', 'فين', 'هل', 'لو', 'بس', 'want', 'need', 'the', 'a', 'an', 'do', 'you', 'have', 'any', 'show', 'me', 'for', 'some', 'i', 'please', 'لون', 'color']);
  const uniq = list => { const seen = new Set(); return list.filter(p => p && !seen.has(p.handle) && seen.add(p.handle)); };
  let COLS = null;
  async function collections() { if (COLS) return COLS; try { COLS = ((await (await fetch('/collections.json?limit=250')).json()).collections || []).filter(c => c.products_count !== 0); } catch (e) { COLS = []; } return COLS; }
  async function search(q, opt = {}) {
    const list = await products(), byH = h => list.find(p => p.handle === h);
    const words = norm(q).replace(/[^\p{L}\p{N}\s-]/gu, ' ').split(/\s+/).filter(w => w.length > 1 && !STOP.has(w));
    const terms = [...new Set(words.flatMap(w => [w, ...(AR_EN[w] || '').split(' ')]).filter(Boolean))];
    let out = [], sugg = new Set();
    // 1) Shopify predictive search (handles typos, variants, tags the way the store's own search does)
    const enQ = terms.filter(x => /[a-z0-9]/.test(x)).join(' ') || terms.join(' ');
    if (enQ) { try { const r = await fetch('/search/suggest.json?q=' + encodeURIComponent(enQ) + '&resources[type]=product&resources[limit]=6'); const j = await r.json(); out = ((j.resources && j.resources.results && j.resources.results.products) || []).map(x => byH(x.handle)).filter(Boolean); out.forEach(p => sugg.add(p.handle)); } catch (e) {} }
    // 2) a collection whose name matches (e.g. "frames", "football") → its products
    if (out.length < 3 && terms.length) { const c = (await collections()).find(c => terms.some(t => t.length > 2 && norm(c.title).includes(t))); if (c) { try { const j = await (await fetch('/collections/' + c.handle + '/products.json?limit=12')).json(); out = out.concat((j.products || []).map(p => byH(p.handle) || p)); } catch (e) {} } }
    // 3) local scoring: title counts double, every word must hit somewhere for a full match
    if (terms.length) { const sc = p => { const t = norm(p.title), h = norm([p.product_type, p.vendor, (p.tags || []).join(' '), (p.variants || []).map(v => v.title).join(' ')].join(' ')); return terms.reduce((n, w) => n + (t.includes(w) ? 3 : h.includes(w) ? 1 : 0), 0) + (sugg.has(p.handle) ? 1 : 0); }; out = uniq(out.concat(list)).map(p => [p, sc(p)]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]).map(x => x[0]); }
    if (!terms.length) out = list.slice();
    out = uniq(out).filter(p => p.variants && p.variants.some(v => v.available !== false));
    const pr = p => Math.min(...p.variants.filter(v => v.available !== false).map(v => Number(v.price) || 0));
    const pool = out;
    if (opt.max) out = out.filter(p => pr(p) <= opt.max); if (opt.min) out = out.filter(p => pr(p) >= opt.min);
    if (!out.length && (opt.min || opt.max) && opt.near) { out = pool.slice().sort((a, b) => Math.abs(pr(a) - opt.near) - Math.abs(pr(b) - opt.near)).slice(0, opt.n || 3); if (out.length) opt.closest = true; } // nothing in range → the closest prices
    if (opt.sort === 'near' && opt.near) out.sort((a, b) => Math.abs(pr(a) - opt.near) - Math.abs(pr(b) - opt.near));
    if (opt.sort === 'low') out.sort((a, b) => pr(a) - pr(b)); if (opt.sort === 'high') out.sort((a, b) => pr(b) - pr(a));
    return out.slice(0, opt.n || 3);
  }
  let LAST = [];
  async function storeBrain(t) {
    hubEvent('assistant_message'); const K = await know(), n = norm(t);
    const chipsAfter = (...x) => setChips(x.length ? x : [L('اقترحلي حاجة', 'Recommend something'), L('الشحن والتوصيل', 'Shipping'), L('الاستبدال', 'Exchanges')]);
    if (C.wear && C.wear.handle && /(لابس|لبسك|اللبس ده|التيشيرت ده|الهودي ده|القميص ده|wearing|your outfit|that (tee|hoodie|shirt))/i.test(t)) { hubEvent('assistant_wear'); const p = (await products()).find(x => x.handle === C.wear.handle); await say(V('st_wear', { product: C.wear.title || (p && p.title) || '', wearing: /^boy/.test(C.character) ? 'لابسه' : 'لابساه' }), p ? { html: cards([p]) } : {}); return chipsAfter(); }
    // greetings / thanks
    if (/^(هاي|هلو|اهلا|ازيك|السلام|سلام|صباح|مساء|hi|hey|hello|yo)\b/i.test(n) && n.split(/\s+/).length <= 4) { await say(L('أهلاً بيك 👋 تحب أساعدك تلاقي حاجة؟ قولّي بتدوّر على إيه، أو اسأل عن الشحن والاستبدال والمقاسات.', "Hey 👋 Looking for something? Tell me what, or ask about shipping, exchanges or sizes.")); return chipsAfter(); }
    if (/(شكرا|متشكر|تسلم|ميرسي|thank|thx)/i.test(n)) { await say(L('العفو 🤍 لو محتاج أي حاجة أنا هنا.', 'Anytime 🤍 I\'m here if you need anything.')); return; }
    // shipping
    if (/(شحن|شحنه|توصيل|بيوصل|يوصل|هيوصل|delivery|deliver|shipping|ship)/i.test(n)) {
      const bits = [FAQ.shipping || faqLine(t, K.faq) || K.ship].filter(Boolean);
      if (!bits.length) { if (K.cod) bits.push(L('بنوصّل لكل محافظات مصر، والدفع كاش عند الاستلام.', 'We deliver all over Egypt, cash on delivery.')); if (K.free) bits.push(L(`والشحن مجاني للطلبات فوق ${K.free}.`, `Free shipping over ${K.free}.`)); }
      if (bits.length) { await say((LANG === 'ar' && !isAr(bits[0]) ? 'من سياسة الشحن عندنا: ' : '') + bits.join(' ')); return chipsAfter(L('الدفع', 'Payment'), L('الاستبدال', 'Exchanges'), L('اقترحلي حاجة', 'Recommend something')); }
      await say(L('مواعيد وأسعار الشحن بيأكدها فريقنا على الواتساب حسب محافظتك 👇', 'Our team confirms delivery time and fees for your area on WhatsApp 👇'), { html: waLink(L('عايز أعرف الشحن لمحافظتي', 'Shipping to my area?')) }); return;
    }
    // exchanges / returns
    if (/(استبدال|استبدل|بدل|استرجاع|استرجع|ارجع|ارجاع|رجوع|رجع|اغير|تغيير|exchange|return|refund|swap)/i.test(n)) {
      const txt = FAQ.returns || faqLine(t, K.faq) || K.refund || L('تقدر تطلب استبدال أو استرجاع من الصفحة دي في دقيقتين:', 'You can request an exchange or return here in two minutes:');
      await say(txt, C.refundUrl ? { html: `<br><a class="nr-cta" href="${esc(C.refundUrl)}">${L('طلب استبدال / استرجاع', 'Exchange / return')}</a>` } : { html: waLink(L('عايز أستبدل', 'I want an exchange')) }); return chipsAfter(L('المقاسات', 'Sizes'), L('الشحن والتوصيل', 'Shipping'));
    }
    // sizes
    if (/(مقاس|مقاسات|مقاسي|size|sizes|sizing|fit|طولي|وزني)/i.test(n)) {
      const onProduct = /\/products\//.test(location.pathname), gs = document.querySelector('.gpa-size, [data-gpa-size], #gpa-size');
      const txt = FAQ.sizes || faqLine(t, K.faq) || (gs ? L('في المنتج ده اكتب طولك ووزنك في «اعرف مقاسك» تحت، ويطلعلك مقاسك بالظبط 👇', 'On this product, enter your height and weight in «Find your size» and it shows your exact size 👇') : onProduct ? L('لو بين مقاسين خد الأكبر. ولو عايز تتأكد ابعتلنا طولك ووزنك على الواتساب ونقولك.', 'Between two sizes? Go up one. Or send your height and weight on WhatsApp and we\'ll tell you.') : L('ابعتلي اسم المنتج أو افتحه، وأقولك المقاسات المتاحة.', 'Tell me the product (or open it) and I\'ll show the sizes in stock.'));
      if (gs) gs.scrollIntoView({ behavior: 'smooth', block: 'center' });
      await say(txt, !FAQ.sizes && !gs && onProduct ? { html: waLink(L('عايز أعرف مقاسي', 'Help me with my size')) } : {}); return chipsAfter(L('اقترحلي حاجة', 'Recommend something'), L('الشحن والتوصيل', 'Shipping'));
    }
    // payment
    if (/(دفع|ادفع|كاش|فيزا|انستاباي|فودافون|محفظه|payment|pay|cash|card|visa|instapay|cod)/i.test(n)) {
      let txt = FAQ.payment || faqLine(t, K.faq);
      if (!txt) { const w = []; if (K.cod) w.push(L('كاش عند الاستلام', 'cash on delivery')); if (K.cards) w.push(L('فيزا / ماستركارد', 'Visa / Mastercard')); if (K.instapay) w.push('InstaPay'); txt = w.length ? L('تقدر تدفع: ', 'You can pay: ') + w.join(L('، ', ', ')) + '.' : L('طرق الدفع بتظهرلك في صفحة الدفع قبل ما تأكد الطلب.', 'All payment options show at checkout before you confirm.'); }
      await say(txt); return chipsAfter(L('الشحن والتوصيل', 'Shipping'), L('اقترحلي حاجة', 'Recommend something'));
    }
    if (/(طلبي|اوردري|الاوردر بتاعي|تتبع|اتتبع|وصل فين|track|my order|where is)/i.test(n)) { await say(V('st_track'), { html: waLink(L('عايز أتابع طلبي', 'I want to track my order')) }); return; }
    if (/(خدمه|حد يكلمني|اكلم حد|كلمني|human|agent|person|support|واتساب|whatsapp|رقم)/i.test(n)) { await say(V('st_human'), { html: waLink() }); return; }
    // products: price filters, cheapest, "show me more", recommendations
    const nd = n.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/(\d),(\d{3})/g, '$1$2').replace(/(\d+(?:\.\d+)?)\s*(?:k|الف|ألف)\b/g, (x, v) => String(Math.round(parseFloat(v) * 1000)));
    const num = re => { const m = nd.match(re); return m ? Number(m[1]) : 0; };
    const btw = nd.match(/(?:من|between|from)\s*(\d{2,6})\s*(?:ل|لـ|الى|إلى|لحد|to|and|-|و)\s*(\d{2,6})/);
    let lo = 0, hi = num(/(?:تحت|اقل من|مش اكتر من|لحد|under|below|less than|max|up to)\s*(\d{2,6})/), cheap = /(ارخص|رخيص|cheap|cheapest|lowest)/.test(n), pricey = /(اغلى|premium|expensive)/.test(n);
    const over = num(/(?:فوق|اكتر من|اعلى من|above|over|more than|min)\s*(\d{2,6})/); if (over) lo = over;
    const near = num(/(?:في حدود|فى حدود|حدود|حوالي|حوالى|تقريبا|around|about|approx|range|budget|ميزانيتي|ميزانيه|بـ|ب|with|for)\s*(\d{2,6})/) || ((!hi && !lo && !btw) ? num(/\b(\d{3,6})\b/) : 0);
    if (btw) { lo = Math.min(+btw[1], +btw[2]); hi = Math.max(+btw[1], +btw[2]); } else if (near && !hi && !lo) { lo = Math.round(near * 0.8); hi = Math.round(near * 1.2); }
    const max = hi ? String(hi) : '';
    if (/(اقترحلي حاجه تانيه|حاجه تانيه|كمان|more|another)/.test(n) && LAST.length) { const rest = (await products()).filter(p => !LAST.includes(p.handle)); const list = uniq(rest).slice(0, 3); LAST = LAST.concat(list.map(p => p.handle)); if (list.length) { await say(L('ودول كمان:', 'And these:'), { html: cards(list) }); return chipsAfter(L('اقترحلي حاجة تانية', 'Show me more'), L('المقاسات', 'Sizes')); } }
    const tq = t.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/(?:في حدود|فى حدود|حدود|حوالي|حوالى|تقريبا|around|about|approx|range|budget|ميزانيتي|ميزانيه|تحت|اقل من|أقل من|مش اكتر من|لحد|فوق|اكتر من|أكتر من|اعلى من|above|over|more than|under|below|less than|max|min|up to|between|from|من|بـ|ب)?\s*\d[\d,.]*\s*(?:k|الف|ألف)?\s*(?:(?:ل|لـ|الى|إلى|to|and|-|و)\s*\d[\d,.]*)?\s*(?:جنيه|جنية|ج\.?م|le|egp|pounds?)?/gi, ' ').replace(/(ارخص|أرخص|رخيص|cheapest|cheap|lowest|اغلى|أغلى|expensive|premium)/gi, ' ').replace(/(حاجه|حاجة|حاجات|منتج|منتجات|عندكم|عندكو|something|anything|products?)/gi, ' ');
    const so = { max: hi, min: lo, sort: cheap ? 'low' : pricey ? 'high' : (lo || hi) ? 'near' : '', near: near || (lo && hi ? (lo + hi) / 2 : 0), n: (lo || hi) ? 4 : 3 };
    const found = await search(tq, so);
    const priceAsk = !!(lo || hi);
    if (found.length && (tq.trim() || cheap || priceAsk)) { LAST = found.map(p => p.handle); const rng = lo && hi ? (near ? L(`دول في حدود ${near.toLocaleString('en-US')}:`, `Around ${near.toLocaleString('en-US')}:`) : L(`دول من ${lo.toLocaleString('en-US')} لـ ${hi.toLocaleString('en-US')}:`, `Between ${lo.toLocaleString('en-US')} and ${hi.toLocaleString('en-US')}:`)) : hi ? L(`دول تحت ${hi.toLocaleString('en-US')}:`, `Under ${hi.toLocaleString('en-US')}:`) : lo ? L(`دول فوق ${lo.toLocaleString('en-US')}:`, `Over ${lo.toLocaleString('en-US')}:`) : ''; await say(so.closest ? L('مفيش حاجة في الرينج ده بالظبط، بس دول أقرب حاجات ليه:', 'Nothing exactly in that range — these are the closest:') : cheap ? L('أرخص حاجات عندنا:', 'Our most affordable:') : rng || V('st_found').t, { html: cards(found) }); return chipsAfter(L('اقترحلي حاجة تانية', 'Show me more'), L('المقاسات', 'Sizes'), L('الشحن والتوصيل', 'Shipping')); }
    if (/(اقترح|اقتراح|ترشح|رشح|best|recommend|suggest|show me|عندكم ايه|عندكو ايه|الجديد|new|trending|اكتر حاجه)/i.test(n) || cheap || max) { const list = (await search('', { n: 3, max: max ? Number(max) : 0, sort: cheap ? 'low' : '' })); const pick = list.length ? list : (await products()).slice(0, 3); LAST = pick.map(p => p.handle); await say(V('st_best'), { html: cards(pick) }); return chipsAfter(L('اقترحلي حاجة تانية', 'Show me more'), L('الشحن والتوصيل', 'Shipping')); }
    // AI (if the brand turned it on), with what the store says as context
    if (HUB && C.ai) {
      try { mem.history.push({ role: 'user', content: t }); const r = await fetch(HUB + '/hub/api/assistant-chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ key: C.key, messages: mem.history.slice(-10), lang: LANG, store: { ship: K.ship, refund: K.refund, cod: K.cod, page: location.pathname } }) }); if (r.ok) { const j = await r.json(); if (j.reply) { mem.history.push({ role: 'assistant', content: j.reply }); await say(j.reply); return chipsAfter(); } } } catch (e) {}
    }
    // honest: didn't find it → the store's categories + a person
    const cols = (await collections()).slice(0, 4).map(c => c.title);
    await say(L('مش لاقية ده عندنا للأسف 🙏 تحب تشوف الأقسام دي، ولا أوصّلك بحد من الفريق؟', "I couldn't find that 🙏 Want to browse these, or talk to the team?"), { html: waLink(t) });
    setChips(cols.length ? cols.concat([L('اقترحلي حاجة', 'Recommend something')]) : [L('اقترحلي حاجة', 'Recommend something'), L('الشحن والتوصيل', 'Shipping')]);
  }


  async function handle(text) {
    if (!text.trim()) return;
    if (C.lang === 'auto') { if (isAr(text)) LANG = 'ar'; else if ((STORE || mem.step !== 'brand') && /[a-z]{2,}\s+[a-z]{2,}/i.test(text)) LANG = 'en'; }
    me(text); chips.innerHTML = ''; input.value = '';
    await talking; await thinking(500 + Math.random() * 500);
    await (STORE ? storeBrain(text) : brain(text));
  }
  $('.nr-form').addEventListener('submit', e => { e.preventDefault(); handle(input.value); });
  chips.addEventListener('click', e => { const b = e.target.closest('button'); if (b) handle(b.textContent); });
  log.addEventListener('click', e => { const g = e.target.closest('[data-go]'); if (g) { document.querySelector(g.dataset.go)?.scrollIntoView({ behavior: 'smooth' }); } });
  $('.nr-lang').textContent = LANG === 'ar' ? 'EN' : 'ع';
  $('.nr-lang').onclick = () => { LANG = LANG === 'ar' ? 'en' : 'ar'; C.lang = LANG; $('.nr-lang').textContent = LANG === 'ar' ? 'EN' : 'ع'; say(V(LANG === 'ar' ? 'langAr' : 'langEn')); };

  // ---------- open / close ----------
  let opened = false;
  async function openChat() {
    root.classList.add('open');
    stopWalk(); panel.classList.add('on'); bubble.classList.add('on'); input.focus({ preventScroll: true });
    if (!opened) {
      opened = true; $('.nr-status').textContent = L('أونلاين', 'online');
      setMood('wave'); await sleep(900); setMood('wave', false);
      if (STORE) { hubEvent('assistant_open'); await say(V('st_greet1')); await say(V('st_greet2')); setChips([...(C.wear && C.wear.handle ? [L(/^boy/.test(C.character) ? 'عايز اللي إنت لابسه 😍' : 'عايز اللي إنتي لابساه 😍', 'I want your outfit 😍')] : []), L('اقترحلي حاجة', 'Recommend something'), L('الشحن والتوصيل', 'Shipping'), L('الاستبدال', 'Exchanges'), L('المقاسات', 'Sizes'), L('كلم خدمة العملاء', 'Talk to a person')]); return; }
      await say(V('greet1'));
      await say(V('greet2'));
      setChips([L('العرض الجديد', 'The new offer'), L('عايز أعرف الأسعار', 'Show me prices'), L('الثيمات', 'Themes'), L('لسه معنديش براند', "I don't have a brand yet")]);
    }
  }
  function closeChat() { root.classList.remove('open'); panel.classList.remove('on'); bubble.classList.remove('on'); if (curAudio) curAudio.pause(); }
  ch.addEventListener('click', () => panel.classList.contains('on') ? closeChat() : openChat());
  $('.nr-pill').addEventListener('click', openChat); $('.nr-dim').addEventListener('click', () => closeChat()); if (CHAT) input.placeholder = LANG === 'en' ? 'Ask anything…' : 'اسأل أي حاجة…'; $('.nr-pilltx').textContent = LANG === 'en' ? 'Chat' : 'شات';
  ch.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ch.click(); } });
  $('.nr-close').onclick = closeChat;
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && panel.classList.contains('on')) closeChat(); });

  // ---------- life: walks in, strolls, waves, says story lines when idle ----------
  let walkT = null;
  function walkTo(px) { const cur = parseFloat(ch.style.right || '0'); root.classList.toggle('flip', px < cur ? false : true); setMood('walk'); ch.style.right = px + 'px'; clearTimeout(walkT); walkT = setTimeout(() => { setMood('walk', false); root.classList.remove('flip'); }, 2400); }
  function stopWalk() { clearTimeout(walkT); setMood('walk', false); root.classList.remove('flip'); ch.style.right = '0px'; }
  const IDLE = () => STORE ? [V('st_idle1'), V('st_idle2'), V('st_idle3')] : [V('idle1'), V('idle2'), V('idle3')];
  let idleN = 0;
  const life = () => {
    if (CHAT || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    ch.style.right = '-140px'; requestAnimationFrame(() => setTimeout(() => walkTo(0), 50));
    setTimeout(async () => { if (opened) return; setMood('wave'); bubble.setAttribute('dir', LANG === 'ar' ? 'rtl' : 'ltr'); btext.textContent = V(STORE ? 'st_hi' : 'hi').t; bubble.classList.add('on'); setMood('talk'); await sleep(1600); setMood('talk', false); setMood('wave', false); setTimeout(() => !opened && bubble.classList.remove('on'), 5000); }, 3000);
    setInterval(async () => {
      if (opened || document.hidden) return;
      walkTo(Math.random() < .5 ? 0 : Math.round(Math.random() * 40 + 10));
      if (++idleN % 2 === 0) { const lines = IDLE(); await sleep(2500); if (opened) return; bubble.setAttribute('dir', LANG === 'ar' ? 'rtl' : 'ltr'); const ln = lines[(idleN / 2) % lines.length | 0]; btext.textContent = ln.t; bubble.classList.add('on'); setMood('talk'); await sleep(1400); setMood('talk', false); setTimeout(() => !opened && bubble.classList.remove('on'), 4000); }
    }, 16000);
  };
  document.readyState === 'complete' ? setTimeout(life, 300) : window.addEventListener('load', life);
  window.Nour = { open: openChat, close: closeChat, say };
})();
