// Auditoría automática con Playwright — Impulse Studio
// Uso: node tools/audit.mjs [url-base] [carpeta-capturas]
// Requiere: npm i -D playwright && npx playwright install chromium
import { chromium } from 'playwright';
import fs from 'node:fs';

const BASE = process.argv[2] || 'http://127.0.0.1:8100/';
const OUT = process.argv[3] || 'capturas';
fs.mkdirSync(OUT, { recursive: true });

const VIEWPORTS = [
  { name: '1920x1080', width: 1920, height: 1080 },
  { name: '1440x900', width: 1440, height: 900 },
  { name: '768x1024', width: 768, height: 1024, touch: true },
  { name: '390x844', width: 390, height: 844, touch: true, mobile: true },
  { name: '360x800', width: 360, height: 800, touch: true, mobile: true },
];

const report = { base: BASE, date: new Date().toISOString(), viewports: [], functional: {}, links: {} };
const browser = await chromium.launch();

async function scrollThrough(page) {
  await page.evaluate(async () => {
    const step = innerHeight * 0.6;
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 140)); }
    scrollTo(0, document.documentElement.scrollHeight); await new Promise((r) => setTimeout(r, 600));
    scrollTo(0, 0); await new Promise((r) => setTimeout(r, 500));
  });
}

for (const vp of VIEWPORTS) {
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, hasTouch: !!vp.touch, isMobile: !!vp.mobile, deviceScaleFactor: 1, locale: 'es-CL', timezoneId: 'America/Santiago' });
  const page = await ctx.newPage();
  const errors = [], failed = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  page.on('requestfailed', (r) => { if (r.url().startsWith(BASE)) failed.push(r.url()); });
  page.on('response', (r) => { if (r.url().startsWith(BASE) && r.status() >= 400) failed.push(`${r.status()} ${r.url()}`); });

  const t0 = Date.now();
  await page.goto(BASE, { waitUntil: 'load' });
  const loadMs = Date.now() - t0;
  await page.waitForTimeout(3200); // animación inicial del reloj
  await page.screenshot({ path: `${OUT}/${vp.name}-portada.png` });

  const perf = await page.evaluate(() => new Promise((res) => {
    let lcp = 0;
    try { new PerformanceObserver((l) => { for (const e of l.getEntries()) lcp = e.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true }); } catch {}
    setTimeout(() => {
      const nav = performance.getEntriesByType('navigation')[0];
      const bytes = performance.getEntriesByType('resource').reduce((s, r) => s + (r.transferSize || r.encodedBodySize || 0), 0) + (nav?.transferSize || 0);
      res({ lcp: Math.round(lcp), domContentLoaded: Math.round(nav?.domContentLoadedEventEnd || 0), kb: Math.round(bytes / 1024) });
    }, 300);
  }));

  await scrollThrough(page);
  const overflow = await page.evaluate(() => {
    const w = document.documentElement.clientWidth;
    const bad = [];
    document.querySelectorAll('body *').forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.width && (r.right > w + 1 || r.left < -1)) {
        // Ignorar elementos dentro de contenedores con desplazamiento intencional o transformados por GSAP
        if (el.closest('.chips, .rail, [data-atelier], .marquee, .cats__rail, .mega, .mobile-menu, dialog, .search, .clock, .hero__clock')) return;
        const cs = getComputedStyle(el);
        if (cs.position === 'fixed') return;
        bad.push(`${el.tagName.toLowerCase()}.${[...el.classList].join('.')} → ${Math.round(r.left)}..${Math.round(r.right)}`);
      }
    });
    return { scrollWidth: document.documentElement.scrollWidth, clientWidth: w, offenders: bad.slice(0, 12) };
  });
  const tinyText = await page.evaluate(() => {
    const out = new Set();
    document.querySelectorAll('main *, header *, footer *').forEach((el) => {
      if (!el.childNodes.length || ![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) return;
      if (el.closest('svg, [hidden], .sr-only')) return;
      const fs = parseFloat(getComputedStyle(el).fontSize);
      if (fs < 12 && el.offsetParent) out.add(`${el.tagName.toLowerCase()}.${el.className} ${fs}px`);
    });
    return [...out].slice(0, 10);
  });
  const smallTargets = await page.evaluate(() => {
    const out = [];
    document.querySelectorAll('a, button, input, select, textarea, [role="button"]').forEach((el) => {
      if (!el.offsetParent || el.closest('[hidden], .mega, footer .footer__legal, .search, dialog')) return;
      const r = el.getBoundingClientRect();
      if (r.width && r.height && (r.height < 40 || r.width < 40) && !el.closest('p')) out.push(`${el.tagName.toLowerCase()}.${el.className} ${Math.round(r.width)}×${Math.round(r.height)}`);
    });
    return out.slice(0, 10);
  });
  await page.screenshot({ path: `${OUT}/${vp.name}-completa.png`, fullPage: true });
  report.viewports.push({ ...vp, loadMs, perf, errors, failed, overflow, tinyText, smallTargets });
  await ctx.close();
}

