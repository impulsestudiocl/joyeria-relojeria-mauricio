// Catálogo interactivo: colecciones, filtros, buscador, ficha con zoom y relacionados.
// Los datos vienen de data/catalogo.js (window.MAURICIO_CATALOGO).
import { waLink, MENSAJES } from './config.js';

const IMG = (name, v = 'a', w = 800) => `assets/images/productos/${name}-${v}-${w}.webp`;
export const norm = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const WA_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true" class="ico-wa"><path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3Z"/></svg>';

export function getData() {
  const d = window.MAURICIO_CATALOGO;
  if (!d || !Array.isArray(d.productos)) throw new Error('No se pudo cargar data/catalogo.js');
  return d;
}

export function initCatalog() {
  let data;
  try { data = getData(); } catch (e) {
    console.warn(e.message);
    const grid = document.querySelector('[data-cat-grid]');
    if (grid) grid.innerHTML = '<li class="catalog__empty">El catálogo no está disponible en este momento. Escríbenos por WhatsApp.</li>';
    return { open() {}, data: null };
  }
  const { categorias, productos, materiales } = data;
  const catById = Object.fromEntries(categorias.map((c) => [c.id, c]));
  const countBy = (id) => productos.filter((p) => p.categoria === id).length;

  // ---------- Colecciones (portada editorial) ----------
  const colGrid = document.querySelector('[data-collections]');
  if (colGrid) {
    colGrid.innerHTML = categorias.map((c, i) => `
      <li class="col-card" data-reveal>
        <a href="#catalogo" data-filter-cat="${c.id}">
          <div class="col-card__inner">
            <figure class="img-reveal">
              <img src="${IMG(c.imagen, i % 3 === 0 ? 'b' : 'a', i === 0 ? 800 : 480)}" srcset="${IMG(c.imagen, i % 3 === 0 ? 'b' : 'a', 480)} 480w, ${IMG(c.imagen, i % 3 === 0 ? 'b' : 'a', 800)} 800w" sizes="(min-width: 980px) ${i === 0 ? '40vw' : '30vw'}, 50vw" alt="" width="800" height="1000" loading="lazy" decoding="async">
              ${c.verificado ? '' : '<span class="tag tag--pending col-card__flag">Por confirmar</span>'}
            </figure>
            <div class="col-card__meta"><span class="col-card__name">${esc(c.nombre)}</span><span class="col-card__count">${countBy(c.id)} ${countBy(c.id) === 1 ? 'pieza' : 'piezas'} demo</span></div>
          </div>
        </a>
      </li>`).join('');
  }

  // ---------- Carrusel circular de categorías ----------
  const cats = document.querySelector('[data-cats]');
  if (cats) {
    cats.innerHTML = categorias.map((c) => `
      <li class="cat">
        <a href="#catalogo" data-filter-cat="${c.id}">
          <span class="cat__disc">
            <svg class="cat__ring" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48.5"/></svg>
            <img src="assets/images/categorias/${c.imagen}-480.webp" alt="" width="480" height="480" loading="lazy" decoding="async">
          </span>
          <span class="cat__name">${esc(c.nombre)}</span>
          ${c.verificado ? '' : '<span class="cat__flag">por confirmar</span>'}
        </a>
      </li>`).join('');
  }

  // ---------- Menús desplegables y menú móvil ----------
  document.querySelectorAll('[data-mega-grid]').forEach((ul) => {
    const g = ul.dataset.megaGrid;
    ul.innerHTML = categorias.filter((c) => c.grupo === g).map((c) => `
      <li><a class="mega__card" href="#catalogo" data-filter-cat="${c.id}"><figure><img src="${IMG(c.imagen, 'a', 480)}" alt="" width="480" height="600" loading="lazy" decoding="async"></figure><span>${esc(c.nombre)}</span></a></li>`).join('');
  });
  const mc = document.querySelector('[data-mobile-cats]');
  if (mc) mc.innerHTML = categorias.map((c) => `<li><a href="#catalogo" data-filter-cat="${c.id}"><img src="assets/images/categorias/${c.imagen}-480.webp" alt="" width="480" height="480" loading="lazy">${esc(c.nombre)}</a></li>`).join('');

  // ---------- Herramientas ----------
  const chips = document.querySelector('[data-cat-chips]');
  const sel = document.querySelector('[data-cat-material]');
  const search = document.querySelector('[data-cat-search]');
  const grid = document.querySelector('[data-cat-grid]');
  const countEl = document.querySelector('[data-cat-count]');
  const empty = document.querySelector('[data-cat-empty]');
  const state = { cat: '', group: '', mat: '', q: '', tag: '' };

  chips.innerHTML = [`<button type="button" class="chip" data-chip="" aria-pressed="true">Todo</button>`,
    ...categorias.map((c) => `<button type="button" class="chip" data-chip="${c.id}" aria-pressed="false">${esc(c.nombre)}</button>`)].join('');
  materiales.forEach((m) => sel.insertAdjacentHTML('beforeend', `<option value="${esc(m)}">${esc(m)}</option>`));

  grid.innerHTML = productos.map((p) => `
    <li class="p-card" data-id="${p.id}" data-reveal>
      <button type="button" class="p-card__btn" data-open="${p.id}" aria-label="Ver ${esc(p.nombre)}, ${esc(p.material)}">
        <span class="p-card__media">
          <img src="${IMG(p.imagen, 'a', 480)}" srcset="${IMG(p.imagen, 'a', 480)} 480w, ${IMG(p.imagen, 'a', 800)} 800w" sizes="(min-width: 1180px) 22vw, (min-width: 980px) 30vw, 46vw" alt="${esc(p.nombre)} (imagen ilustrativa)" width="800" height="1000" loading="lazy" decoding="async">
          <img class="is-alt" src="${IMG(p.imagen, 'b', 480)}" alt="" width="480" height="600" loading="lazy" decoding="async">
          ${p.ilustrativo ? '<span class="tag tag--demo">Ilustrativo</span>' : ''}
          <span class="p-card__quick" aria-hidden="true">Ver pieza</span>
        </span>
        <span class="p-card__body">
          <span class="p-card__mat">${esc(catById[p.categoria]?.nombre || '')} · ${esc(p.material)}</span>
          <span class="p-card__name">${esc(p.nombre)}</span>
          <span class="p-card__price">${p.precio ? esc(p.precio) : 'Consultar precio'}</span>
        </span>
      </button>
      <a class="p-card__wa" href="${waLink(MENSAJES.producto(p))}" target="_blank" rel="noopener">${WA_ICON} Consultar<span class="hide-sm"> disponibilidad</span></a>
    </li>`).join('');

  const cards = [...grid.querySelectorAll('.p-card')];
  const haystack = Object.fromEntries(productos.map((p) => [p.id, norm([p.nombre, p.material, catById[p.categoria]?.nombre, p.descripcion, ...(p.etiquetas || [])].join(' '))]));

  function apply() {
    const terms = norm(state.q).split(/\s+/).filter(Boolean);
    let n = 0;
    cards.forEach((card) => {
      const p = productos.find((x) => x.id === card.dataset.id);
      const ok = (!state.cat || p.categoria === state.cat)
        && (!state.group || catById[p.categoria]?.grupo === state.group)
        && (!state.mat || p.material === state.mat)
        && (!state.tag || (p.etiquetas || []).includes(state.tag))
        && terms.every((t) => haystack[p.id].includes(t));
      card.classList.toggle('is-hidden', !ok);
      if (ok) n++;
    });
    chips.querySelectorAll('.chip').forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.chip === state.cat && !state.group && !state.tag || (!state.cat && !state.group && !state.tag && c.dataset.chip === ''))));
    const scope = state.tag ? `Para regalar · ${state.tag}` : state.group ? (state.group === 'joyeria' ? 'Joyería' : 'Relojes') : (state.cat ? catById[state.cat].nombre : 'Todo el catálogo');
    countEl.textContent = `${scope} · ${n} ${n === 1 ? 'pieza' : 'piezas'} de demostración`;
    empty.hidden = n > 0;
  }
  const update = (fn) => {
    fn();
    if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      document.startViewTransition(() => apply());
    } else apply();
    // Las animaciones de aparición podrían dejar tarjetas ocultas: forzarlas visibles al filtrar
    cards.forEach((c) => { c.style.opacity = '1'; c.style.transform = 'none'; });
    window.ScrollTrigger?.refresh();
  };

  chips.addEventListener('click', (e) => {
    const b = e.target.closest('[data-chip]'); if (!b) return;
    update(() => { state.cat = b.dataset.chip; state.group = ''; state.tag = ''; });
  });
  sel.addEventListener('change', () => update(() => { state.mat = sel.value; }));
  let t;
  search.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => update(() => { state.q = search.value; }), 120); });

  // Enlaces externos que filtran (colecciones, mega menú, menú móvil)
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-filter-cat], [data-filter], [data-filter-tag]');
    if (!a) return;
    update(() => {
      state.tag = '';
      if (a.dataset.filterTag) { state.tag = a.dataset.filterTag; state.cat = ''; state.group = ''; }
      else if (a.dataset.filterCat) { state.cat = a.dataset.filterCat; state.group = ''; }
      else { state.group = a.dataset.filter; state.cat = ''; }
      state.q = ''; search.value = '';
    });
  });

  apply();

  // ---------- Ficha de producto ----------
  const dlg = document.querySelector('[data-product]');
  const stage = dlg.querySelector('[data-zoom]');
  const mainImg = dlg.querySelector('[data-product-img]');
  const thumbs = dlg.querySelector('[data-product-thumbs]');
  let lastFocus = null;

  function open(id, fromHash = false) {
    const p = productos.find((x) => x.id === id); if (!p) return;
    lastFocus = document.activeElement;
    dlg.querySelector('[data-product-cat]').textContent = `${catById[p.categoria]?.nombre || ''} · ${p.material}`;
    dlg.querySelector('[data-product-title]').textContent = p.nombre;
    dlg.querySelector('[data-product-desc]').textContent = p.descripcion;
    dlg.querySelector('[data-product-details]').innerHTML = (p.detalles || []).map((d) => `<li>${esc(d)}</li>`).join('');
    dlg.querySelector('[data-product-wa]').href = waLink(MENSAJES.producto(p));
    const views = [['a', 'Fondo porcelana'], ['b', 'Fondo esmalte']];
    const show = (v) => {
      mainImg.src = IMG(p.imagen, v, 800);
      mainImg.alt = `${p.nombre}, imagen ilustrativa (${v === 'a' ? 'fondo claro' : 'fondo verde'})`;
      thumbs.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === v)));
      stage.classList.remove('is-zoom');
    };
    thumbs.innerHTML = views.map(([v, l]) => `<button type="button" data-v="${v}" aria-label="${l}" aria-pressed="false"><img src="${IMG(p.imagen, v, 480)}" alt="" width="480" height="600"></button>`).join('');
    thumbs.onclick = (e) => { const b = e.target.closest('button'); if (b) show(b.dataset.v); };
    show('a');
    // Relacionados: misma categoría o mismo grupo
    const grupo = catById[p.categoria]?.grupo;
    const rel = productos.filter((x) => x.id !== p.id).sort((a, b) => (b.categoria === p.categoria) - (a.categoria === p.categoria) || (catById[b.categoria]?.grupo === grupo) - (catById[a.categoria]?.grupo === grupo)).slice(0, 6);
    dlg.querySelector('[data-product-related]').innerHTML = rel.map((r) => `<li><button type="button" data-open="${r.id}"><img src="${IMG(r.imagen, 'a', 480)}" alt="" width="480" height="600" loading="lazy"><span>${esc(r.nombre)}</span></button></li>`).join('');
    dlg.querySelector('.product__inner').scrollTop = 0; dlg.scrollTop = 0;
    if (!dlg.open) dlg.showModal();
    if (!fromHash) history.replaceState(null, '', `#pieza-${p.id}`);
  }
  function close() {
    dlg.close();
  }
  dlg.addEventListener('close', () => {
    if (location.hash.startsWith('#pieza-')) history.replaceState(null, '', '#catalogo');
    lastFocus?.focus?.({ preventScroll: true });
  });
  dlg.querySelector('[data-product-close]').addEventListener('click', close);
  dlg.addEventListener('click', (e) => { if (e.target === dlg) close(); });
  dlg.querySelector('[data-product-visit]').addEventListener('click', close);

  // Zoom: clic/toque para ampliar; mover para explorar el detalle
  const setOrigin = (e) => {
    const r = stage.getBoundingClientRect();
    stage.style.setProperty('--zx', `${((e.clientX - r.left) / r.width) * 100}%`);
    stage.style.setProperty('--zy', `${((e.clientY - r.top) / r.height) * 100}%`);
  };
  stage.addEventListener('click', (e) => { setOrigin(e); stage.classList.toggle('is-zoom'); });
  stage.addEventListener('pointermove', (e) => { if (stage.classList.contains('is-zoom')) setOrigin(e); });
  stage.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') stage.classList.remove('is-zoom'); });

  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-open]'); if (!b) return;
    e.preventDefault(); open(b.dataset.open);
  });

  const fromHash = () => { const m = location.hash.match(/^#pieza-(.+)$/); if (m) open(decodeURIComponent(m[1]), true); };
  fromHash();
  window.addEventListener('hashchange', fromHash);

  return { open, data };
}
