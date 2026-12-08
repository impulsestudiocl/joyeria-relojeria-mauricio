// Buscador instantáneo del sitio: productos, servicios, categorías e información práctica.
import { norm } from './catalog.js';

export function initSearch(catalog) {
  const box = document.querySelector('[data-search]');
  if (!box) return;
  const input = box.querySelector('[data-search-input]');
  const list = box.querySelector('[data-search-results]');
  const data = catalog?.data;
  const catName = (id) => data?.categorias.find((c) => c.id === id)?.nombre || '';

  const index = [
    { kind: 'Servicio', title: 'Cambio de pila', sub: 'Consulta en 4 pasos por WhatsApp', href: '#reparaciones', service: 'Cambio de pila', ico: '01', keys: 'pila bateria reloj detenido atrasa' },
    { kind: 'Servicio', title: 'Cambio y ajuste de correas', sub: 'Consulta en 4 pasos por WhatsApp', href: '#reparaciones', service: 'Cambio de correa', ico: '02', keys: 'correa malla cuero ajuste largo hebilla' },
    { kind: 'Servicio', title: 'Mantención y reparación de relojes', sub: 'Consulta en 4 pasos por WhatsApp', href: '#reparaciones', service: 'Reparación de reloj', ico: '03', keys: 'reparacion mantencion arreglo no funciona cristal' },
    { kind: 'Información', title: 'Horario de atención', sub: 'Lun a vie 9:00–19:00 · Sáb 10:00–14:00 (publicado)', href: '#contacto', ico: 'H', keys: 'horario abierto hora atencion sabado domingo' },
    { kind: 'Información', title: 'Cómo llegar', sub: 'Av. Pedro de Valdivia 3403 · Metro Ñuñoa', href: '#contacto', ico: 'M', keys: 'direccion ubicacion mapa metro nunoa llegar donde' },
    { kind: 'Información', title: 'Catálogo de WhatsApp', sub: 'Abre el catálogo del local en WhatsApp', href: 'https://wa.me/c/56987136891', ext: true, ico: 'W', keys: 'whatsapp catalogo contacto telefono' },
    { kind: 'Información', title: 'Instagram', sub: '@joyeriayrelojeriamauricio', href: 'https://www.instagram.com/joyeriayrelojeriamauricio/', ext: true, ico: 'IG', keys: 'instagram redes fotos' },
    ...(data?.categorias || []).map((c) => ({ kind: 'Categoría', title: c.nombre, sub: 'Ver en el catálogo', href: '#catalogo', filterCat: c.id, img: `assets/images/productos/${c.imagen}-a-480.webp`, keys: c.nombre })),
    ...(data?.productos || []).map((p) => ({ kind: 'Pieza demo', title: p.nombre, sub: `${catName(p.categoria)} · ${p.material}`, open: p.id, img: `assets/images/productos/${p.imagen}-a-480.webp`, keys: [p.material, catName(p.categoria), ...(p.etiquetas || [])].join(' ') })),
  ].map((it) => ({ ...it, hay: norm(`${it.title} ${it.sub} ${it.keys}`) }));

  let sel = -1, results = [], lastFocus = null;
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const hl = (s, terms) => {
    let out = esc(s);
    terms.forEach((t) => {
      if (t.length < 2) return;
      const i = norm(s).indexOf(t);
      if (i >= 0) out = esc(s.slice(0, i)) + '<mark>' + esc(s.slice(i, i + t.length)) + '</mark>' + esc(s.slice(i + t.length));
    });
    return out;
  };

  function render() {
    const terms = norm(input.value).split(/\s+/).filter(Boolean);
    results = terms.length ? index.filter((it) => terms.every((t) => it.hay.includes(t))).slice(0, 9) : index.slice(0, 5);
    sel = results.length ? 0 : -1;
    list.innerHTML = results.length ? results.map((it, i) => {
      const media = it.img ? `<img src="${it.img}" alt="" width="56" height="56" loading="lazy">` : `<span class="s-ico" aria-hidden="true">${it.ico}</span>`;
      const attrs = it.open ? `data-open="${it.open}"` : it.filterCat ? `data-filter-cat="${it.filterCat}"` : it.service ? `data-service="${it.service}"` : '';
      const tag = it.open ? 'button type="button"' : `a href="${it.href}"${it.ext ? ' target="_blank" rel="noopener"' : ''}`;
      const close = it.open ? 'button' : 'a';
      return `<li role="option" id="sr-${i}" aria-selected="${i === sel}"><${tag} ${attrs} data-sr>${media}<span><span class="s-title">${hl(it.title, terms)}</span><span class="s-sub">${esc(it.sub)}</span></span><span class="s-kind">${it.kind}</span></${close}></li>`;
    }).join('') : `<li class="search__empty">Sin resultados para «${esc(input.value)}». Prueba con «reloj», «plata» o «pila», o escríbenos por WhatsApp.</li>`;
    input.setAttribute('aria-activedescendant', sel >= 0 ? `sr-${sel}` : '');
  }
  const mark = () => list.querySelectorAll('[role="option"]').forEach((li, i) => li.setAttribute('aria-selected', String(i === sel)));

  function open(q = '') {
    lastFocus = document.activeElement;
    box.hidden = false; document.body.style.overflow = 'hidden';
    input.value = q; render();
    requestAnimationFrame(() => input.focus());
  }
  function close() {
    box.hidden = true; document.body.style.overflow = '';
    lastFocus?.focus?.({ preventScroll: true });
  }

  document.querySelectorAll('[data-search-open]').forEach((b) => b.addEventListener('click', () => open()));
  box.querySelector('[data-search-close]').addEventListener('click', close);
  box.addEventListener('click', (e) => {
    if (e.target === box) return close();
    const s = e.target.closest('[data-q]'); if (s) { input.value = s.dataset.q; render(); input.focus(); return; }
    if (e.target.closest('[data-sr]')) setTimeout(close, 0);
  });
  input.addEventListener('input', render);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(results.length - 1, sel + 1); mark(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, sel - 1); mark(); }
    else if (e.key === 'Enter' && sel >= 0) { e.preventDefault(); list.querySelectorAll('[data-sr]')[sel]?.click(); }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !box.hidden) close();
    const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName);
    if (((e.key === 'k' && (e.ctrlKey || e.metaKey)) || (e.key === '/' && !typing)) && box.hidden) { e.preventDefault(); open(); }
  });
}
