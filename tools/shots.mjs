// Capturas de entrega por sección. Uso: node tools/shots.mjs [url] [carpeta]
import { chromium } from 'playwright';
const URL = process.argv[2] || 'http://127.0.0.1:8100/';
const OUT = process.argv[3] || 'capturas';
const b = await chromium.launch();

async function session(prefix, vp, steps) {
  const ctx = await b.newContext({ viewport: vp, isMobile: vp.width < 700, hasTouch: vp.width < 1000, timezoneId: 'America/Santiago', locale: 'es-CL' });
  const p = await ctx.newPage();
  await p.route(/^(?!http:\/\/127\.0\.0\.1|http:\/\/localhost).*/, (r) => r.abort());
  await p.goto(URL); await p.waitForTimeout(3300);
  const to = async (sel, off = 0) => {
    await p.evaluate(async ([sel, off]) => {
      const el = document.querySelector(sel);
      const y = el.getBoundingClientRect().top + scrollY - 76 + off;
      for (let k = scrollY; Math.abs(k - y) > 10; k += Math.sign(y - k) * Math.min(400, Math.abs(y - k))) { scrollTo(0, k); await new Promise((r) => setTimeout(r, 60)); }
      scrollTo(0, y);
    }, [sel, off]);
    await p.waitForTimeout(1600);
  };
  for (const [name, fn] of steps) { await fn(p, to); await p.screenshot({ path: `${OUT}/${prefix}-${name}.png` }); }
  await ctx.close();
}

const quoteFlow = async (p, to) => {
  await to('#reparaciones');
  await p.locator('label.option:has(input[value="Cambio de pila"])').click();
  await p.click('[data-q-next]');
  await p.locator('label.option:has(input[value^="Reloj de pulsera análogo"])').click();
  await p.fill('#q-marca', 'Casio');
  await p.click('[data-q-next]');
  await p.locator('[data-sym="Se detuvo"]').click();
  await p.click('[data-q-next]');
  await p.waitForTimeout(400);
  await to('[data-quote]', -20);
};

await session('escritorio-1440', { width: 1440, height: 900 }, [
  ['portada', async () => {}],
  ['colecciones', (p, to) => to('#joyeria')],
  ['regalos', (p, to) => to('.gifts', 60)],
  ['catalogo', (p, to) => to('#catalogo', 40)],
  ['ficha', async (p) => { await p.locator('.p-card__btn').nth(6).click(); await p.waitForTimeout(900); }],
  ['relojeria', async (p, to) => { await p.keyboard.press('Escape'); await to('#relojeria', 700); }],
  ['cotizador', quoteFlow],
  ['nosotros', (p, to) => to('#nosotros')],
  ['contacto', (p, to) => to('#contacto')],
  ['menu-desplegable', async (p) => { await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(500); await p.click('[data-mega="mega-relojes"]'); await p.waitForTimeout(700); }],
  ['buscador', async (p) => { await p.keyboard.press('Escape'); await p.keyboard.press('Control+k'); await p.keyboard.type('reloj'); await p.waitForTimeout(500); }],
]);
await session('escritorio-1920', { width: 1920, height: 1080 }, [['portada', async () => {}]]);
await session('tablet-768', { width: 768, height: 1024 }, [['portada', async () => {}], ['catalogo', (p, to) => to('#catalogo', 60)]]);
await session('movil-390', { width: 390, height: 844 }, [
  ['portada', async () => {}],
  ['menu', async (p) => { await p.click('[data-menu-open]'); await p.waitForTimeout(1200); }],
  ['colecciones', async (p, to) => { await p.click('[data-menu-close]'); await to('#joyeria', 0); }],
  ['regalos', (p, to) => to('.gifts__copy', -20)],
  ['catalogo', (p, to) => to('.catalog__grid', -60)],
  ['ficha', async (p) => { await p.locator('.p-card__btn').nth(4).click(); await p.waitForTimeout(900); }],
  ['cotizador', async (p, to) => { await p.keyboard.press('Escape'); await quoteFlow(p, to); }],
  ['contacto', (p, to) => to('.visit__address', -40)],
]);
await session('movil-360', { width: 360, height: 800 }, [['portada', async () => {}]]);
await b.close();
