// Punto de entrada. Cada módulo es independiente: si uno falla, el resto sigue funcionando.
import { initClock } from './modules/clock.js';
import { initCatalog } from './modules/catalog.js';
import { initQuote } from './modules/quote.js';
import { initSearch } from './modules/search.js';
import { initMotion } from './modules/motion.js';
import { initHeader, initMobileMenu, initHours, initMap, initWhatsAppLinks, initMarquee } from './modules/ui.js';

const safe = (name, fn) => {
  try { return fn(); } catch (err) { console.error(`[Mauricio] Error en ${name}:`, err); return undefined; }
};

function boot() {
  safe('whatsapp', initWhatsAppLinks);
  safe('reloj', () => initClock(document.querySelector('.hero')));
  safe('encabezado', initHeader);
  safe('menú móvil', initMobileMenu);
  safe('horario', initHours);
  safe('mapa', initMap);
  safe('franja', initMarquee);
  const catalog = safe('catálogo', initCatalog);
  safe('cotizador', initQuote);
  safe('buscador', () => initSearch(catalog));
  safe('animaciones', initMotion);
}

// Los scripts clásicos con "defer" (GSAP, catálogo) se ejecutan antes que este módulo.
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
