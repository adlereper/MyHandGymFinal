// Fechas en hora de Ecuador (America/Guayaquil = UTC-5, sin horario de verano). Funciones puras.
const OFFSET_MS = -5 * 60 * 60 * 1000;
const WEEKDAYS = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
const WEEKDAYS_LONG = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const MONTHS_SHORT = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

const pad = (n: number) => String(n).padStart(2, '0');

export function ecuadorParts(isoOrMs: string | number) {
  const ms = typeof isoOrMs === 'number' ? isoOrMs : Date.parse(isoOrMs);
  const d = new Date(ms + OFFSET_MS);
  return { year: d.getUTCFullYear(), month: d.getUTCMonth(), day: d.getUTCDate(), hour: d.getUTCHours(), minute: d.getUTCMinutes(), weekday: d.getUTCDay() };
}

/** Clave del día en hora de Ecuador: AAAA-MM-DD. */
export function dayKey(isoOrMs: string | number): string {
  const p = ecuadorParts(isoOrMs);
  return `${p.year}-${pad(p.month + 1)}-${pad(p.day)}`;
}

export function formatTime(iso: string): string {
  const p = ecuadorParts(iso);
  return `${pad(p.hour)}:${pad(p.minute)}`;
}

/** Instante UTC (ms) en que empieza ese día en Ecuador. */
export function dayStartMs(key: string): number {
  const [y, m, d] = key.split('-').map(Number);
  return Date.UTC(y, m - 1, d) - OFFSET_MS;
}

/** Las claves de los próximos n días, empezando hoy. */
export function nextDayKeys(nowMs: number, n: number): string[] {
  const start = dayStartMs(dayKey(nowMs));
  return Array.from({ length: n }, (_, i) => dayKey(start + i * 24 * 60 * 60 * 1000 + 60 * 60 * 1000));
}

/** "Hoy", "Mañana" o "mié 16". */
export function dayLabel(key: string, nowMs: number): string {
  const today = dayKey(nowMs);
  if (key === today) return 'Hoy';
  if (key === dayKey(dayStartMs(today) + 25 * 60 * 60 * 1000)) return 'Mañana';
  const p = ecuadorParts(dayStartMs(key) + 60 * 60 * 1000);
  return `${WEEKDAYS[p.weekday]} ${p.day}`;
}

/** "miércoles 16 de diciembre". */
export function longDate(iso: string): string {
  const p = ecuadorParts(iso);
  return `${WEEKDAYS_LONG[p.weekday]} ${p.day} de ${MONTHS[p.month]}`;
}

/** Datos para dibujar un cuadrito de día: "Hoy" o el día de la semana, y el número. */
export function dayTile(key: string, nowMs: number): { top: string; number: number; isToday: boolean; a11y: string } {
  const noon = dayStartMs(key) + 12 * 60 * 60 * 1000;
  const p = ecuadorParts(noon);
  const isToday = key === dayKey(nowMs);
  return { top: isToday ? 'Hoy' : WEEKDAYS[p.weekday], number: p.day, isToday, a11y: longDate(new Date(noon).toISOString()) };
}

/** "12 ene" */
export function shortDate(iso: string): string {
  const p = ecuadorParts(iso);
  return `${p.day} ${MONTHS_SHORT[p.month]}`;
}
