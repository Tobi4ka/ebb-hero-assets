document.documentElement.classList.add('js');
const IMGB=((document.currentScript&&document.currentScript.src)||'').replace(/[^/]*$/,'')+'img/';
{
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* автомасштабирование на компьютере: экран собран под 1440×820 и пропорционально
     увеличивается или уменьшается, на 1280, 1440 и 1920 выглядит одинаково */
  const fit = () => {
    const w = innerWidth, h = innerHeight;
    if (w >= 1280) {
      const s = Math.max(.7, Math.min(w / 1440, h / 820));
      root.classList.add('zs');
      root.style.setProperty('--s', s);
      document.body.style.zoom = s;
    } else {
      root.classList.remove('zs');
      root.style.removeProperty('--s');
      document.body.style.zoom = '';
    }
  };
  fit();
  addEventListener('resize', fit);

  /* ---------- заголовок: слова выезжают из-под маски, между ними открываются фото детей ----------
     '@a' и '@b' — окна с фото. Окна группы a и группы b открываются по очереди, как у Pikkas. */
  const H1 = {
    ru: [
      ['Через', '@a', 'месяц', 'ваш', 'ребёнок', '@b', 'ведёт'],
      ['диалоги', '@b', 'на\u00a0английском', '@a', 'с\u00a0нуля'],
    ],
    kk: [
      ['Бір', 'айда', '@a', 'балаңыз', 'ағылшынша', '@b', 'сөйлесетін'],
      ['болады,', '@b', 'тіпті', 'нөлден', '@a', 'бастаса', 'да'],
    ],
    // телефон: строки короче, окна те же
    ru_m: [
      ['Через', '@a', 'месяц'],
      ['ваш', '@b', 'ребёнок'],
      ['ведёт', 'диалоги'],
      ['на\u00a0английском'],
      ['@a', 'с\u00a0нуля'],
    ],
    kk_m: [
      ['Бір', 'айда', '@a', 'балаңыз'],
      ['ағылшынша'],
      ['сөйлесетін', '@b'],
      ['болады,', 'тіпті'],
      ['нөлден', 'бастаса', 'да'],
    ],
  };
  const mob = matchMedia('(max-width: 767px)');
  // на компьютере студийные кадры, на телефоне улыбки с уроков
  const POOLS = { pc: ['k1', 'k2', 'k3', 'k4', 'k6'], mob: ['f1', 'f2', 'f3', 'f4', 'f5', 'f6'] };
  let POOL = POOLS[mob.matches ? 'mob' : 'pc'];
  let poolAt = 0;
  const nextPhoto = (busy) => {
    for (let i = 0; i < POOL.length; i++) {
      const k = POOL[poolAt++ % POOL.length];
      if (!busy.includes(k)) return k;
    }
    return POOL[0];
  };
  const h1 = $('#h1');
  let mode = 'a';
  const buildH1 = (l, shown) => {
    let n = 0;
    const used = [];
    h1.innerHTML = H1[l + '_m'].map(line => '<span class="ln">' + line.map((t, i) => {
      if (t[0] === '@') {
        const k = nextPhoto(used); used.push(k);
        const on = shown && t[1] === mode ? ' on' : '';
        return `<span class="pic${on}" data-g="${t[1]}" aria-hidden="true"><img src="${IMGB}${k}.jpg" alt="" data-k="${k}"></span>`;
      }
      // между словом и окном пробела нет: закрытое окно само держит ширину пробела
      const sp = i < line.length - 1 && line[i + 1][0] !== '@' ? '<span class="sp"></span>' : '';
      return `<span class="w"><span style="--d:${(.3 + n++ * .06).toFixed(2)}s">${t}</span></span>${sp}`;
    }).join('') + '</span>').join('');
    h1.setAttribute('aria-label', H1[l].map(line => line.filter(t => t[0] !== '@').join(' ')).join(' '));
  };
  buildH1('ru', false);
  mob.addEventListener('change', () => {
    POOL = POOLS[mob.matches ? 'mob' : 'pc']; preload();
    buildH1(lang, document.body.classList.contains('is-in'));
  });

  // смена фото в окнах по кругу, каждый раз новый ребёнок
  const toggle = () => {
    mode = mode === 'a' ? 'b' : 'a';
    const open = $$('.pic.on img', h1).map(i => i.dataset.k);
    $$('.pic', h1).forEach(p => {
      const on = p.dataset.g === mode;
      if (on && !p.classList.contains('on')) {
        const img = $('img', p);
        const k = nextPhoto(open.concat($$('.pic img', h1).map(i => i.dataset.k)));
        img.src = `${IMGB}${k}.jpg`; img.dataset.k = k;
      }
      p.classList.toggle('on', on);
    });
  };
  const preload = () => POOL.forEach(k => { const i = new Image(); i.src = `${IMGB}${k}.jpg`; });   // заранее, чтобы не мигало
  preload();

  let cycle;
  const startCycle = () => {
    clearInterval(cycle);
    if (reduce) return;
    cycle = setInterval(toggle, 3800);
  };
  const go = () => {
    document.body.classList.add('is-in');
    setTimeout(() => {
      $$('.pic', h1).forEach(p => p.classList.toggle('on', p.dataset.g === mode));
      startCycle();
    }, reduce ? 0 : 1000);
  };
  (document.fonts ? Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 800))]) : Promise.resolve())
    .then(() => requestAnimationFrame(go));
  document.addEventListener('visibilitychange', () => document.hidden ? clearInterval(cycle) : startCycle());

  /* ---------- видео Амины: звук по кнопке ---------- */
  const vid = $('.vid video');
  const snd = $('.vid__snd');
  const sndLabel = () => {
    const on = !vid.muted;
    snd.setAttribute('aria-pressed', String(on));
    snd.setAttribute('aria-label', lang === 'kk' ? (on ? KK.sndOff : KK.sndOn) : (on ? 'Выключить звук' : 'Включить звук'));
  };
  // на телефоне видео маленькое: по нажатию на него или на кнопку звука оно вырастает на 75% и звучит,
  // повторное нажатие выключает звук и возвращает размер
  const vbox = $('.vid');
  const growMq = matchMedia(vbox.dataset.grow || 'not all');
  snd.addEventListener('click', e => {
    e.stopPropagation();
    vid.muted = !vid.muted;
    if (!vid.muted) { vid.currentTime = 0; vid.play().catch(() => {}); }
    vbox.classList.toggle('is-big', !vid.muted && growMq.matches);
    sndLabel();
  });
  vbox.addEventListener('click', () => { if (growMq.matches) snd.click(); });
  growMq.addEventListener('change', () => vbox.classList.toggle('is-big', !vid.muted && growMq.matches));
  if (reduce) vid.removeAttribute('autoplay'), vid.pause();

  /* ---------- метка под пунктом меню: едет к пункту, на который навели (как у Pikkas) ---------- */
  const nav = $('.nav');
  const dot = $('.nav__dot', nav);
  const moveDot = a => {
    const pad = parseFloat(getComputedStyle(a).paddingLeft);
    dot.style.left = a.offsetLeft + pad + 'px';
    dot.style.width = a.offsetWidth - pad * 2 + 'px';
  };
  let dotShown = false;
  $$('a', nav).forEach(a => a.addEventListener('mouseenter', () => {
    if (!dotShown) { dot.style.transition = 'none'; moveDot(a); dot.offsetWidth; dot.style.transition = ''; dotShown = true; }
    else moveDot(a);
  }));
  nav.addEventListener('mouseleave', () => { dotShown = false; });

  /* ---------- меню телефона ---------- */
  const menu = $('#menu');
  const mbtn = $('.mbtn');
  $$('.menu__t', menu).forEach((t, i) => t.style.setProperty('--i', i));
  let mTimer;
  const openMenu = () => {
    clearTimeout(mTimer);
    menu.hidden = false;
    menu.offsetWidth;                       // чтобы анимация началась с закрытого состояния
    menu.classList.add('is-open');
    root.classList.add('menu-open');
    mbtn.setAttribute('aria-expanded', 'true');
    mbtn.setAttribute('aria-label', lang === 'kk' ? KK.menuX : 'Закрыть меню');
  };
  const closeMenu = () => {
    menu.classList.remove('is-open');
    root.classList.remove('menu-open');
    mbtn.setAttribute('aria-expanded', 'false');
    mbtn.setAttribute('aria-label', lang === 'kk' ? KK.menu : 'Открыть меню');
    mTimer = setTimeout(() => { menu.hidden = true; }, 700);
  };
  mbtn.addEventListener('click', () => menu.classList.contains('is-open') ? closeMenu() : openMenu());
  $$('[data-mclose], .menu__a', menu).forEach(el => el.addEventListener('click', closeMenu));
  addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('is-open')) closeMenu(); });

  /* ---------- казахская версия: тексты из утверждённого прототипа v26 ---------- */
  const KK = {
    title: 'English Baby Boom: бірінші экран',
    home: 'English Baby Boom, басты бетке', nav: 'Бөлімдер', lang: 'Тіл', menu: 'Мәзірді ашу', menuX: 'Мәзірді жабу', close: 'Жабу', sndOn: 'Дыбысты қосу', sndOff: 'Дыбысты өшіру', vcap: 'Амина, 4&nbsp;жаста, сабақта', vcapA: 'Амина, 4 жаста, сабақта',
    m1: 'Балалар тарихы', m2: 'Қалай оқытамыз', m3: 'Диагностика', m4: 'Педагогтар', m5: 'Бағалар', m6: 'Сұрақтар',
    hours: 'Дс–Жм 10:00–19:00, Сб 14:00-ге дейін',
    kicker: 'Балалар 2,5&nbsp;жастан / Алматы және онлайн',
    lead: 'Педагог 30&nbsp;минут бойы тек балаңызбен сөйлеседі, ал сізге <span style="white-space:nowrap">WhatsApp-қа</span> сабақтан видео келіп тұрады',
    cta: 'Диагностикаға жазылу',
    note: 'Ольга Кимпен, 40&nbsp;минут',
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
  const ERR = { text: 'Атыңызды жазыңыз', tel: 'Телефон нөміріңізді жазыңыз', checkbox: 'Жалғастыру үшін келісіміңізді белгілеңіз' };

  const RU = new Map();
  let lang = 'ru';
  const keep = (el, k, v) => { if (!RU.has(el)) RU.set(el, {}); const o = RU.get(el); if (!(k in o)) o[k] = v; return o[k]; };

  const langBox = $('.lang');
  const pill = l => {
    langBox.dataset.on = l;
    $$('.lang button').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.lang === l)));
  };

  // смена языка: всё плавно гаснет, заголовок заново собирается словами снизу вверх (как при загрузке),
  // остальной текст проявляется волной, окна с фото между словами открываются последними
  let busy = false;
  const EASE_OUT = 'cubic-bezier(.16,1,.3,1)';
  const setLang = async (l, instant) => {
    if (l === lang || busy) return;
    pill(l);
    const els = $$('[data-t], #h1').filter(el => el.getClientRects().length);
    if (instant || reduce || !els[0] || !els[0].animate) { swap(l, true); return; }
    busy = true;
    clearInterval(cycle);
    const outs = els.map(el => el.animate(
      [{ opacity: getComputedStyle(el).opacity, filter: 'blur(0)', transform: 'none' },
       { opacity: 0, filter: 'blur(4px)', transform: 'translateY(-6px)' }],
      { duration: 420, easing: 'cubic-bezier(.45,0,.55,1)', fill: 'forwards' }));
    await Promise.race([Promise.all(outs.map(x => x.finished.catch(() => {}))), new Promise(r => setTimeout(r, 480))]);
    swap(l, false);
    // заголовок: слова спрятаны под маской, затем выезжают по очереди
    h1.style.setProperty('--o', '-.22s');
    h1.classList.add('redo');
    const rest = els.filter(el => el !== h1);
    rest.forEach((el, i) => el.animate(
      [{ opacity: 0, filter: 'blur(6px)', transform: 'translateY(10px)' }, { opacity: getComputedStyle(el).opacity, filter: 'blur(0)', transform: 'none' }],
      { duration: 900, delay: 250 + Math.min(i * 60, 420), easing: EASE_OUT, fill: 'backwards' }));
    outs.forEach(x => x.cancel());
    h1.offsetWidth;                       // зафиксировать скрытое состояние
    requestAnimationFrame(() => {
      h1.classList.remove('redo');
      setTimeout(() => {
        h1.style.removeProperty('--o');
        $$('.pic', h1).forEach(p => p.classList.toggle('on', p.dataset.g === mode));
        startCycle();
        busy = false;
      }, 900);
    });
  };

  const swap = (l, shown = true) => {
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
    buildH1(l, shown);
    sndLabel();
    $$('.dlg input').forEach(f => f.setCustomValidity(''));
    try { localStorage.setItem('ebb-lang', l); } catch (e) {}
  };
  keep(root, 'title', document.title);
  pill('ru');
  $$('.lang button').forEach(b => b.addEventListener('click', () => setLang(b.dataset.lang)));

  /* ---------- окно записи на диагностику ---------- */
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
  dlg.addEventListener('click', e => { if (e.target === dlg) close(); });

  form.addEventListener('submit', e => {
    e.preventDefault();
    form.reset();
    form.hidden = true; ok.hidden = false;
    $('.dlg__ok .btn', dlg).focus();
  });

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
    if (raw.startsWith('+7')) d = d.slice(1);
    else if (/^[78]/.test(d) && (d.length === 1 || d.length === 11)) d = d.slice(1);
    d = d.slice(0, 10);
    if (!d.length) { if (/^[+78]$/.test(raw)) tel.value = '+7 ('; return; }
    let out = '+7 (' + d.slice(0, 3);
    if (d.length > 3) out += ') ' + d.slice(3, 6);
    if (d.length > 6) out += '-' + d.slice(6, 8);
    if (d.length > 8) out += '-' + d.slice(8, 10);
    tel.value = out;
  });

  try { if (localStorage.getItem('ebb-lang') === 'kk') setLang('kk', true); } catch (e) {}
}
