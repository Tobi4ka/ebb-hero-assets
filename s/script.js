document.documentElement.classList.add('js');
const IMGB=document.currentScript.src.replace(/[^/]*$/,'')+'img/';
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
    title: 'English Baby Boom: 2,5 жастан бастап балаларға ағылшын тілі',
    home: 'English Baby Boom, басты бетке', nav: 'Бөлімдер', lang: 'Тіл', menu: 'Мәзірді ашу', menuX: 'Мәзірді жабу', close: 'Жабу', sndOn: 'Дыбысты қосу', sndOff: 'Дыбысты өшіру', vcap: 'Амина, 4&nbsp;жаста, сабақта', vcapA: 'Амина, 4 жаста, сабақта',
    m1: 'Балалар тарихы', m2: 'Қалай оқытамыз', m3: 'Диагностика', m4: 'Педагогтар', m5: 'Бағалар', m6: 'Сұрақтар',
    hours: 'Дс–Сб 9:00–19:00',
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
    agree: 'Деректерімді өңдеуге келісемін', rules: 'Келісім мәтіні',
    ok_t: 'Рақмет, өтініміңіз бізде',
    ok_p: '15&nbsp;минут ішінде WhatsApp-қа жазамыз. Дүйсенбіден сенбіге дейін, 9:00-ден 19:00-ге дейін жауап береміз',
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
    trPage(l);
    lang = l;
    root.lang = l;
    buildH1(l, shown);
    sndLabel();
    $$('input').forEach(f => f.setCustomValidity(''));
    pageLang();
    try { localStorage.setItem('ebb-lang', l); } catch (e) {}
  };
  keep(root, 'title', document.title);
  pill('ru');
  $$('.lang button').forEach(b => b.addEventListener('click', () => setLang(b.dataset.lang)));

  /* ---------- окно записи на диагностику ---------- */
  const dlg = $('#dlg');
  const form = $('.dlg__form', dlg);
  const ok = $('.dlg__ok', dlg);
  const open = sent => {
    form.hidden = !!sent; ok.hidden = !sent;
    dlg.showModal();
    root.classList.add('dlg-open');
  };
  const close = () => dlg.close();
  dlg.addEventListener('close', () => root.classList.remove('dlg-open'));
  $$('[data-open]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); open(false); }));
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
  $$('input[type=tel]').forEach(tel => tel.addEventListener('input', () => {
    const raw = tel.value;
    let d = raw.replace(/\D/g, '');
    if (raw.startsWith('+7')) d = d.slice(1);
    if (d[0] === '8' || (d.length > 10 && d.startsWith('77'))) d = d.slice(1); // 8 707, 7 707 и +7 7 707 дают один номер
    d = d.slice(0, 10);
    if (!d.length) { if (/^[+8]$/.test(raw) || raw === '+7') tel.value = '+7 ('; return; }
    let out = '+7 (' + d.slice(0, 3);
    if (d.length > 3) out += ') ' + d.slice(3, 6);
    if (d.length > 6) out += '-' + d.slice(6, 8);
    if (d.length > 8) out += '-' + d.slice(8, 10);
    tel.value = out;
  }));

  /* =============================== остальные блоки =============================== */

  // формы в призывах: спасибо показываем в том же окне
  $$('.ifm').forEach(f => f.addEventListener('submit', e => { e.preventDefault(); f.reset(); open(true); }));

  // шапка всегда на месте; после первого экрана получает тонкий контур
  const topBar = $('.top');
  const topOver = () => topBar.classList.toggle('is-over', scrollY > 60);
  addEventListener('scroll', topOver, { passive: true }); topOver();
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    if (a.hasAttribute('data-open')) return;
    e.preventDefault();
    const id = a.getAttribute('href').slice(1);
    const t = id && document.getElementById(id);
    if (t) t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  }));

  // появление: заголовок и ряд под ним мягко проявляются, один раз
  const seen = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    // если по меню прыгнули вниз, всё, что выше, тоже показываем
    for (const x of rvs.slice(0, rvs.indexOf(e.target) + 1)) { x.classList.add('on'); seen.unobserve(x); }
  }), { threshold: 0, rootMargin: '0px 0px -7% 0px' }), rvs = $$('.tb .hd, .rw');
  rvs.forEach(el => { el.classList.add('rv'); seen.observe(el); });

  // фото грузится за экран до показа: маска появления мешает браузеру самому понять, что пора
  const near = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { $('img', e.target).loading = 'eager'; near.unobserve(e.target); }
  }), { rootMargin: '120% 0px' });
  $$('.tb .m:not(.v)').forEach(f => near.observe(f));
  const qnear = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { $$('.os img, .tm img').forEach(i => { i.loading = 'eager'; }); qnear.disconnect(); } }, { rootMargin: '120% 0px' });
  qnear.observe($('.qz'));

  // истории: три вкладки, как в прототипе
  const tabs = $$('.tabs [role=tab]'), pans = $$('.cs');
  const tab = i => {
    tabs.forEach((t, k) => { t.setAttribute('aria-selected', String(k === i)); t.tabIndex = k === i ? 0 : -1; });
    pans.forEach((p, k) => { if (k !== i) $('video', p).pause(); p.hidden = k !== i; });
    if (!reduce) pans[i].animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 500, easing: EASE_OUT });
  };
  tabs.forEach((t, i) => {
    t.tabIndex = i ? -1 : 0;
    t.addEventListener('click', () => { if (pans[i].hidden) tab(i); });
    t.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const n = (i + d + tabs.length) % tabs.length; tab(n); tabs[n].focus(); } });
  });

  /* ---------- видео: ролики детей играют сами без звука, отзывы по нажатию; звук всегда только у одного ---------- */
  const figs = $$('.tb .v');
  const vb = f => {
    const v = $('video', f), b = $('.v__b', f);
    if (!b) return;   // урок без звука: кнопки нет
    const talk = f.dataset.p === 'talk', on = talk ? !v.paused : !v.muted;
    b.setAttribute('aria-pressed', String(on));
    b.setAttribute('aria-label', talk ? (lang === 'kk' ? (on ? 'Видеоны тоқтату' : 'Видеоны көру') : (on ? 'Остановить видео' : 'Смотреть видео'))
      : (lang === 'kk' ? (on ? KK.sndOff : KK.sndOn) : (on ? 'Выключить звук' : 'Включить звук')));
  };
  const quiet = keep => { $('#vo audio').pause(); figs.forEach(f => {
    if (f === keep) return;
    const v = $('video', f);
    if (f.dataset.p === 'talk') v.pause(); else v.muted = true;
    vb(f);
  }); };
  snd.addEventListener('click', () => { if (!vid.muted) quiet(); });
  figs.forEach(f => {
    const v = $('video', f), talk = f.dataset.p === 'talk';
    const vbtn = $('.v__b', f);
    if (vbtn) vbtn.addEventListener('click', () => {
      if (talk ? !v.paused : !v.muted) { if (talk || reduce) v.pause(); if (!talk) v.muted = true; vb(f); return; }
      quiet(f);
      if (!vid.muted) snd.click();
      if (!talk) { v.muted = false; v.currentTime = 0; }
      v.play().catch(() => {});
      vb(f);
    });
    if (talk) {
      ['play', 'pause'].forEach(t => v.addEventListener(t, () => vb(f)));
      v.addEventListener('ended', () => v.load());
      const qa = $$('.qa p', f);   // вопросы Ольге: показывается тот, на который она сейчас отвечает
      v.addEventListener('timeupdate', () => {
        f.style.setProperty('--p', v.duration ? v.currentTime / v.duration : 0);
        const n = qa.reduce((a, p, i) => v.currentTime >= +p.dataset.at - .05 ? i : a, 0);
        qa.forEach((p, i) => p.classList.toggle('is', i === n));
      });
      v.addEventListener('emptied', () => qa.forEach((p, i) => p.classList.toggle('is', !i)));
    }
  });
  /* голосовой отчёт: кнопка или вся синяя плашка; звук тоже только один на странице */
  const vo = $('#vo'), au = $('audio', vo), vob = $('.vo__b', vo), vow = $$('.vo__w i', vo), vot = $('.vo__t', vo), sec = +vo.dataset.sec;
  const vou = () => {
    const on = !au.paused, t = au.currentTime, left = Math.max(0, Math.round(t ? sec - t : sec));
    vob.setAttribute('aria-pressed', String(on));
    vob.setAttribute('aria-label', lang === 'kk' ? (on ? 'Есепті тоқтату' : 'Есепті тыңдау') : (on ? 'Остановить отчёт' : 'Послушать отчёт'));
    vow.forEach((b, i) => b.classList.toggle('is', t > 0 && i / vow.length <= t / sec));
    vot.textContent = Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0');
  };
  vo.addEventListener('click', () => {
    if (!au.paused) { au.pause(); return; }
    quiet(); if (!vid.muted) snd.click();
    au.play().catch(() => {});
  });
  ['play', 'pause', 'timeupdate'].forEach(t => au.addEventListener(t, vou));
  au.addEventListener('ended', () => { au.currentTime = 0; vou(); });
  new IntersectionObserver(es => { if (!es[0].isIntersecting) au.pause(); }).observe(vo);
  const play = new IntersectionObserver(es => es.forEach(e => {
    const f = e.target, v = $('video', f);
    if (f.dataset.p === 'loop' && e.isIntersecting) { if (!reduce) v.play().catch(() => {}); }
    else if (!e.isIntersecting) { v.pause(); if (f.dataset.p === 'loop' && !v.muted) { v.muted = true; vb(f); } }
  }), { threshold: .2 });
  figs.forEach(f => play.observe(f));
  /* сообщение педагога: едет, только пока его видно; нажатие ставит на паузу; без анимации листается рукой */
  const msg = $('#msg');
  if (reduce) $('.msg__v', msg).tabIndex = 0;
  else {
    new IntersectionObserver(es => msg.classList.toggle('on', es[es.length - 1].isIntersecting), { threshold: .3 }).observe(msg);
    msg.addEventListener('click', () => msg.classList.toggle('off'));
  }

  /* ---------- таймлайн: наведение, нажатие или клавиатура; при первом показе один раз проходит от первых уроков до года ---------- */
  const tl = $('.tl'), tls = $$('.tl li'); let tlt = 0;
  const tlgo = i => { tl.dataset.i = i; tls.forEach((l, k) => { l.classList.toggle('is', k === i); $('button', l).setAttribute('aria-expanded', String(k === i)); }); };
  const tlu = i => { clearInterval(tlt); tlt = -1; tlgo(i); };
  tls.forEach((l, i) => {
    const b = $('button', l);
    b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') tlu(i); });
    b.addEventListener('click', () => tlu(i));
    b.addEventListener('focus', () => { if (b.matches(':focus-visible')) tlu(i); });
    b.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key], n = tls[i + d]; if (n) $('button', n).focus(); });
  });
  const tlio = new IntersectionObserver(es => {
    if (!es.some(e => e.isIntersecting)) return;
    tlio.disconnect();
    if (reduce || tlt) return;
    tlt = setInterval(() => { const n = +tl.dataset.i + 1; tlgo(n); if (n === 3) { clearInterval(tlt); tlt = -1; } }, 1900);
  }, { threshold: .6 });
  tlio.observe(tl);

  /* ---------- сравнение: 50 столбиков дорожки; k ребёнок говорит, o говорят другие, пусто тишина ---------- */
  const vs = $('.vs'), vst = $$('.vs__l button'), NB = 50;
  const wob = i => .55 + .45 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * .63 + 1));
  const says = (i, a, b) => i % (a + b) < a;
  const WV = [
    [i => [6, 17, 26, 37, 46].includes(i) ? ['k', wob(i) * .9] : ['o', wob(i + 9) * .8], i => i < 30 ? ['k', wob(i)] : ['x', 0]],
    [i => ['k', .05 + .95 * Math.pow(i / 49, 2.2) * wob(i)], i => ['k', i < 13 ? .08 + .85 * (i / 13) * wob(i) : wob(i)]],
    [i => says(i, 6, 4) ? ['o up', wob(i) * .5] : ['', .05], i => says(i, 5, 5) ? ['o up', wob(i) * .5] : ['k dn', wob(i) * .5]],
  ];
  const wvs = $$('.wv').map(w => { for (let i = 0; i < NB; i++) { const b = document.createElement('i'); b.style.transitionDelay = i * 9 + 'ms'; w.append(b); } return [...w.children]; });
  const wave = m => wvs.forEach((bs, r) => bs.forEach((b, i) => { const [c, h] = m < 0 ? ['', .05] : WV[m][r](i); b.className = c; b.style.transform = `translateY(${/up/.test(c) ? -h * 50 - 3 : /dn/.test(c) ? h * 50 + 3 : 0}%) scaleY(${h})`; }));
  const vsgo = i => { if (+vs.dataset.i === i && vs.classList.contains('go')) return; vs.dataset.i = i; vs.classList.add('go'); vst.forEach((t, k) => { t.setAttribute('aria-selected', String(k === i)); t.tabIndex = k === i ? 0 : -1; }); $('#vsp').setAttribute('aria-labelledby', 'vs' + i); wave(i); };
  wave(-1);
  vst.forEach((t, i) => {
    t.tabIndex = i ? -1 : 0;
    t.addEventListener('click', () => vsgo(i));
    t.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') vsgo(i); });
    t.addEventListener('keydown', e => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); const n = (i + d + 3) % 3; vsgo(n); vst[n].focus(); } });
  });
  const vsio = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { vsio.disconnect(); vsgo(+vs.dataset.i); } }, { threshold: .35 });
  vsio.observe(vs);

  /* ---------- педагоги: лента листается пальцем, стрелками и с клавиатуры ---------- */
  const tm = $('.tm'), tn = $$('.tm__n button');
  const tmove = d => { const w = tm.children[1].offsetLeft - tm.children[0].offsetLeft; tm.scrollBy({ left: d * w * Math.max(1, Math.floor(tm.clientWidth / w) - 1), behavior: reduce ? 'auto' : 'smooth' }); };
  const tend = () => { tn[0].disabled = tm.scrollLeft < 8; tn[1].disabled = tm.scrollLeft > tm.scrollWidth - tm.clientWidth - 8; };
  tn.forEach(b => b.addEventListener('click', () => tmove(+b.dataset.d)));
  tm.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); tmove(d); } });
  tm.addEventListener('scroll', tend, { passive: true }); addEventListener('resize', tend); tend();

  /* ---------- вопросы: ответ раскрывается и закрывается плавно ---------- */
  $$('.faq details').forEach(d => {
    const box = $('.fa', d); let an = null;
    $('summary', d).addEventListener('click', e => {
      e.preventDefault();
      const on = !d.classList.contains('is'), from = d.open ? box.offsetHeight : 0;
      d.classList.toggle('is', on);
      if (an) an.cancel();
      if (reduce) { d.open = on; return; }
      d.open = true;
      const to = on ? box.scrollHeight : 0;
      an = box.animate([{ height: from + 'px', opacity: on ? 0 : 1 }, { height: to + 'px', opacity: on ? 1 : 0 }], { duration: on ? 650 : 500, easing: 'cubic-bezier(.4, 0, .2, 1)' });
      an.onfinish = () => { an = null; if (!on) d.open = false; };
    });
  });

  /* ---------- карта 2ГИС: загружается перед показом; на телефоне оживает по нажатию, чтобы не мешать листать страницу ---------- */
  const map = $('.map'), mapb = $('.map__b');
  const mapio = new IntersectionObserver(es => {
    if (!es.some(e => e.isIntersecting)) return;
    mapio.disconnect();
    const f = document.createElement('iframe'); let dead = false;
    f.title = 'Карта 2ГИС'; f.src = map.dataset.map;
    // страница запрещает чужие вставки: остаётся картинка карты со ссылкой
    document.addEventListener('securitypolicyviolation', e => { if (/frame|child|default/.test(e.effectiveDirective || e.violatedDirective)) { dead = true; f.remove(); } });
    f.addEventListener('load', () => setTimeout(() => { if (!dead) { map.classList.add('on'); mapb.hidden = !matchMedia('(pointer: coarse)').matches; } }, 500));
    map.insertBefore(f, mapb);
  }, { rootMargin: '900px 0px' });
  mapio.observe(map);
  mapb.addEventListener('click', () => { mapb.hidden = true; map.classList.add('go'); });
  // колесо мыши листает страницу, а не карту: карта оживает, когда мышь двигается по ней
  addEventListener('scroll', () => map.classList.add('hold'), { passive: true });
  map.addEventListener('pointermove', e => { if (e.movementX || e.movementY) map.classList.remove('hold'); });

  /* ---------- 10 показателей: мышью открываются при наведении, пальцем по нажатию ---------- */
  const p10b = $('.pt10'), p10 = $('#p10');
  let p10t;
  const p10s = on => { clearTimeout(p10t); p10.classList.toggle('is-open', on); p10b.setAttribute('aria-expanded', String(on)); };
  [p10b, p10].forEach(el => {
    el.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') p10s(true); });
    el.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') { clearTimeout(p10t); p10t = setTimeout(() => p10s(false), 260); } });
  });
  let p10m = false;
  p10b.addEventListener('pointerdown', e => { p10m = e.pointerType === 'mouse'; });
  p10b.addEventListener('click', () => { p10s(p10m ? true : !p10.classList.contains('is-open')); p10m = false; });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') p10s(false); });
  document.addEventListener('pointerdown', e => { if (!e.target.closest('.pw')) p10s(false); });

  /* ---------- квиз ---------- */
  const N = '\u00a0';
  const Q = {
    ru: { q: n => 'Вопрос ' + n + ' из 3', p: 'Последний шаг', s: 'Заявка отправлена', k: '<b>Спасибо, заявка у нас</b>Напишем в WhatsApp за 15 минут. Отвечаем с понедельника по субботу, с 9:00 до 19:00', c2: 'Авторское свидетельство № 29298 от 7 октября 2022 года' },
    kk: { q: n => 'Сұрақ ' + n + ' / 3', p: 'Соңғы қадам', s: 'Өтінім жіберілді', k: '<b>Рақмет, өтініміңіз бізде</b>15 минут ішінде WhatsApp-қа жазамыз. Дүйсенбіден сенбіге дейін, 9:00-ден 19:00-ге дейін жауап береміз', c2: '2022 жылғы 7 қазандағы № 29298 авторлық куәлік' },
  };
  const qs = $$('.qs'), qk = $('#qk'), qform = $('#qform'), ans = [];
  let qi = 0, lock = false, done = false;
  const qtext = () => {
    const L = Q[lang];
    if (done) { $('#qn').textContent = L.s; $('#qres').innerHTML = L.k; return; }
    $('#qn').textContent = qi < 3 ? L.q(qi + 1) : L.p;
  };
  const step = n => {
    qi = n;
    qs.forEach((q, k) => { q.hidden = k !== n; });
    $$('.qp i').forEach((x, k) => x.classList.toggle('is', k < Math.max(n, 1) || k <= n));
    qk.disabled = !n;
    qtext();
    if (!reduce && $('.qb').getClientRects().length) qs[n].animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 600, easing: EASE_OUT });
  };
  $('.qb').addEventListener('click', e => {
    const b = e.target.closest('.os button');
    if (!b || lock) return;
    lock = true; ans[qi] = b;
    setTimeout(() => { step(qi + 1); lock = false; }, 160);
  });
  qk.addEventListener('click', () => step(qi - 1));
  qform.addEventListener('submit', e => { e.preventDefault(); qform.hidden = true; done = true; qtext(); qk.disabled = true; open(true); });
  step(0);

  /* ---------- оригинал отзыва и свидетельство ---------- */
  const orig = $('#orig'), omed = $('#omed'), ocap = $('#ocap');
  $$('[data-org]').forEach(b => b.addEventListener('click', () => {
    const i = new Image(); i.src = b.dataset.org; i.alt = b.dataset.cap;
    omed.replaceChildren(i); ocap.textContent = b.dataset.cap; orig.showModal();
  }));
  $$('[data-cert]').forEach(b => b.addEventListener('click', () => {
    const i = new Image(1000, 1415); i.src = IMGB + (lang === 'kk' ? 'cert-kk.webp' : 'cert.webp'); i.alt = Q[lang].c2;
    omed.replaceChildren(i); ocap.textContent = Q[lang].c2; orig.showModal();
  }));
  /* политика и согласие открываются поверх страницы, чтобы не потерять заполненную форму; без скрипта это обычные страницы */
  const doc = $('#doc'), docb = $('.doc', doc);
  const docGo = async u => {
    let h;
    h = document.getElementById('d-' + u.replace('.html', '')).textContent;
    docb.replaceChildren(document.importNode(new DOMParser().parseFromString(h, 'text/html').querySelector('main'), true));
    $('.oth a', docb).addEventListener('click', e => { e.preventDefault(); docGo(e.target.getAttribute('href')); });
    docb.scrollTop = 0; if (!doc.open) doc.showModal();
  };
  $$('[data-doc]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    docGo(a.getAttribute('href'));
  }));
  $('[data-dx]').addEventListener('click', () => doc.close());
  doc.addEventListener('click', e => { if (e.target === doc) doc.close(); });
  $('[data-ox]').addEventListener('click', () => orig.close());
  orig.addEventListener('click', e => { if (e.target === orig) orig.close(); });

  /* ---------- казахский для остальных блоков: словарь kz.js накладывается по совпадению русского текста ---------- */
  const nm = s => s.replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
  const nbk = s => s.replace(/(\d) (?=\d{3}(\D|$))/g, '$1\u00a0').replace(/ ₸/g, '\u00a0₸').replace(/([0-9A-Za-z₸%])-(?=[а-яәғқңөұүһі])/g, '$1\u2011');
  const MORE = [
    ['Мама ученицы', 'Оқушының анасы'],
    ['WhatsApp', 'WhatsApp'],
  ];
  const KT = new Map(KZ.t.concat(MORE).map(([r, k]) => [nm(r), nbk(k)]));
  const KE = new Map(KZ.e.map(([g, r, k]) => [nm(r), nbk(k)]));
  const AT = ['alt', 'placeholder', 'aria-label', 'data-cap', 'data-v'];
  const was = [];
  const tr = n => {
    for (const c of [...n.childNodes]) {
      if (c.nodeType === 3) {
        const k = KT.get(nm(c.data));
        if (k != null) { was.push([c, 'data', c.data]); const m = c.data.match(/^(\s*)[\s\S]*?(\s*)$/); c.data = m[1] + k + m[2]; }
      } else if (c.nodeType === 1 && !/^(script|style|svg)$/i.test(c.tagName)) {
        for (const a of AT) { const v = c.getAttribute(a), k = v && KT.get(nm(v)); if (k != null) { was.push([c, a, v]); c.setAttribute(a, k); } }
        const k = /^(h[1-4]|p|b|strong)$/i.test(c.tagName) ? KE.get(nm(c.textContent)) ?? (c.querySelector('nobr') ? KT.get(nm(c.textContent)) : null) : null;
        if (k != null) { was.push([c, 'html', c.innerHTML]); c.innerHTML = k; } else tr(c);
      }
    }
  };
  function trPage(l) {
    if (l === 'kk') $$('.tb').forEach(tr);
    else while (was.length) { const [n, a, v] = was.pop(); a === 'data' ? n.data = v : a === 'html' ? n.innerHTML = v : n.setAttribute(a, v); }
  }
  function pageLang() { figs.forEach(vb); vou(); qtext(); }

  try { if (localStorage.getItem('ebb-lang') === 'kk') setLang('kk', true); } catch (e) {}
}
