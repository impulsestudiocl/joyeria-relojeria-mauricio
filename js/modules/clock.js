// Reloj de portada: esfera vectorial con agujas que viajan hasta la hora real de Santiago
// y luego siguen en tiempo real. Sin dependencias.
import { santiagoNow } from './time.js';

const NS = 'http://www.w3.org/2000/svg';
const C = 300; // centro del viewBox

function el(name, attrs) {
  const n = document.createElementNS(NS, name);
  for (const k in attrs) n.setAttribute(k, attrs[k]);
  return n;
}

function buildDial(svg) {
  // Rayos "sunburst" de la esfera
  const sb = svg.querySelector('[data-sunburst]');
  if (sb) {
    const frag = document.createDocumentFragment();
    for (let i = 0; i < 180; i++) {
      const a = (i / 180) * Math.PI * 2;
      const o = 0.025 + 0.05 * Math.abs(Math.sin(a * 1 + 0.6));
      frag.appendChild(el('line', { x1: C, y1: C, x2: C + Math.cos(a) * 240, y2: C + Math.sin(a) * 240, stroke: '#fff', 'stroke-opacity': o.toFixed(3), 'stroke-width': 1.1 }));
    }
    sb.appendChild(frag);
  }
  // Pista de minutos
  const ticks = svg.querySelector('[data-ticks]');
  if (ticks) {
    for (let i = 0; i < 60; i++) {
      if (i % 5 === 0) continue;
      const a = (i / 60) * Math.PI * 2;
      const r1 = 222, r2 = 230;
      ticks.appendChild(el('line', { x1: C + Math.sin(a) * r1, y1: C - Math.cos(a) * r1, x2: C + Math.sin(a) * r2, y2: C - Math.cos(a) * r2, stroke: '#d9bd85', 'stroke-opacity': '.75', 'stroke-width': 1.4 }));
    }
  }
  // Índices aplicados de latón (doble en las 12)
  const idx = svg.querySelector('[data-indices]');
  if (idx) {
    for (let i = 0; i < 12; i++) {
      const g = el('g', { transform: `rotate(${i * 30} ${C} ${C})` });
      const w = i % 3 === 0 ? 9 : 6, h = i % 3 === 0 ? 38 : 28;
      const mk = (x) => {
        g.appendChild(el('rect', { x: x - w / 2 + 1.5, y: 76 + 3, width: w, height: h, fill: '#000', opacity: '.35', rx: 1 }));
        g.appendChild(el('rect', { x: x - w / 2, y: 76, width: w, height: h, fill: 'url(#g-hand-a)', rx: 1 }));
      };
      if (i === 0) { mk(C - 7); mk(C + 7); } else mk(C);
      idx.appendChild(g);
    }
  }
}

const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export function initClock(root) {
  const wrap = root.querySelector('[data-clock]');
  if (!wrap) return;
  const svg = wrap.querySelector('svg');
  buildDial(svg);

  const hands = {
    h: svg.querySelector('[data-hand="h"]'), m: svg.querySelector('[data-hand="m"]'), s: svg.querySelector('[data-hand="s"]'),
  };
  const shadows = {
    h: svg.querySelector('[data-hand-shadow="h"]'), m: svg.querySelector('[data-hand-shadow="m"]'), s: svg.querySelector('[data-hand-shadow="s"]'),
  };
  const digital = root.querySelector('[data-digital]');
  const glass = svg.querySelector('[data-glass]');
  const orbit = root.querySelector('[data-orbit]');
  // El satélite de la órbita marca los segundos, como un segundero exterior
  const setOrbit = (deg) => orbit?.setAttribute('transform', `rotate(${deg.toFixed(2)} 340 340)`);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const set = (k, deg) => {
    const t = `rotate(${deg.toFixed(3)} ${C} ${C})`;
    hands[k].setAttribute('transform', t);
    shadows[k]?.setAttribute('transform', t);
  };
  const anglesNow = (smooth) => {
    const n = santiagoNow();
    const s = n.s + (smooth ? n.ms / 1000 : 0);
    const m = n.m + s / 60;
    const h = (n.h % 12) + m / 60;
    return { h: h * 30, m: m * 6, s: s * 6, n };
  };

  let lastLabel = '';
  const label = (n) => {
    const txt = `${n.h}:${String(n.m).padStart(2, '0')}`;
    if (txt === lastLabel) return;
    lastLabel = txt;
    if (digital) { digital.textContent = txt; digital.setAttribute('datetime', txt); }
    wrap.setAttribute('aria-label', `Reloj con la hora actual de Santiago de Chile: ${txt}`);
  };

  // Animación inicial: desde las 10:08:37 (pose clásica) hasta la hora real.
  const start = { h: 304, m: 52, s: 222 };
  let running = true, visible = true, raf = 0;

  const loop = () => {
    const a = anglesNow(true);
    set('h', a.h); set('m', a.m); set('s', a.s); setOrbit(a.s); label(a.n);
    if (running && visible) raf = requestAnimationFrame(loop);
  };
  const tickReduced = () => {
    const a = anglesNow(false);
    set('h', a.h); set('m', a.m); set('s', a.s); setOrbit(a.s); label(a.n);
  };

  if (reduce) {
    tickReduced();
    setInterval(tickReduced, 1000);
  } else {
    const dur = 2600, t0 = performance.now();
    const intro = (t) => {
      const p = Math.min(1, (t - t0) / dur), e = easeInOut(p);
      const a = anglesNow(true);
      // Siempre avanzar en sentido horario
      const fwd = (from, to, extra = 0) => { let d = ((to - from) % 360 + 360) % 360; return from + (d + extra) * e; };
      set('h', fwd(start.h, a.h)); set('m', fwd(start.m, a.m, 360)); set('s', fwd(start.s, a.s, 360)); setOrbit(fwd(0, a.s, 360));
      label(a.n);
      if (p < 1) raf = requestAnimationFrame(intro); else { wrap.classList.add('is-live'); loop(); }
    };
    raf = requestAnimationFrame(intro);

    // Pausar cuando no se ve (ahorra batería)
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && wrap.classList.contains('is-live')) { cancelAnimationFrame(raf); loop(); }
    });
    io.observe(wrap);
    document.addEventListener('visibilitychange', () => {
      running = !document.hidden;
      if (running && visible && wrap.classList.contains('is-live')) { cancelAnimationFrame(raf); loop(); }
    });

    // Inclinación sutil y reflejo del cristal que sigue al cursor (solo con puntero fino)
    if (matchMedia('(pointer: fine)').matches) {
      const hero = root;
      hero.addEventListener('pointermove', (ev) => {
        const r = wrap.getBoundingClientRect();
        const x = (ev.clientX - (r.left + r.width / 2)) / r.width;
        const y = (ev.clientY - (r.top + r.height / 2)) / r.height;
        wrap.style.transform = `rotateY(${(x * 7).toFixed(2)}deg) rotateX(${(-y * 7).toFixed(2)}deg)`;
        if (glass) glass.style.transform = `rotate(${(x * 14).toFixed(2)}deg)`;
      });
      hero.addEventListener('pointerleave', () => { wrap.style.transform = ''; if (glass) glass.style.transform = ''; });
    }
  }
}
