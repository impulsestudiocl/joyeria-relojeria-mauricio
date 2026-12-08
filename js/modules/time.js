// Hora real de Santiago de Chile mediante Intl.DateTimeFormat (respeta el horario de verano automáticamente).
import { NEGOCIO } from './config.js';

const fmt = new Intl.DateTimeFormat('en-GB', {
  timeZone: NEGOCIO.zonaHoraria,
  weekday: 'short', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
});
const DAYS = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

/** Devuelve { day, h, m, s, ms } en la zona horaria de Santiago. */
export function santiagoNow(date = new Date()) {
  const parts = {};
  for (const p of fmt.formatToParts(date)) parts[p.type] = p.value;
  return {
    day: DAYS[parts.weekday] ?? date.getDay(),
    h: Number(parts.hour) % 24,
    m: Number(parts.minute),
    s: Number(parts.second),
    ms: date.getMilliseconds(),
  };
}

const pad = (n) => String(n).padStart(2, '0');
export const hhmm = (h, m) => `${h}:${pad(m)}`;

/** Estado de apertura según el horario publicado. */
export function openStatus(now = santiagoNow()) {
  const H = NEGOCIO.horario;
  const mins = now.h * 60 + now.m;
  const today = H[now.day];
  if (today) {
    const [oh, om, ch, cm] = today;
    if (mins >= oh * 60 + om && mins < ch * 60 + cm) {
      return { open: true, text: `Abierto ahora · cierra a las ${hhmm(ch, cm)}` };
    }
    if (mins < oh * 60 + om) return { open: false, text: `Cerrado · abre hoy a las ${hhmm(oh, om)}` };
  }
  const names = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  for (let i = 1; i <= 7; i++) {
    const d = (now.day + i) % 7;
    if (H[d]) {
      const when = i === 1 ? 'mañana' : `el ${names[d]}`;
      return { open: false, text: `Cerrado · abre ${when} a las ${hhmm(H[d][0], H[d][1])}` };
    }
  }
  return { open: false, text: 'Consultar horario' };
}
