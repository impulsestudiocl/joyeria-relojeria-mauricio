// Animaciones con GSAP + ScrollTrigger. Si GSAP no carga o la persona prefiere
// movimiento reducido, todo el contenido queda visible y estático.

function splitWords(el) {
  if (el.dataset.splitDone) return [];
  const words = [];
  const walk = (node) => {
    [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
          const outer = document.createElement('span'); outer.className = 'split-line'; outer.style.display = 'inline-block';
          const inner = document.createElement('span'); inner.textContent = part;
          outer.appendChild(inner); frag.appendChild(outer); words.push(inner);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
    });
  };
  // Conserva el texto completo para lectores de pantalla
  el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
  walk(el);
  el.querySelectorAll('.split-line').forEach((s) => s.setAttribute('aria-hidden', 'true'));
  el.dataset.splitDone = '1';
  return words;
}

export function initMotion() {
  const gsap = window.gsap, ST = window.ScrollTrigger;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!gsap || !ST || reduce) return;
  gsap.registerPlugin(ST);
  document.documentElement.classList.add('js');

  // Portada
  const heroTitle = document.querySelector('.hero__title');
  const heroWords = heroTitle ? splitWords(heroTitle) : [];
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
  tl.from('.hero__clock .clock', { opacity: 0, scale: 0.94, duration: 1.6, ease: 'power2.out' }, 0)
    .from('.clock__orbit circle:not([data-orbit] circle)', { strokeDasharray: '0 2100', duration: 2.4, ease: 'power2.inOut', stagger: 0.2 }, 0.1)
    .from('.clock__orbit [data-orbit]', { opacity: 0, duration: 0.8 }, 1.6)
    .from('.clock__caption', { opacity: 0, y: 10, duration: 0.8 }, 1.2)
    .from(heroWords, { yPercent: 110, duration: 1.1, stagger: 0.07 }, 0.15)
    .to('.hero [data-reveal]', { opacity: 1, y: 0, duration: 0.9, stagger: 0.12 }, 0.5)
    .from('.hero__bar-item', { opacity: 0, y: 14, duration: 0.8, stagger: 0.08 }, 0.9);

  // Parallax suave del reloj al bajar
  gsap.to('.hero__clock', { yPercent: 12, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

  // Títulos por palabras
  document.querySelectorAll('[data-split]:not(.hero__title)').forEach((h) => {
    const w = splitWords(h);
    gsap.from(w, { yPercent: 110, duration: 1, stagger: 0.05, ease: 'power3.out', scrollTrigger: { trigger: h, start: 'top 88%' } });
  });

  // Aparición progresiva
  ST.batch('[data-reveal]:not(.hero [data-reveal])', {
    start: 'top 92%',
    onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 0.9, stagger: 0.08, ease: 'power3.out', overwrite: true }),
  });
  ST.batch('.img-reveal', {
    start: 'top 90%',
    onEnter: (els) => gsap.to(els, { clipPath: 'inset(0 0 0% 0)', duration: 1.3, stagger: 0.1, ease: 'power3.inOut' }),
  });

  // Firma del pie: sube y se aclara al llegar
  gsap.from('[data-footer-mark]', { yPercent: 45, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.footer', start: 'top bottom', end: 'bottom bottom', scrub: true } });

  // Círculos de categoría: entrada escalonada con leve escala
  gsap.from('.cat__disc', { scale: 0.86, opacity: 0, duration: 1.1, stagger: 0.07, ease: 'power3.out', scrollTrigger: { trigger: '.cats__rail', start: 'top 85%' } });

  // Parallax de imágenes
  document.querySelectorAll('[data-parallax] img').forEach((img) => {
    gsap.fromTo(img, { yPercent: -6, scale: 1.12 }, { yPercent: 6, scale: 1.12, ease: 'none', scrollTrigger: { trigger: img.closest('[data-parallax]'), scrub: true } });
  });

  // Editorial de relojería: recorrido horizontal fijado (solo escritorio)
  const mm = gsap.matchMedia();
  mm.add('(min-width: 981px)', () => {
    const section = document.querySelector('.atelier');
    const track = document.querySelector('[data-atelier]');
    if (!section || !track) return;
    const bar = document.createElement('div'); bar.className = 'atelier__progress'; bar.innerHTML = '<span></span>';
    section.appendChild(bar);
    const dist = () => Math.max(0, track.scrollWidth - innerWidth);
    const tween = gsap.to(track, {
      x: () => -dist(), ease: 'none',
      scrollTrigger: { trigger: section, start: 'top top', end: () => `+=${dist()}`, pin: true, scrub: 0.6, invalidateOnRefresh: true, anticipatePin: 1 },
    });
    gsap.to(bar.firstChild, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: section, start: 'top top', end: () => `+=${dist()}`, scrub: true } });
    track.querySelectorAll('.atelier__fig img').forEach((img) => {
      gsap.fromTo(img, { scale: 1.15 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: img, containerAnimation: tween, start: 'left right', end: 'center center', scrub: true } });
    });
    return () => bar.remove();
  });
  mm.add('(max-width: 980px)', () => {
    document.querySelectorAll('.atelier__panel').forEach((p) => {
      gsap.from(p, { opacity: 0, y: 40, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: p, start: 'top 85%' } });
    });
  });

  addEventListener('load', () => ST.refresh());
}
