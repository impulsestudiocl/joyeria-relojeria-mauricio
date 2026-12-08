// Navegación, menús, horario, mapa y enlaces de WhatsApp.
import { waLink, MENSAJES } from './config.js';
import { openStatus, santiagoNow } from './time.js';

export function initWhatsAppLinks() {
  document.querySelectorAll('[data-wa]').forEach((a) => {
    const msg = MENSAJES[a.dataset.wa];
    if (typeof msg === 'string') a.href = waLink(msg);
  });
}

export function initHeader() {
  const header = document.querySelector('[data-header]');
  if (!header) return;
  const onScroll = () => header.classList.toggle('is-scrolled', scrollY > 40);
  onScroll();
  addEventListener('scroll', onScroll, { passive: true });

  // Menús desplegables visuales
  const triggers = [...header.querySelectorAll('[data-mega]')];
  let openId = null, hoverTimer;
  const setOpen = (id) => {
    openId = id;
    triggers.forEach((t) => {
      const on = t.dataset.mega === id;
      t.setAttribute('aria-expanded', String(on));
      document.getElementById(t.dataset.mega).hidden = !on;
    });
    header.classList.toggle('is-mega', !!id);
  };
  let hoverOpenedAt = 0;
  triggers.forEach((t) => {
    t.addEventListener('click', () => {
      // Si el menú se abrió al pasar el cursor justo antes, el clic lo mantiene abierto
      if (openId === t.dataset.mega && performance.now() - hoverOpenedAt < 600) return;
      setOpen(openId === t.dataset.mega ? null : t.dataset.mega);
    });
    if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
      t.addEventListener('pointerenter', () => { clearTimeout(hoverTimer); if (openId !== t.dataset.mega) hoverOpenedAt = performance.now(); setOpen(t.dataset.mega); });
    }
  });
  header.addEventListener('pointerleave', () => { hoverTimer = setTimeout(() => setOpen(null), 220); });
  header.addEventListener('pointerenter', () => clearTimeout(hoverTimer));
  header.addEventListener('click', (e) => { if (e.target.closest('.mega a')) setOpen(null); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && openId) { const t = triggers.find((x) => x.dataset.mega === openId); setOpen(null); t?.focus(); }
  });
  document.addEventListener('click', (e) => { if (openId && !header.contains(e.target)) setOpen(null); });

  // Sección activa en la navegación
  const links = [...header.querySelectorAll('.nav__link')];
  const map = new Map();
  links.forEach((l) => {
    const ids = l.dataset.sections ? l.dataset.sections.split(' ') : [l.getAttribute('href')?.slice(1)];
    ids.filter(Boolean).forEach((id) => map.set(id, l));
  });
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting && map.has(en.target.id)) {
        links.forEach((l) => l.classList.remove('is-active'));
        map.get(en.target.id).classList.add('is-active');
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  map.forEach((_, id) => { const s = document.getElementById(id); if (s) io.observe(s); });
}

export function initMobileMenu() {
  const menu = document.getElementById('mobile-menu');
  const openBtn = document.querySelector('[data-menu-open]');
  if (!menu || !openBtn) return;
  const closeBtn = menu.querySelector('[data-menu-close]');
  const open = () => {
    menu.hidden = false; openBtn.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    closeBtn.focus();
    if (window.gsap && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      window.gsap.fromTo(menu, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 0.55, ease: 'power3.out' });
      window.gsap.fromTo(menu.querySelectorAll('.mobile-menu__list li'), { y: 24, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.05, delay: 0.15, duration: 0.5, ease: 'power3.out' });
    }
  };
  const close = () => {
    menu.hidden = true; openBtn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = ''; openBtn.focus({ preventScroll: true });
  };
  openBtn.addEventListener('click', open);
  closeBtn.addEventListener('click', close);
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) { menu.hidden = true; openBtn.setAttribute('aria-expanded', 'false'); document.body.style.overflow = ''; } });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) close(); });
  // Mantener el foco dentro del menú
  menu.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab') return;
    const f = [...menu.querySelectorAll('a, button')].filter((x) => x.offsetParent);
    if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f.at(-1).focus(); }
    else if (!e.shiftKey && document.activeElement === f.at(-1)) { e.preventDefault(); f[0].focus(); }
  });
}

export function initHours() {
  const render = () => {
    const now = santiagoNow();
    const st = openStatus(now);
    const dot = `<span class="status-dot${st.open ? '' : ' status-dot--closed'}" aria-hidden="true"></span>`;
    const hero = document.querySelector('[data-open-status]');
    if (hero) hero.querySelector('.hero__bar-label').innerHTML = `${dot} ${st.open ? 'Abierto ahora' : 'Cerrado ahora'}`;
    const heroText = document.querySelector('[data-open-text]');
    if (heroText) heroText.textContent = st.text.replace(/^(Abierto ahora|Cerrado) · /, '').replace(/^./, (c) => c.toUpperCase()) + ' · según horario publicado';
    const el = document.querySelector('[data-open-now]');
    if (el) el.innerHTML = `${dot}<span>${st.text} <span class="optional">(hora de Santiago, según horario publicado)</span></span>`;
    document.querySelectorAll('[data-hours] tr').forEach((tr) => {
      const d = tr.dataset.day;
      const today = d === '1-5' ? now.day >= 1 && now.day <= 5 : +d === now.day;
      tr.classList.toggle('is-today', today);
    });
  };
  render();
  setInterval(render, 30000);
}

export function initMap() {
  const map = document.querySelector('[data-map]');
  const btn = map?.querySelector('[data-map-load]');
  if (!btn) return;
  btn.addEventListener('click', () => {
    const f = document.createElement('iframe');
    f.title = 'Mapa de Av. Pedro de Valdivia 3403, Ñuñoa';
    f.loading = 'lazy';
    f.referrerPolicy = 'no-referrer-when-downgrade';
    f.src = 'https://www.google.com/maps?q=' + encodeURIComponent('Av. Pedro de Valdivia 3403, Ñuñoa, Región Metropolitana, Chile') + '&z=16&output=embed';
    f.addEventListener('error', () => { map.classList.remove('is-live'); btn.textContent = 'No se pudo cargar el mapa'; });
    map.appendChild(f);
    map.classList.add('is-live');
    f.focus();
  }, { once: true });
}

export function initMarquee() {
  const list = document.querySelector('[data-marquee]');
  if (!list || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  // Duplicar el contenido para un desplazamiento continuo sin saltos
  [...list.children].forEach((li) => { const c = li.cloneNode(true); c.setAttribute('aria-hidden', 'true'); list.appendChild(c); });
}