// ---------- Pruebas funcionales (escritorio y móvil) ----------
for (const vp of [VIEWPORTS[1], VIEWPORTS[3]]) {
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, hasTouch: !!vp.touch, isMobile: !!vp.mobile, locale: 'es-CL', timezoneId: 'America/Santiago' });
  const page = await ctx.newPage();
  const res = {};
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message));
  // Bloquear navegaciones externas (WhatsApp, Google) durante las pruebas
  await page.route(/^(?!http:\/\/127\.0\.0\.1).*/, (r) => r.abort());
  await page.goto(BASE); await page.waitForTimeout(3200);

  // Reloj: ¿las agujas marcan la hora de Santiago?
  res.reloj = await page.evaluate(() => {
    const rot = (k) => parseFloat(document.querySelector(`[data-hand="${k}"]`).getAttribute('transform').match(/rotate\(([-\d.]+)/)[1]);
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'America/Santiago', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map((x) => [x.type, x.value]));
    const expM = (+p.minute) * 6, expH = ((+p.hour % 12) + (+p.minute) / 60) * 30;
    const dm = Math.abs(((rot('m') % 360) - expM + 540) % 360 - 180), dh = Math.abs(((rot('h') % 360) - expH + 540) % 360 - 180);
    return { santiago: `${p.hour}:${p.minute}`, digital: document.querySelector('[data-digital]').textContent, errorMinutero: +dm.toFixed(2), errorHorario: +dh.toFixed(2), ok: dm < 7 && dh < 4 };
  });
  const s1 = await page.evaluate(() => document.querySelector('[data-hand="s"]').getAttribute('transform'));
  await page.waitForTimeout(1100);
  const s2 = await page.evaluate(() => document.querySelector('[data-hand="s"]').getAttribute('transform'));
  res.reloj.tiempoReal = s1 !== s2;

  // Buscador
  if (vp.mobile) await page.click('[data-search-open]'); else { await page.keyboard.press('Control+k'); }
  await page.fill('[data-search-input]', 'pila');
  await page.waitForTimeout(200);
  res.buscador = { resultadosPila: await page.locator('[data-search-results] [role="option"]').count() };
  await page.fill('[data-search-input]', 'xyzqwe');
  res.buscador.mensajeSinResultados = await page.locator('.search__empty').isVisible();
  await page.keyboard.press('Escape');
  res.buscador.cierraConEsc = await page.locator('[data-search]').isHidden();

  // Menús
  if (vp.mobile) {
    await page.click('[data-menu-open]');
    res.menuMovil = await page.locator('#mobile-menu').isVisible();
    await page.screenshot({ path: `${OUT}/${vp.name}-menu.png` });
    await page.keyboard.press('Escape');
  } else {
    await page.evaluate(() => scrollTo(0, 0));
    await page.click('[data-mega="mega-joyeria"]');
    await page.waitForTimeout(400);
    res.megaMenu = await page.locator('#mega-joyeria').isVisible();
    await page.screenshot({ path: `${OUT}/${vp.name}-mega-menu.png` });
    await page.keyboard.press('Escape');
  }

  // Catálogo: filtros y búsqueda
  await page.locator('#catalogo').scrollIntoViewIfNeeded();
  await page.click('[data-chip="relojes"]');
  await page.waitForTimeout(500);
  res.catalogo = { relojes: await page.locator('.p-card:not(.is-hidden)').count() };
  await page.click('[data-chip=""]');
  await page.fill('[data-cat-search]', 'plata');
  await page.waitForTimeout(500);
  res.catalogo.busquedaPlata = await page.locator('.p-card:not(.is-hidden)').count();
  await page.fill('[data-cat-search]', '');
  await page.waitForTimeout(400);
  res.catalogo.todos = await page.locator('.p-card:not(.is-hidden)').count();

  // Ficha de producto
  await page.locator('.p-card__btn').first().click();
  await page.waitForTimeout(700);
  res.ficha = {
    abierta: await page.locator('dialog[open]').count() === 1,
    whatsapp: decodeURIComponent(await page.locator('[data-product-wa]').getAttribute('href')),
    relacionados: await page.locator('[data-product-related] li').count(),
  };
  await page.locator('[data-zoom]').click();
  res.ficha.zoom = await page.locator('[data-zoom].is-zoom').count() === 1;
  await page.screenshot({ path: `${OUT}/${vp.name}-ficha.png` });
  await page.keyboard.press('Escape');
  res.ficha.cierra = await page.locator('dialog[open]').count() === 0;

  // Cotizador completo
  await page.locator('#reparaciones').scrollIntoViewIfNeeded();
  await page.click('[data-q-next]');
  res.cotizador = { validaPaso1: await page.locator('[data-error="1"]').isVisible() };
  await page.locator('label.option:has(input[value="Cambio de pila"])').click();
  await page.click('[data-q-next]');
  await page.locator('label.option:has(input[value^="Reloj de pulsera análogo"])').click();
  await page.fill('#q-marca', 'Casio');
  await page.click('[data-q-next]');
  await page.locator('[data-sym="Se detuvo"]').click();
  await page.fill('#q-detalle', 'Se detuvo hace una semana');
  await page.click('[data-q-next]');
  await page.screenshot({ path: `${OUT}/${vp.name}-cotizador-revision.png` });
  await page.click('[data-q-next]');
  const href = await page.locator('[data-q-wa]').getAttribute('href');
  res.cotizador.paso5Visible = await page.locator('[data-step="5"]').isVisible();
  res.cotizador.enlace = href.slice(0, 40) + '…';
  res.cotizador.mensaje = decodeURIComponent(href.split('text=')[1] || '');
  res.cotizador.noNavegoSolo = page.url().startsWith(BASE);
  await page.screenshot({ path: `${OUT}/${vp.name}-cotizador-listo.png` });

  // Horario y enlaces de WhatsApp
  res.horario = await page.locator('[data-open-now]').innerText();
  res.enlacesWhatsApp = await page.evaluate(() => [...document.querySelectorAll('a[href*="wa.me"]')].every((a) => /^https:\/\/wa\.me\/(c\/)?56987136891/.test(a.href)));
  res.errores = errs;
  report.functional[vp.name] = res;
  await ctx.close();
}

