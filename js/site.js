(() => {
  const D = window.LG;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

  /* ---------- money ---------- */
  const rupees = n => '₹' + Math.round(n).toLocaleString('en-IN');
  const short = n => n >= 1e7 ? `₹${+(n / 1e7).toFixed(2)} crore` : `₹${+(n / 1e5).toFixed(2)} lakh`;

  function bungalowPrice(sqyd) {
    const r = D.rates;
    const base = sqyd * r.perSqYd, extra = sqyd * r.extraPerSqYd;
    return { base, extra, club: r.clubMembership, total: base + extra + r.clubMembership };
  }
  const listPrice = p => p.type === 'bungalow' ? bungalowPrice(p.sqyd).total : p.price;
  const net = n => D.offer.percent ? n * (1 - D.offer.percent / 100) : n;
  const offerText = () => D.offer.percent ? `${D.offer.percent}% off, best in the market` : D.offer.label;
  const priceHTML = (n, f = short) => D.offer.percent ? `<s>${f(n)}</s> ${f(net(n))}` : f(n);

  /* ---------- images ---------- */
  function src(ref, w) {
    const id = ref.slice(2);
    if (ref.startsWith('u:')) return `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=65`;
    if (ref.startsWith('p:')) return `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}`;
    return ref;
  }
  const img = (ref, alt, sizes = '(max-width: 700px) 100vw, 33vw') =>
    `<img loading="lazy" decoding="async" width="1200" height="800" alt="${esc(alt)}" src="${src(ref, 800)}" srcset="${[480, 800, 1200, 1800].map(w => `${src(ref, w)} ${w}w`).join(', ')}" sizes="${sizes}">`;

  const place = p => p.type === 'bungalow' ? 'NE3 Delhi–Meerut highway' : 'Sector 150, Noida';
  const facts = p => p.type === 'apartment'
    ? `${p.bhk} BHK, ${p.finish.toLowerCase()}`
    : `${p.sqyd.toLocaleString('en-IN')} sq yd, ${p.rooms} rooms${p.type === 'bungalow' ? ', swimming pool' : ''}`;

  const card = (p, sizes) => `
    <article class="card">
      <a href="#property/${p.id}">
        <div class="pic">${img(p.image, `${p.name}, representative photograph`, sizes)}<span class="tag">${esc(offerText())}</span></div>
        <h3>${esc(p.name)}</h3>
        <p class="facts">${esc(facts(p))}</p>
        ${p.type === 'villa' ? `<p class="facts">${esc(p.finish)}</p>` : ''}
        <p class="price">${priceHTML(listPrice(p))}</p>
        <span class="more">View details</span>
      </a>
    </article>`;

  const split = total => {
    const now = D.rates.payNow, t = net(total);
    return `<div class="split" style="--now:${now}%">
      <div><b>${now}% now</b><span>${rupees(t * now / 100)}</span></div>
      <div><b>${100 - now}% near possession</b><span>${rupees(t * (100 - now) / 100)}</span></div></div>`;
  };
  const breakdown = sqyd => {
    const b = bungalowPrice(sqyd), r = D.rates;
    return `<table><tbody>
      <tr><th scope="row">Price at ${rupees(r.perSqYd)} per sq yd</th><td>${rupees(b.base)}</td></tr>
      <tr><th scope="row">Extra charges at ${rupees(r.extraPerSqYd)} per sq yd</th><td>${rupees(b.extra)}</td></tr>
      <tr><th scope="row">Club membership</th><td>${rupees(b.club)}</td></tr>
      <tr class="sum"><th scope="row">Total</th><td>${priceHTML(b.total, rupees)}</td></tr>
    </tbody></table>`;
  };

  /* ---------- sample entries are never shown; a section with nothing real is hidden ---------- */
  for (const [key, box] of [['stats', '.stats'], ['testimonials', '#testimonials']]) {
    D[key] = D[key].filter(x => !x.sample);
    if (D[key].length) continue;
    $(box).hidden = true;
    $(`[data-island=${key}]`).removeAttribute('data-island');
  }

  /* ---------- islands: each is built only when you scroll near it ---------- */
  const ofType = t => D.properties.filter(p => p.type === t);
  const islands = {
    campus(el) {
      el.innerHTML = [
        ['u:1692087224072-83f25202ca4a', 'Golf course', 'Step out of the gate and on to the first tee.'],
        ['u:1758573951451-a6d625f124de', 'Stud farm', 'Horses, stables and riding within the campus.'],
        ['u:1757924330358-a48d65664dac', 'Club', 'Membership is part of every bungalow price.'],
        ['u:1515263487990-61b07816b324', 'Commercial spaces', 'Shops and services a short walk from home.']
      ].map(([i, t, d]) => `<figure>${img(i, `${t}, representative photograph`, '(max-width: 700px) 50vw, 25vw')}<figcaption><b>${t}</b>${d}</figcaption></figure>`).join('');
    },
    bungalows(el) {
      el.innerHTML = D.bungalowSizes.map(s => {
        const list = ofType('bungalow').filter(p => p.sqyd === s.sqyd);
        const total = bungalowPrice(s.sqyd).total;
        return `<section class="size" aria-label="${s.label} bungalows">
          <div class="size-info">
            <h3>${s.label}</h3>${s.note ? `<p class="facts">${s.note}</p>` : ''}
            <p class="big">${priceHTML(total)}</p>
            ${split(total)}
            <details><summary>How this price is made up</summary>${breakdown(s.sqyd)}</details>
          </div>
          <div class="size-cards n${list.length}">${list.map(p => card(p, '(max-width: 700px) 100vw, 28vw')).join('')}</div>
        </section>`;
      }).join('');
    },
    villas(el) { el.innerHTML = ofType('villa').map(p => card(p)).join(''); },
    apartments(el) { el.innerHTML = ofType('apartment').map(p => card(p, '(max-width: 700px) 100vw, 50vw')).join(''); },
    featured(el) {
      el.innerHTML = D.properties.filter(p => p.featured).map(p => `
        <a class="feat-item" href="#property/${p.id}">
          ${img(p.image, `${p.name}, representative photograph`)}
          <span class="feat-text"><b>${esc(p.name)}</b><span>${esc(place(p))}</span><span class="price">${priceHTML(listPrice(p))}</span></span>
        </a>`).join('');
    },
    stats(el) {
      el.innerHTML = D.stats.map(s => `<div class="stat"><b data-n="${s.value}">${s.value.toLocaleString('en-IN')}${s.suffix || ''}</b><span>${esc(s.label)}</span>${s.sample ? '<em>Sample figure</em>' : ''}</div>`).join('');
      if (calm) return;
      new IntersectionObserver((es, o) => {
        if (!es.some(e => e.isIntersecting)) return;
        o.disconnect();
        $$('[data-n]', el).forEach((b, i) => {
          const end = +b.dataset.n, t0 = performance.now(), sfx = D.stats[i].suffix || '';
          const tick = t => {
            const k = Math.min(1, Math.max(0, (t - t0) / 1100));
            b.textContent = Math.round(end * (1 - (1 - k) ** 3)).toLocaleString('en-IN') + sfx;
            if (k < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        });
      }, { threshold: .4 }).observe(el);
    },
    testimonials(el) {
      el.innerHTML = D.testimonials.map(t => `<figure class="quote">${t.sample ? '<em>Sample testimonial</em>' : ''}<blockquote>${esc(t.quote)}</blockquote><figcaption><b>${esc(t.name)}</b>${esc(t.detail)}</figcaption></figure>`).join('');
      const ctl = $('.car-ctl'), pauseBtn = $('[data-pause]');
      ctl.hidden = false;
      const step = d => {
        const w = el.children[0].getBoundingClientRect().width + parseFloat(getComputedStyle(el).columnGap || 0);
        const max = el.scrollWidth - el.clientWidth;
        let x = el.scrollLeft + d * w;
        if (d > 0 && el.scrollLeft >= max - 4) x = 0;
        if (d < 0 && el.scrollLeft <= 4) x = max;
        el.scrollTo({ left: x, behavior: calm ? 'auto' : 'smooth' });
      };
      let paused = calm, hover = false, seen = false;
      const label = () => { pauseBtn.textContent = paused ? 'Play' : 'Pause'; pauseBtn.setAttribute('aria-pressed', paused); };
      label();
      $('[data-prev]').onclick = () => { paused = true; label(); step(-1); };
      $('[data-next]').onclick = () => { paused = true; label(); step(1); };
      pauseBtn.onclick = () => { paused = !paused; label(); };
      el.onpointerenter = el.onfocus = () => hover = true;
      el.onpointerleave = el.onblur = () => hover = false;
      new IntersectionObserver(es => seen = es[0].isIntersecting).observe(el);
      setInterval(() => { if (!paused && !hover && seen && !document.hidden) step(1); }, 4500);
    }
  };

  function build(el) {
    if (el.dataset.built) return;
    el.dataset.built = '1';
    islands[el.dataset.island](el);
  }
  const buildAll = () => { $$('[data-island]').forEach(build); $$('[data-bg]').forEach(paint); };
  function paint(el) {
    if (el.style.backgroundImage) return;
    el.style.backgroundImage = `url("${src(el.dataset.bg, innerWidth > 900 ? 1800 : 900)}")`;
  }
  const near = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    near.unobserve(e.target);
    e.target.dataset.bg ? paint(e.target) : build(e.target);
  }), { rootMargin: '500px 0px' });
  $$('[data-island],[data-bg]').forEach(el => near.observe(el));

  /* ---------- the drone film ---------- */
  (function film() {
    const root = $('.film'), shots = $('.shots', root), glass = $('.glass', root);
    const tabs = $('.tabs', root), playBtn = $('.film-play', root), S = D.film;
    const net = navigator.connection || {};
    const slow = net.saveData || (net.effectiveType && net.effectiveType !== '4g');
    const pick = slow ? 2 : innerWidth < 900 ? 1 : 0;
    const POSTER_MS = 8000;           /* used if a clip cannot play */
    let cur = 0, playing = !calm && !net.saveData, visible = true, still = 0, last = 0, held = 0;

    glass.innerHTML = S.map((s, i) => `<div class="say${i ? '' : ' on'}"><p class="cap">${esc(s.caption)}</p><p>${esc(s.text)}</p><a class="link" href="${s.link[1]}" ${s.ask ? `data-mode="query" data-ask="${esc(s.ask)}"` : ''}>${esc(s.link[0])}</a></div>`).join('');
    tabs.innerHTML = S.map((s, i) => `<button type="button" data-i="${i}"><i><b></b></i>${esc(s.tab)}</button>`).join('');
    $('.film-bar', root).hidden = false;
    const says = $$('.say', glass), btns = $$('button', tabs), bars = $$('b', tabs);
    const layers = S.map((s, i) => {
      if (i === 0) return $('.shot', shots);
      const el = document.createElement('div');
      el.className = s.look ? `shot ${s.look}` : 'shot';
      return shots.appendChild(el);
    });
    const vids = [];

    function prepare(i, withVideo) {
      const s = S[i], el = layers[i];
      if (!$('img', el)) el.innerHTML = `<img alt="" src="${s.photo ? `${s.photo}?auto=format&fit=crop&w=${[2400, 1400, 1000][pick]}&q=75` : `${s.poster}?auto=compress&cs=tinysrgb&w=1600`}">`;
      if (!withVideo || vids[i] || !s.video) return;
      const v = vids[i] = document.createElement('video');
      v.muted = v.playsInline = true;
      v.setAttribute('muted', ''); v.setAttribute('playsinline', '');
      v.preload = 'auto';
      v.tabIndex = -1;
      v.addEventListener('loadedmetadata', () => { if (s.from) v.currentTime = s.from; });
      v.addEventListener('playing', () => v.classList.add('live'));
      v.addEventListener('error', () => { v.failed = true; });
      v.src = s.video[pick];
      el.appendChild(v);
    }
    const running = () => playing && visible && !document.hidden;
    function sync() {
      root.classList.toggle('paused', !running());
      vids.forEach((v, i) => {
        if (!v || v.failed) return;
        if (i === cur && running()) {
          v.playbackRate = S[i].speed;
          const p = v.play();
          if (p) p.catch(e => { if (e.name === 'NotAllowedError') { playing = false; label(); } });
        } else if (!layers[i].classList.contains('off') || i === cur) v.pause();
      });
    }
    const label = () => { playBtn.textContent = playing ? 'Pause' : 'Play'; };

    function go(i) {
      const prev = cur;
      cur = i; still = held = 0;
      $('.film-note', root).textContent = S[i].note || 'Representative footage';
      prepare(i, playing);
      const v = vids[i];
      if (v && v.readyState && i !== prev) v.currentTime = S[i].from;
      layers.forEach((l, n) => { l.classList.toggle('on', n === i); l.classList.toggle('off', n === prev && n !== i); });
      says.forEach((s, n) => { s.classList.toggle('on', n === i); s.inert = n !== i; });
      btns.forEach((b, n) => n === i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
      bars.forEach((b, n) => { b.style.transform = `scaleX(${n < i ? 1 : 0})`; });
      sync();
      /* let the outgoing shot keep moving through the dissolve, then rest it */
      setTimeout(() => layers.forEach((l, n) => { if (n !== cur) { l.classList.remove('off'); if (vids[n]) vids[n].pause(); } }), 1500);
    }

    function frame(t) {
      const dt = Math.min(100, t - last); last = t;
      if (running()) {
        const s = S[cur], v = vids[cur], next = (cur + 1) % S.length;
        const live = v && !v.failed && v.classList.contains('live');
        let k;
        if (live) k = (v.currentTime - s.from) / (s.to - s.from);
        else { still += dt; k = still / POSTER_MS; }
        bars[cur].style.transform = `scaleX(${Math.min(1, Math.max(0, k))})`;
        /* fetch the next clip only when this one is well under way */
        if (k > .35) prepare(next, true);
        if (k >= 1 || (live && v.ended)) {
          const nv = vids[next];
          held += dt;
          if (S[next].photo || (nv && nv.readyState >= 3) || (nv && nv.failed) || held > 5000) go(next);
        }
      }
      requestAnimationFrame(frame);
    }

    tabs.onclick = e => { const b = e.target.closest('button'); if (b) go(+b.dataset.i); };
    playBtn.onclick = () => { playing = !playing; label(); if (playing) prepare(cur, true); sync(); };
    glass.addEventListener('click', e => {
      const a = e.target.closest('[data-ask]'), box = $('#enquiry').elements.message;
      if (a && !box.value) box.value = a.dataset.ask;
    });
    document.addEventListener('visibilitychange', sync);
    new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; sync(); }, { threshold: .1 }).observe(root);
    new IntersectionObserver(es => $('.top').classList.toggle('over', es[es.length - 1].isIntersecting), { rootMargin: '-72px 0px 0px' }).observe(root);
    label();
    go(0);
    requestAnimationFrame(frame);
  })();

  /* ---------- static bits driven by data ---------- */
  $$('[data-offer]').forEach(el => el.textContent = offerText());
  const rera = [['Bungalow estate', D.rera.estate], ['Sector 150', D.rera.sector150]].filter(r => r[1]);
  if (rera.length) $('[data-rera]').textContent = rera.map(r => `${r[0]} RERA: ${r[1]}`).join('. ') + '. ';

  /* ---------- navigation ---------- */
  const menu = $('.menu-btn'), nav = $('#nav');
  const setMenu = open => { nav.classList.toggle('open', open); menu.setAttribute('aria-expanded', open); menu.textContent = open ? 'Close' : 'Menu'; };
  menu.onclick = () => setMenu(!nav.classList.contains('open'));
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  /* ---------- enquiry form ---------- */
  const form = $('#enquiry'), f = form.elements;
  const GENERAL = 'Not decided yet, please advise';
  const ESTATE = 'The golf bungalow estate, NE3';
  const title = p => `${p.name}, ${place(p)}`;
  f.property.innerHTML = [GENERAL, ESTATE, ...D.properties.map(title)].map(t => `<option>${esc(t)}</option>`).join('');
  const today = new Date();
  f.date.min = new Date(today - today.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);

  function setMode(m) {
    f.mode.value = m;
    $$('[data-visit]', form).forEach(l => { l.hidden = m !== 'visit'; $('input,select', l).disabled = m !== 'visit'; });
    $('.msg-label', form).textContent = m === 'visit' ? 'Anything we should know? (optional)' : 'Your question';
    f.message.required = m === 'query';
  }
  $$('[name=mode]', form).forEach(r => r.onchange = () => setMode(r.value));
  setMode('visit');

  form.addEventListener('submit', e => {
    e.preventDefault();
    const visit = f.mode.value === 'visit';
    const subject = visit ? 'Appointment request' : 'Property enquiry';
    const body = [
      `${subject} from Luxury.Golf`,
      `Name: ${f.name.value.trim()}`, `Phone: ${f.phone.value.trim()}`, `Property: ${f.property.value}`,
      visit && `Date: ${f.date.value.split('-').reverse().join('-')}`, visit && `Time: ${f.time.value}`,
      f.message.value.trim() && `Message: ${f.message.value.trim()}`
    ].filter(Boolean).join('\n');
    const email = e.submitter && e.submitter.value === 'email';
    if (email) location.href = `mailto:${D.contact.email}?subject=${encodeURIComponent(subject + ': ' + f.property.value)}&body=${encodeURIComponent(body)}`;
    else window.open(`https://wa.me/91${D.contact.phone}?text=${encodeURIComponent(body)}`, '_blank', 'noopener');
    $('.status', form).textContent = `Your message is ready in ${email ? 'your email app' : 'WhatsApp'}. Press send there to reach us. If nothing opened, call ${D.contact.phone}.`;
  });

  /* ---------- property detail, shareable as #property/<id> ---------- */
  const dlg = $('#detail');
  function openProperty(p) {
    const n = listPrice(p);
    dlg.innerHTML = `
      <button class="x" type="button" aria-label="Close">Close</button>
      <div class="d-main">${img(p.image, `${p.name}, representative photograph`, '(max-width: 900px) 100vw, 900px')}</div>
      <div class="d-thumbs">${D.gallery[p.type].map(g => img(g, 'Representative photograph', '300px')).join('')}</div>
      <div class="d-body">
        <div>
          <h2 id="detail-title">${esc(p.name)}</h2>
          <p class="facts">${esc(place(p))}${p.type === 'bungalow' ? ', 40 minutes from India Gate' : ''}</p>
          <p>${esc(p.text)}</p>
          <ul><li>${esc(facts(p))}</li>${p.finish && p.type === 'villa' ? `<li>${esc(p.finish)}</li>` : ''}
          <li>${p.type === 'bungalow' ? 'Golf course, stud farm, club and commercial spaces on campus' : 'Four golf courses in the near vicinity'}</li></ul>
        </div>
        <div>
          <p class="big">${priceHTML(n)}</p>
          <p class="offer">${esc(offerText())}</p>
          ${p.type === 'bungalow' ? split(n) + breakdown(p.sqyd) : ''}
          <div class="row"><a class="btn" href="#contact" data-mode="visit" data-about="${esc(title(p))}">Book a visit</a>
          <a class="link" href="#contact" data-mode="query" data-about="${esc(title(p))}">Ask about this home</a></div>
        </div>
      </div>`;
    if (!dlg.open) dlg.showModal();
    dlg.scrollTop = 0;
  }
  const closeDetail = () => {
    if (dlg.open) dlg.close();
  };
  dlg.addEventListener('close', () => {
    if (location.hash.startsWith('#property/')) history.replaceState(null, '', location.pathname + location.search);
  });
  dlg.addEventListener('click', e => { if (e.target === dlg || e.target.closest('.x')) closeDetail(); });

  function route() {
    const m = location.hash.match(/^#property\/(.+)$/);
    const p = m && D.properties.find(q => q.id === m[1]);
    if (p) openProperty(p); else closeDetail();
  }
  addEventListener('hashchange', route);

  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    setMenu(false);
    if (a.dataset.mode) setMode(a.dataset.mode);
    if (a.dataset.about) f.property.value = a.dataset.about;
    const id = a.getAttribute('href').slice(1);
    if (id.startsWith('property/')) return;
    const target = document.getElementById(id);
    if (!target) return;
    /* Build everything first so the page does not shift under the jump */
    e.preventDefault();
    buildAll();
    closeDetail();
    history.pushState(null, '', '#' + id);
    target.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
  });

  if (location.hash.length > 1) {
    if (location.hash.startsWith('#property/')) route();
    else { buildAll(); const t = document.getElementById(location.hash.slice(1)); if (t) t.scrollIntoView(); }
  }
})();
