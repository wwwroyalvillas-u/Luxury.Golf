/* Builds the drone flight into any <section data-tour> once it is close to the screen,
   plays it only while it is visible, and keeps captions and buttons in step with it. */
const STOPS = [
  { t: 0, tab: 'Tee off', h: 'Your morning starts here', p: 'A clean drive down your own home course, and the ball lands on the green in front of the house.' },
  { t: 9.5, tab: 'Bungalow', h: 'The house at the end of the fairway', p: 'Two storeys, wide balconies and a lawn that runs down to the golf course.' },
  { t: 16.5, tab: 'Entrance', h: 'Doors that make an entrance', p: 'Timber doors more than five metres tall, opening from the terrace into the hall.' },
  { t: 25, tab: 'Hall', h: 'A hall as high as the house', p: 'Marble, warm timber and a chandelier hanging through both floors.' },
  { t: 32, tab: 'Theatre', h: 'Your own mini theatre', p: 'Eight recliners, a wall-wide screen and stars across the ceiling.' },
  { t: 45, tab: 'Gymnasium', h: 'A gym that looks over the pool', p: 'Treadmills, free weights and floor-to-ceiling glass.' },
  { t: 54.5, tab: 'Pool', h: 'And back out to the water', p: 'A swimming pool a few steps from the door, with the course beyond it.' }
];
/* Real footage of a golfer opens the flight. He strikes the ball at 3.65 s in the clip, which is 2.9 s in the flight,
   and the picture then dissolves into the drone view. To use your own golfer, change the links and LEAD (strike time minus 2.9). */
const GOLFER = { big: 'https://videos.pexels.com/video-files/38025677/16139363_2048_1080_24fps.mp4', small: 'https://videos.pexels.com/video-files/38025677/16139361_1366_720_24fps.mp4' };
const LEAD = .75, FADE = [3.9, 5.1];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

function setup(root) {
  root.innerHTML = `<div class="tour-wait">Preparing the flight</div><canvas role="img" aria-label="3D animation of a two-storey bungalow beside a golf course"></canvas><video class="tour-golfer" muted playsinline preload="auto" tabindex="-1" aria-hidden="true" src="${Math.min(innerWidth, innerHeight) < 700 ? GOLFER.small : GOLFER.big}#t=${LEAD}"></video>
    <div class="tour-in"><div class="tour-say">${STOPS.map((s, i) => `<div${i ? '' : ' class="on"'}><h3>${s.h}</h3><p>${s.p}</p></div>`).join('')}</div>
    <div class="tour-bar"><div class="tour-tabs">${STOPS.map((s, i) => `<button type="button" data-i="${i}" aria-label="${s.tab}"><i><b></b></i>${s.tab}</button>`).join('')}</div><button type="button" class="tour-play">Pause</button></div>
    <p class="tour-note">Artist’s impression. Final designs may differ.</p></div>`;
  const $ = s => root.querySelector(s), says = [...root.querySelectorAll('.tour-say > div')], bars = [...root.querySelectorAll('.tour-tabs b')], play = $('.tour-play');
  let tour, T = 0, L = 68, cur = -1, playing = !calm, visible = false, raf = 0, last = 0, held = 0, skip = false;
  const golfer = $('.tour-golfer'); golfer.muted = true; golfer.addEventListener('error', () => { skip = true; });
  /* put the footage where the flight is, fade it out and push it forward as the drone sets off */
  const smooth = (a, b) => { const k = Math.min(1, Math.max(0, (T - a) / (b - a))); return k * k * (3 - 2 * k); };
  function footage() { const o = skip ? 0 : 1 - smooth(...FADE); golfer.style.opacity = o; golfer.style.visibility = o ? 'visible' : 'hidden'; golfer.style.transform = `scale(${1 + .3 * smooth(3, 5.4)})`; }
  const cue = () => { held = 0; if (!skip && T < FADE[1]) golfer.currentTime = T + LEAD; else golfer.pause(); };
  function show() {
    let i = STOPS.length - 1; while (i && T < STOPS[i].t) i--;
    if (i !== cur) { cur = i; says.forEach((s, n) => s.classList.toggle('on', n === i)); }
    bars.forEach((b, n) => { const a = STOPS[n].t, e = STOPS[n + 1]?.t ?? L; b.style.transform = `scaleX(${Math.min(1, Math.max(0, (T - a) / (e - a)))})`; });
  }
  function loop(now) {
    raf = 0; if (!visible || document.hidden || !tour) return;
    const ms = last ? now - last : 16; last = now; const dt = Math.min(ms / 1000, .05);
    if (playing) {
      if (T < FADE[1] && !skip) {                            /* the footage keeps the time while it is on screen */
        if (golfer.readyState >= 3 && !golfer.seeking) { if (golfer.paused) golfer.play().catch(() => { skip = true; }); T = Math.max(T, golfer.currentTime - LEAD); held = 0; }
        else if ((held += dt) > 8) { skip = true; }
      } else { if (skip && T < FADE[0]) T = FADE[0]; T += dt; if (!golfer.paused) golfer.pause(); }
      if (T > L + 2) { T = 0; cue(); }
      tour.watch(ms);
    } else if (!golfer.paused) golfer.pause();
    footage();
    tour.draw(Math.min(T, L), playing ? dt : 0); show();
    if (playing) raf = requestAnimationFrame(loop);
  }
  const wake = () => { if (!raf) { last = 0; raf = requestAnimationFrame(loop); } };
  play.textContent = playing ? 'Pause' : 'Play';
  play.onclick = () => { playing = !playing; play.textContent = playing ? 'Pause' : 'Play'; wake(); };
  $('.tour-tabs').onclick = e => { const b = e.target.closest('button'); if (b) { T = STOPS[b.dataset.i].t + .01; cue(); wake(); } };
  document.addEventListener('visibilitychange', wake);
  new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; if (visible) wake(); else golfer.pause(); }, { threshold: .15 }).observe(root);
  new ResizeObserver(() => { if (tour) { tour.fit(); tour.draw(Math.min(T, L)); } }).observe(root);
  $('canvas').addEventListener('webglcontextlost', e => { e.preventDefault(); root.classList.remove('ready'); tour = null; $('.tour-wait').textContent = 'The 3D view stopped. Please refresh the page.'; });
  root.seek = t => { playing = false; play.textContent = 'Play'; T = t; cue(); golfer.pause(); if (tour) { tour.draw(T); footage(); show(); } };
  import('./tour.js').then(async m => { L = m.LENGTH; const t = await m.createTour($('canvas')); tour = t; root.tour = t; root.classList.add('ready'); wake(); })
    .catch(e => { console.warn('3D flight is off:', e); golfer.style.opacity = 0; $('.tour-wait').textContent = 'This device cannot show the 3D flight.'; });
}
const near = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { near.unobserve(e.target); setup(e.target); } }), { rootMargin: '600px' });
document.querySelectorAll('[data-tour]').forEach(el => near.observe(el));
