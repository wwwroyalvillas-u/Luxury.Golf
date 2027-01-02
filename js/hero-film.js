/* Luxury.Golf: the hero film.
   Real footage (Pexels License), cut together in the browser.
   Each cut: clip, in and out points (seconds), speed (a number, or [time, speed] points for a ramp),
   push = camera move [from, to], at = point the camera moves towards, x = framing on tall screens, grade = colour. */
(() => {
  const P = 'https://videos.pexels.com/video-files/';
  const CHAPTERS = window.LG.film;      /* the words live in data/listings.js */
  const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const CUTS = [
    /* 0 the course */
    { ch: 0, id: '6573522', file: '6573522-hd_#_30fps', from: 3.2, to: 5.55, speed: [[3.2, .75], [4.3, .55], [4.65, .32], [5.2, .32], [5.55, .5]], push: [1.14, 1.55], at: '20% 100%', x: 45, clean: true, grade: 'contrast(1.05) saturate(.96)' },
    { ch: 0, id: '39199202', file: { 1920: '16679803_1920_1080_30fps', 1280: '16679800_1280_720_30fps' }, from: 10.6, to: 21, speed: [[10.6, 2.1], [16, 1.7], [19, 1], [21, .8]], push: [1.06, 1], at: '50% 50%', x: 50, grade: 'saturate(.86) brightness(1.06) sepia(.16)' },
    /* 1 the club house */
    { ch: 1, id: '29743154', file: { 1920: '12785061_1920_1080_30fps', 1280: '12785060_1280_720_30fps' }, from: 9, to: 15, speed: 1.15, push: [1.06, 1.2], at: '82% 45%', x: 78, grade: 'brightness(1.2) saturate(1.1) contrast(.97)' },
    { ch: 1, id: '8765009', file: '8765009-hd_#_25fps', from: 1.3, to: 7.4, speed: 1.1, push: [1, 1.1], at: '52% 60%', x: 51, grade: 'contrast(1.03)' },
    /* 2 the rooftop of the club, looking over the course */
    { ch: 2, id: '10614144', file: '10614144-hd_#_30fps', from: .3, to: 5.2, speed: 1, push: [1.02, 1.1], at: '50% 30%', x: 60, grade: 'brightness(1.04) sepia(.1) saturate(1.05)' },
    { ch: 2, id: '6230165', file: { 1920: '6230165-hd_2048_1080_25fps', 1280: '6230165-hd_1366_720_25fps' }, from: 3.5, to: 8, speed: .9, push: [1.12, 1.34], at: '92% 42%', x: 84, grade: 'brightness(1.08) saturate(1.3) sepia(.14)' },
    { ch: 2, id: '17549067', file: '17549067-hd_#_60fps', from: .3, to: 7.6, speed: .95, push: [1, 1.08], at: '50% 60%', x: 45, grade: 'brightness(1.24) saturate(1.12) sepia(.1)' },
    { ch: 2, id: '17549163', file: '17549163-hd_#_60fps', from: 1, to: 7, speed: .9, push: [1.02, 1.1], at: '60% 40%', x: 60, grade: 'brightness(1.1) saturate(1.05) sepia(.08)' },
    /* 3 the arrival */
    { ch: 3, id: '39576506', file: { 1920: '16868196_1920_1080_30fps', 1280: '16868190_1280_720_30fps' }, from: .4, to: 5.4, speed: 1, push: [1.1, 1.34], at: '58% 55%', x: 56, grade: 'brightness(1.2) contrast(.96)' },
    { ch: 3, id: '39576524', file: { 1920: '16868200_1920_1080_30fps', 1280: '16868193_1280_720_30fps' }, from: 1, to: 5.4, speed: 1, push: [1.02, 1.14], at: '50% 45%', x: 50, grade: 'brightness(1.14) contrast(.96)' },
    /* 4 the bungalow */
    { ch: 4, id: '39576517', file: { 1920: '16868204_1920_1080_30fps', 1280: '16868197_1280_720_30fps' }, from: 1.2, to: 7.9, speed: 1.35, push: [1.04, 1.42], at: '57% 48%', x: 57, grade: 'brightness(1.08)' },
    { ch: 4, id: '31617692', file: { 1920: '13470975_1920_1080_24fps', 1280: '13470974_1280_720_24fps' }, from: 4.6, to: 8.4, speed: .8, push: [1, 1.1], at: '50% 40%', x: 50, grade: 'contrast(1.03) sepia(.05)' },
    { ch: 4, id: '38675643', file: { 1920: '16428566_1920_1080_30fps', 1280: '16428561_1280_720_30fps' }, from: .3, to: 4, speed: .85, push: [1.5, 1.36], at: '0% 92%', x: 2, grade: 'brightness(1.2) saturate(1.05)' },
    { ch: 4, id: '18531410', file: '18531410-hd_#_60fps', from: 1, to: 5.6, speed: 1, push: [1.02, 1.1], at: '60% 40%', x: 60, grade: 'saturate(.92)' },
    /* 5 garden and pool */
    { ch: 5, id: '39455921', file: { 1920: '16803952_1920_1080_60fps', 1280: '16803950_1280_720_60fps' }, from: 4.6, to: 8.6, speed: 1, push: [1, 1.06], at: '50% 50%', x: 50, grade: 'saturate(.9)' },
    { ch: 5, id: '18531289', file: '18531289-hd_#_60fps', from: 1, to: 6, speed: 1, push: [1.02, 1.12], at: '60% 50%', x: 45, grade: 'saturate(.86)' },
    { ch: 5, id: '39576513', file: { 1920: '16868106_1920_1080_30fps', 1280: '16868103_1280_720_30fps' }, from: .5, to: 7.1, speed: .85, push: [1.14, 1.04], at: '70% 60%', x: 62, grade: 'brightness(1.06)' }
  ];

  const FADE = 1.1;                 /* seconds of dissolve */
  const root = document.querySelector('.cine');
  const $ = s => root.querySelector(s);
  const reel = $('.reel'), glass = $('.glass'), tabs = $('.tabs'), playBtn = $('.film-play');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches || !!(navigator.connection && navigator.connection.saveData);
  const slow = navigator.connection && (navigator.connection.saveData || /2g|3g/.test(navigator.connection.effectiveType || ''));
  const W = slow || innerWidth < 760 || Math.max(innerWidth, innerHeight * 1.2) * Math.min(devicePixelRatio || 1, 1.5) < 1300 ? 1280 : 1920;
  const url = c => c.src ? c.src[W] : P + c.id + '/' + (typeof c.file === 'string' ? c.file.replace('#', W === 1920 ? '1920_1080' : '1280_720') : c.file[W]) + '.mp4';

  const speedAt = (c, t) => {
    if (typeof c.speed === 'number') return c.speed;
    const p = c.speed;
    if (t <= p[0][0]) return p[0][1];
    for (let i = 1; i < p.length; i++) if (t < p[i][0]) {
      const k = (t - p[i - 1][0]) / (p[i][0] - p[i - 1][0]);
      return p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k;
    }
    return p[p.length - 1][1];
  };
  /* screen time of a cut up to clip time t */
  const timeTo = (c, t) => { let s = 0; for (let x = c.from; x < t; x += .05) s += .05 / speedAt(c, x); return s; };
  CUTS.forEach(c => { c.len = timeTo(c, c.to); });
  CHAPTERS.forEach((h, n) => { h.cuts = CUTS.map((c, i) => i).filter(i => CUTS[i].ch === n); h.len = h.cuts.reduce((s, i) => s + CUTS[i].len, 0); });

  glass.innerHTML = CHAPTERS.map(h => `<div class="say"><p class="cap">${esc(h.caption)}</p><p>${esc(h.text)}</p><a class="link" href="${h.link[1]}" ${h.ask ? `data-mode="query" data-ask="${esc(h.ask)}"` : ''}>${esc(h.link[0])}</a></div>`).join('');
  tabs.innerHTML = CHAPTERS.map(h => `<button type="button"><i><b></b></i>${esc(h.tab)}</button>`).join('');
  const says = [...glass.children], tabEls = [...tabs.children], bars = tabEls.map(t => t.querySelector('b'));

  let now = -1, paused = still, visible = true, waiting = -1, token = 0;

  function load(i) {
    const c = CUTS[i];
    if (c.el) return c.el;
    const box = document.createElement('div'), v = document.createElement('video');
    box.className = 'cut';
    v.muted = v.playsInline = true; v.preload = 'auto';
    v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true'); v.tabIndex = -1;
    v.style.cssText = `filter:${c.grade};transform-origin:${c.at};object-position:${c.x}% 50%;transform:scale(${c.push[0]})`;
    v.addEventListener('loadedmetadata', () => { v.currentTime = c.from; }, { once: true });
    v.addEventListener('error', () => { c.bad = true; });
    v.src = url(c);
    box.append(v); reel.append(box);
    c.el = box; c.v = v;
    return box;
  }
  const ready = i => CUTS[i].v && CUTS[i].v.readyState >= 3 && !CUTS[i].v.seeking;
  const run = v => { const p = v.play(); if (p) p.catch(e => { if (e.name === 'NotAllowedError') setPaused(true); }); };
  const following = i => { let n = i; do n = (n + 1) % CUTS.length; while (CUTS[n].bad && n !== i); return n; };

  function caption(n, clean) {
    says.forEach((s, i) => { s.classList.toggle('on', i === n); s.inert = i !== n || !!clean; });
    tabEls.forEach((t, i) => t.setAttribute('aria-pressed', i === n));
    glass.classList.toggle('clean', !!clean);      /* the putt plays without words in front of it */
  }

  function show(i, quick) {
    const my = ++token, old = now, c = CUTS[i];
    waiting = -1; now = i;
    load(i);
    c.el.classList.remove('gone');
    c.el.style.transitionDuration = (quick ? .6 : FADE) + 's';
    reel.append(c.el);                     /* newest picture on top, dissolving in over the last */
    void c.el.offsetWidth;
    c.el.classList.add('on');
    if (!paused) run(c.v);
    caption(c.ch, c.clean);
    $('.film-note').textContent = c.note || 'Representative footage';
    setTimeout(() => {
      CUTS.forEach((k, j) => {
        if (!k.el || j === now) return;
        if (my !== token && j === old) return;
        k.v.pause(); k.el.classList.remove('on');
        /* keep only the next clip in memory */
        if (my === token && j !== following(now)) { k.v.removeAttribute('src'); k.v.load(); k.el.remove(); k.el = k.v = null; }
      });
      if (my === token) load(following(now));
    }, (quick ? .6 : FADE) * 1000 + 60);
  }

  function jump(i) { load(i); waiting = i; }

  let last = performance.now();
  function tick(t) {
    const dt = Math.min(.1, (t - last) / 1000); last = t;
    requestAnimationFrame(tick);
    if (waiting >= 0) {
      if (CUTS[waiting].bad) waiting = following(waiting), load(waiting);
      else if (ready(waiting)) show(waiting, true);
    }
    if (now < 0) return;
    CUTS.forEach((c, i) => {
      if (!c.v || !c.el.classList.contains('on')) return;
      const at = Math.max(c.from, c.v.currentTime || c.from);
      if (!c.v.paused) c.v.playbackRate = Math.max(.25, speedAt(c, at));
      /* camera: a slow, even push, eased towards the clip clock so it never jumps */
      const target = Math.min(1.25, timeTo(c, at) / c.len);
      if (c.k === undefined || i !== now && c.k > target + .5 || Math.abs(c.k - target) > .2) c.k = target;
      if (!c.v.paused) c.k += dt / c.len + (target - c.k) * .04;
      c.v.style.transform = `scale(${(c.push[0] + (c.push[1] - c.push[0]) * c.k).toFixed(5)})`;
    });
    const c = CUTS[now], h = CHAPTERS[c.ch];
    const done = h.cuts.filter(i => i < now).reduce((s, i) => s + CUTS[i].len, 0) + Math.min(1, c.k || 0) * c.len;
    bars.forEach((b, i) => { b.style.transform = `scaleX(${i < c.ch ? 1 : i === c.ch ? Math.min(1, done / h.len) : 0})`; });
    if (paused || !visible || waiting >= 0) return;
    const left = c.v ? c.to - c.v.currentTime : 0;
    if (c.bad || left <= FADE * speedAt(c, c.v.currentTime)) {
      const n = following(now);
      load(n);
      if (ready(n)) show(n);
      else if (c.v && c.v.currentTime >= c.to) c.v.pause();   /* hold the frame until the next clip has loaded */
    }
  }

  function setPaused(p) {
    paused = p;
    playBtn.textContent = p ? 'Play' : 'Pause';
    if (now >= 0 && CUTS[now].v) p ? CUTS.forEach(c => c.v && c.v.pause()) : run(CUTS[now].v);
  }
  playBtn.addEventListener('click', () => setPaused(!paused));
  tabEls.forEach((t, n) => t.addEventListener('click', () => jump(CHAPTERS[n].cuts[0])));
  const sync = v => { visible = v; if (now < 0 || paused) return; v ? run(CUTS[now].v) : CUTS.forEach(c => c.v && c.v.pause()); };
  new IntersectionObserver(e => sync(e[0].isIntersecting && !document.hidden), { threshold: .05 }).observe(root);
  document.addEventListener('visibilitychange', () => sync(!document.hidden));
  glass.addEventListener('click', e => {
    const a = e.target.closest('[data-ask]'), box = document.querySelector('#enquiry').elements.message;
    if (a && !box.value) box.value = a.dataset.ask;
  });

  $('.film-bar').hidden = false;
  caption(0, !still);
  setPaused(still);
  jump(0);
  requestAnimationFrame(tick);
})();
