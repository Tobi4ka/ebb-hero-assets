document.documentElement.classList.add('js');
{
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* автомасштабирование на компьютере: экран собран под 1440×820 и пропорционально
     увеличивается или уменьшается, поэтому на 1280, 1440 и 1920 выглядит одинаково.
     Масштаб по меньшей стороне, чтобы обе плашки всегда целиком помещались в первый экран.
     --H — высота окна в единицах макета, по ней фото занимает ровно весь экран. */
  const fit = () => {
    const w = innerWidth, h = innerHeight;
    if (w >= 1000) {
      const s = Math.max(.6, Math.min(w / 1440, h / 820));
      root.classList.add('zs');
      root.style.setProperty('--H', (h / s) + 'px');
      document.body.style.zoom = s;
    } else {
      root.classList.remove('zs');
      root.style.removeProperty('--H');
      document.body.style.zoom = '';
    }
  };
  fit();
  addEventListener('resize', fit);

  // появление: фото подъезжает, плашки всплывают лесенкой
  setTimeout(() => {
    document.body.classList.add('is-in');
    if (!reduce) setTimeout(() => document.body.classList.add('idle'), 2800);   // потом акварель чуть дышит
  }, 60);

  /* ---------- казахская версия ----------
     Русский текст живёт в HTML. Здесь только казахский: тексты из утверждённого прототипа v26. */
  const KK = {
    title: 'English Baby Boom: бірінші экран, 3-нұсқа',
    home: 'English Baby Boom, басты бетке', nav: 'Бөлімдер', lang: 'Тіл', menu: 'Мәзірді ашу', close: 'Жабу',
    m1: 'Балалар тарихы', m2: 'Қалай оқытамыз', m3: 'Диагностика', m4: 'Педагогтар', m5: 'Бағалар', m6: 'Сұрақтар',
    hours: 'Дс–Жм 10:00–19:00, Сб 14:00-ге дейін',
    kicker: 'Балалар 2,5&nbsp;жастан / Алматы және онлайн',
    h1: 'Бір айда <span class="pic"><img src="https://cdn.jsdelivr.net/gh/Tobi4ka/ebb-hero-assets@b7c0f406fc8a56b822d9a446688098b2b6322e91/e3/img/h-1.jpg" alt="" width="400" height="200"></span> балаңыз ағылшынша сөйлесетін <span class="pic"><img src="https://cdn.jsdelivr.net/gh/Tobi4ka/ebb-hero-assets@b7c0f406fc8a56b822d9a446688098b2b6322e91/e3/img/h-2.jpg" alt="" width="400" height="200"></span> болады, <em class="it">тіпті нөлден бастаса&nbsp;да</em>',
    lead: 'Педагог 30&nbsp;минут бойы тек балаңызбен сөйлеседі,<br class="br-d"> ал сізге WhatsApp-қа сабақтан видео келіп тұрады',
    tag: 'Ольга Кимпен',
    bar_cta: 'Жазылу', menu_r: 'Мәзір',
    cta: 'Диагностикаға жазылу', cta_a: 'Диагностикаға жазылу',
    photo: 'Ақ бас киімді қыз күліп, тоқылған бақаны құшақтап тұр, артында English Baby Boom логотипі',
    video: 'Амина сабақта ағылшынша жауап береді',
    cap: 'Амина, 4&nbsp;жаста, сабақта',
    d_t: 'Баланың диагностикасы',
    d_1: 'Баламен сабақ сіздің көз алдыңызда',
    d_2: 'Баланың күшті жақтары туралы сізбен әңгіме',
    d_3: 'Жоспар: нәтижені қашан күтуге болады және кім оқытады',
    d_p: 'Диагностика, 40&nbsp;минут',
    name: 'Атыңыз', tel: 'Телефон',
    agree: 'Деректерімді өңдеуге келісемін',
    ok_t: 'Рақмет, өтініміңіз бізде',
    ok_p: '15&nbsp;минут ішінде WhatsApp-қа жазамыз. Жұмыс күндері 10:00-ден 19:00-ге дейін жауап береміз',
    s1: 'Уақытты келісеміз', s1d: 'Диагностиканың күні мен сағатын ұсынамыз',
    s2: 'Диагностикаға келесіз', s2d: 'Әкесімен бірге келуге болады, екеуіңізге шешім қабылдау оңайырақ',
    s3: 'Сабақ күндерін таңдайсыз', s3d: 'Бос уақытты көрсетеміз. Сай келмесе, күту тізіміне жазамыз',
    ok_b: 'Жарайды, хабарламаны күтемін',
  };
  const SND = { ru: ['Включить звук', 'Выключить звук'], kk: ['Дыбысты қосу', 'Дыбысты өшіру'] };
  const ERR = { text: 'Атыңызды жазыңыз', tel: 'Телефон нөміріңізді жазыңыз', checkbox: 'Жалғастыру үшін келісіміңізді белгілеңіз' };

  const RU = new Map();            // русские оригиналы, снимаются при первом переключении
  let lang = 'ru';
  const keep = (el, k, v) => { const id = el; if (!RU.has(id)) RU.set(id, {}); const o = RU.get(id); if (!(k in o)) o[k] = v; return o[k]; };

  // подложка переключателя скользит к выбранному языку
  const langBox = $('.lang');
  const pill = (l, instant) => {
    const b = $('.lang button[data-lang="' + l + '"]');
    if (!b) return;
    if (instant) langBox.classList.add('no-anim');
    langBox.style.setProperty('--lx', b.offsetLeft + 'px');
    langBox.style.setProperty('--lw', b.offsetWidth + 'px');
    $$('.lang button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    if (instant) requestAnimationFrame(() => requestAnimationFrame(() => langBox.classList.remove('no-anim')));
  };

  // текст гаснет с лёгким размытием, меняется и проявляется волной сверху вниз
  let busy = false;
  const setLang = async (l, instant) => {
    if (l === lang || busy) return;
    pill(l, instant);
    const els = $$('[data-t]').filter(el => el.getClientRects().length);
    if (instant || reduce || !els[0] || !els[0].animate) { swap(l); return; }
    busy = true;
    const ease = 'cubic-bezier(.22,1,.36,1)';
    const outs = els.map(el => el.animate(
      [{ opacity: 1, filter: 'blur(0)' }, { opacity: 0, filter: 'blur(6px)' }],
      { duration: 200, easing: 'cubic-bezier(.4,0,1,1)', fill: 'forwards' }));
    // страховка: если вкладка в фоне и анимация стоит, язык всё равно меняется
    await Promise.race([Promise.all(outs.map(a => a.finished.catch(() => {}))), new Promise(r => setTimeout(r, 260))]);
    swap(l);
    els.forEach((el, i) => el.animate(
      [{ opacity: 0, filter: 'blur(6px)', transform: 'translateY(8px)' }, { opacity: 1, filter: 'blur(0)', transform: 'none' }],
      { duration: 520, delay: Math.min(i * 30, 240), easing: ease, fill: 'backwards' }));
    outs.forEach(a => a.cancel());
    busy = false;
  };

  const swap = l => {
    $$('[data-t]').forEach(el => {
      const ru = keep(el, 'html', el.innerHTML);
      el.innerHTML = l === 'kk' ? KK[el.dataset.t] : ru;
    });
    $$('[data-ta]').forEach(el => el.dataset.ta.split(',').forEach(pair => {
      const [attr, key] = pair.split(':');
      const ru = keep(el, attr, el.getAttribute(attr));
      el.setAttribute(attr, l === 'kk' ? KK[key] : ru);
    }));
    document.title = l === 'kk' ? KK.title : keep(root, 'title', document.title);
    lang = l;
    root.lang = l;
    sndLabel();
    $$('.dlg input').forEach(f => f.setCustomValidity(''));
    try { localStorage.setItem('ebb-lang', l); } catch (e) {}
  };
  keep(root, 'title', document.title);
  pill('ru', true);
  if (document.fonts) document.fonts.ready.then(() => pill(lang, true));   // ширина кнопок после загрузки шрифта
  $$('.lang button').forEach(b => b.addEventListener('click', () => setLang(b.dataset.lang)));

  // звук у видео с урока
  const v = $('.vcard__v');
  const snd = $('.snd');
  const sndLabel = () => { if (snd) snd.setAttribute('aria-label', SND[lang][v.muted ? 0 : 1]); };
  if (v && snd) {
    if (reduce) { v.removeAttribute('autoplay'); v.pause(); }
    snd.addEventListener('click', () => {
      const on = v.muted;
      v.muted = !on;
      if (on) { v.currentTime = 0; v.play().catch(() => {}); }
      snd.setAttribute('aria-pressed', String(on));
      sndLabel();
    });
  }

  /* ---------- поп-ап записи на диагностику ---------- */
  const dlg = $('#dlg');
  const form = $('.dlg__form', dlg);
  const ok = $('.dlg__ok', dlg);
  const open = () => {
    form.hidden = false; ok.hidden = true;
    dlg.showModal();
    root.classList.add('dlg-open');
  };
  const close = () => dlg.close();
  dlg.addEventListener('close', () => root.classList.remove('dlg-open'));
  $$('[data-open]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); open(); }));
  $$('[data-close]', dlg).forEach(b => b.addEventListener('click', close));
  // клик по затемнению закрывает
  dlg.addEventListener('click', e => { if (e.target === dlg) close(); });

  form.addEventListener('submit', e => {
    e.preventDefault();
    form.reset();
    form.hidden = true; ok.hidden = false;
    $('.dlg__ok .btn', dlg).focus();
  });

  // ошибки формы на казахском
  document.addEventListener('invalid', e => {
    const f = e.target;
    if (lang === 'kk' && (f.validity.valueMissing || f.validity.tooShort)) f.setCustomValidity(ERR[f.type] || '');
  }, true);
  ['input', 'change'].forEach(t => document.addEventListener(t, e => e.target.setCustomValidity && e.target.setCustomValidity(''), true));

  // маска телефона +7 (___) ___-__-__
  const tel = $('input[type=tel]', dlg);
  tel.addEventListener('input', () => {
    const raw = tel.value;
    let d = raw.replace(/\D/g, '');
    if (raw.startsWith('+7')) d = d.slice(1);                                   // «7» из префикса
    else if (/^[78]/.test(d) && (d.length === 1 || d.length === 11)) d = d.slice(1); // начали с 8 или 7
    d = d.slice(0, 10);
    if (!d.length) { if (/^[+78]$/.test(raw)) tel.value = '+7 ('; return; }   // стирают префикс — не мешаем
    let out = '+7 (' + d.slice(0, 3);
    if (d.length > 3) out += ') ' + d.slice(3, 6);
    if (d.length > 6) out += '-' + d.slice(6, 8);
    if (d.length > 8) out += '-' + d.slice(8, 10);
    tel.value = out;
  });

  try { if (localStorage.getItem('ebb-lang') === 'kk') setLang('kk', true); } catch (e) {}
}