// ---------- Enlaces y recursos ----------
{
  const page = await browser.newPage();
  await page.goto(BASE);
  const { anchors, locals, externals } = await page.evaluate(() => {
    const ids = new Set([...document.querySelectorAll('[id]')].map((e) => e.id));
    const anchors = [...document.querySelectorAll('a[href^="#"]')].map((a) => a.getAttribute('href')).filter((h) => h.length > 1 && !ids.has(h.slice(1)));
    const locals = [...new Set([...document.querySelectorAll('img[src], link[href], script[src], source[srcset]')].flatMap((e) => (e.getAttribute('src') || e.getAttribute('href') || '').split(',').map((s) => s.trim().split(' ')[0])).filter((u) => u && !/^(https?:|data:|#)/.test(u)))];
    const externals = [...new Set([...document.querySelectorAll('a[href^="http"]')].map((a) => a.href))];
    return { anchors, locals, externals };
  });
  const broken = [];
  for (const u of locals) { const r = await page.request.get(new URL(u, BASE).href); if (r.status() >= 400) broken.push(`${r.status()} ${u}`); }
  report.links = { anclasRotas: anchors, recursosLocalesRevisados: locals.length, recursosRotos: broken, externos: externals };
  await page.close();
}

await browser.close();
fs.writeFileSync(`${OUT}/auditoria.json`, JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
