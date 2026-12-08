// Asistente de consulta de reparación en 5 pasos.
// No envía nada: arma un mensaje y abre WhatsApp solo cuando la persona toca el botón.
// No guarda datos en servidores ni en el navegador.
import { waLink } from './config.js';

const SINTOMAS = {
  'Cambio de pila': ['Se detuvo', 'Atrasa', 'La pantalla está apagada', 'No sé si es la pila'],
  'Cambio de correa': ['Correa rota', 'Correa gastada', 'Quiero otro color o material', 'Ajustar el largo'],
  'Reparación de reloj': ['No funciona', 'Atrasa o adelanta', 'Cristal roto o rayado', 'Se empañó por dentro', 'La corona no gira', 'Mantención general'],
  'Otro servicio': ['Ajustar el largo', 'Revisión general', 'Otra consulta'],
};

export function initQuote() {
  const form = document.querySelector('[data-quote]');
  if (!form) return;
  const steps = [...form.querySelectorAll('[data-step]')];
  const dots = [...document.querySelectorAll('[data-step-dot]')];
  const next = form.querySelector('[data-q-next]');
  const back = form.querySelector('[data-q-back]');
  const symptomsBox = form.querySelector('[data-symptoms]');
  const detalle = form.querySelector('#q-detalle');
  const counter = form.querySelector('[data-count]');
  const summary = form.querySelector('[data-summary]');
  const preview = form.querySelector('[data-preview]');
  const waBtn = form.querySelector('[data-q-wa]');
  let current = 1;
  const picked = new Set();

  const val = (name) => form.elements[name]?.value?.trim?.() ?? '';
  const radio = (name) => form.querySelector(`input[name="${name}"]:checked`)?.value || '';

  function renderSymptoms() {
    const list = SINTOMAS[radio('servicio')] || SINTOMAS['Otro servicio'];
    [...picked].forEach((s) => { if (!list.includes(s)) picked.delete(s); });
    symptomsBox.innerHTML = list.map((s) => `<button type="button" class="chip" aria-pressed="${picked.has(s)}" data-sym="${s}">${s}</button>`).join('');
  }
  symptomsBox.addEventListener('click', (e) => {
    const b = e.target.closest('[data-sym]'); if (!b) return;
    const s = b.dataset.sym;
    picked.has(s) ? picked.delete(s) : picked.add(s);
    b.setAttribute('aria-pressed', String(picked.has(s)));
    hideError(3);
  });
  detalle.addEventListener('input', () => { counter.textContent = `${detalle.value.length} / 400`; hideError(3); });

  function message() {
    const nombre = val('nombre');
    const marca = val('marca');
    const lines = [
      `Hola${nombre ? `, soy ${nombre}` : ''}. Quiero consultar por un servicio de relojería:`,
      `• Servicio: ${radio('servicio')}`,
      `• Reloj: ${radio('tipo')}${marca ? ` (${marca})` : ''}`,
    ];
    if (picked.size) lines.push(`• Problema: ${[...picked].join(', ')}`);
    if (val('detalle')) lines.push(`• Detalle: ${val('detalle')}`);
    lines.push('', '¿Me pueden indicar valor aproximado y plazo? Gracias.');
    return lines.join('\n');
  }

  function renderSummary() {
    const rows = [
      ['Servicio', radio('servicio'), 1],
      ['Reloj', `${radio('tipo')}${val('marca') ? ` · ${val('marca')}` : ''}`, 2],
      ['Problema', [...picked].join(', ') || '—', 3],
      ['Detalle', val('detalle') || '—', 3],
    ];
    summary.innerHTML = rows.map(([k, v, s]) => `<dt>${k}</dt><dd><span>${v.replace(/[<>&]/g, '')}</span><button type="button" data-goto="${s}">Cambiar</button></dd>`).join('');
    preview.textContent = message();
  }
  summary.addEventListener('click', (e) => { const b = e.target.closest('[data-goto]'); if (b) go(+b.dataset.goto); });
  form.querySelector('#q-nombre').addEventListener('input', () => { preview.textContent = message(); });

  const showError = (n) => { const e = form.querySelector(`[data-error="${n}"]`); if (e) e.hidden = false; };
  function hideError(n) { const e = form.querySelector(`[data-error="${n}"]`); if (e) e.hidden = true; }
  form.addEventListener('change', (e) => {
    if (e.target.name === 'servicio') { hideError(1); renderSymptoms(); }
    if (e.target.name === 'tipo') hideError(2);
  });

  function valid(n) {
    if (n === 1 && !radio('servicio')) return showError(1), false;
    if (n === 2 && !radio('tipo')) return showError(2), false;
    if (n === 3 && !picked.size && val('detalle').length < 3) return showError(3), false;
    return true;
  }

  function go(n, focus = true) {
    current = n;
    steps.forEach((s) => { s.hidden = +s.dataset.step !== n; });
    dots.forEach((d) => {
      const k = +d.dataset.stepDot;
      d.classList.toggle('is-current', k === n);
      d.classList.toggle('is-done', k < n);
      if (k === n) d.setAttribute('aria-current', 'step'); else d.removeAttribute('aria-current');
    });
    back.hidden = n === 1 || n === 5;
    next.textContent = n === 4 ? 'Preparar mensaje' : 'Continuar';
    form.classList.toggle('is-done', n === 5);
    if (n === 3) renderSymptoms();
    if (n === 4) renderSummary();
    if (n === 5) waBtn.href = waLink(message());
    const step = steps.find((s) => +s.dataset.step === n);
    if (focus) {
      const target = n === 5 ? step : step.querySelector('legend') || step;
      if (target && !target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
      target?.focus({ preventScroll: true });
      const top = form.getBoundingClientRect().top;
      if (top < 0 || top > innerHeight * 0.6) form.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    }
    if (window.gsap && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      window.gsap.fromTo(step, { opacity: 0, x: 18 }, { opacity: 1, x: 0, duration: 0.45, ease: 'power2.out' });
    }
  }

  next.addEventListener('click', () => { if (valid(current)) go(current + 1); });
  back.addEventListener('click', () => go(Math.max(1, current - 1)));
  form.addEventListener('submit', (e) => { e.preventDefault(); if (current < 5 && valid(current)) go(current + 1); });
  form.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA' && e.target.tagName !== 'BUTTON' && e.target.tagName !== 'A') {
      e.preventDefault(); if (current < 5 && valid(current)) go(current + 1);
    }
  });

  form.querySelector('[data-q-copy]').addEventListener('click', async (e) => {
    const b = e.currentTarget;
    try { await navigator.clipboard.writeText(message()); b.textContent = 'Mensaje copiado'; }
    catch { b.textContent = 'No se pudo copiar'; }
    setTimeout(() => { b.textContent = 'Copiar mensaje'; }, 2200);
  });
  form.querySelector('[data-q-restart]').addEventListener('click', () => {
    form.reset(); picked.clear(); counter.textContent = '0 / 400'; go(1);
  });

  // Preseleccionar servicio desde otros enlaces (ej. «Cambio de pila» en el buscador)
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-service]'); if (!a) return;
    const input = form.querySelector(`input[name="servicio"][value="${a.dataset.service}"]`);
    if (input) { input.checked = true; renderSymptoms(); go(1, false); }
  });

  go(1, false);
}
