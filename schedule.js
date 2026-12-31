export function timeToMinutes(timeStr) {
  if (!timeStr || typeof timeStr !== 'string') return null;
  const parts = timeStr.split(':').map(Number);
  if (parts.length < 2 || isNaN(parts[0]) || isNaN(parts[1])) return null;
  return parts[0] * 60 + parts[1];
}

/** minutes -> 'HH:MM' (clamped to a valid 24h time). */
export function minutesToTime(totalMinutes) {
  let total = Math.round(totalMinutes);
  total = Math.max(0, Math.min(23 * 60 + 59, total));
  const h = Math.floor(total / 60).toString().padStart(2, '0');
  const m = (total % 60).toString().padStart(2, '0');
  return `${h}:${m}`;
}

/** Snap minutes to the nearest 15-min boundary. */

export const slots = Array.from({length:4}, (_,i)=>minutesToTime(timeToMinutes('09:00')+30*i))
export const messages = {
  en:{title:'Studio appointments',demo:'Local demo · Reload to clear reservations.',book:'Reserve',taken:'Reserved',reset:'Reset'},
  uk:{title:'Запис у студію',demo:'Локальне демо · Перезавантажте для очищення.',book:'Записатися',taken:'Зайнято',reset:'Скинути'}
}
