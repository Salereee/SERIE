import { startOfWeek } from './format';

// Una semana de calendario no siempre dura 168 h: la del cambio de horario dura 167 o 169.
// Por eso se suman días con Date y las diferencias se redondean, nunca se truncan.
const WEEK_MS = 7 * 86400000;

/** La misma hora local, n semanas después (o antes, si n es negativo). */
export function addWeeks(t: number, n: number): number {
  const d = new Date(t);
  d.setDate(d.getDate() + n * 7);
  return d.getTime();
}

/** Semanas de calendario (de lunes a domingo) entre dos momentos: 0 si caen en la misma. */
export function weeksBetween(from: number, to: number): number {
  return Math.round((startOfWeek(to) - startOfWeek(from)) / WEEK_MS);
}

/** Constancia: sesiones en 30 días, promedio semanal (hasta 8 semanas) y semanas seguidas entrenando. */
export function trainingStats(dates: number[], now: number): { last30: number; perWeek: number; streak: number } {
  if (dates.length === 0) return { last30: 0, perWeek: 0, streak: 0 };
  const ages = dates.map((t) => weeksBetween(t, now));
  // Quien empezó hace 2 semanas se promedia entre 2, no entre 8.
  const span = Math.min(8, Math.max(1, Math.max(...ages) + 1));
  const trained = new Set(ages);
  let streak = 0;
  // La semana en curso aún puede llenarse: vacía, no rompe la racha.
  for (let w = trained.has(0) ? 0 : 1; trained.has(w); w++) streak++;
  return {
    last30: dates.filter((t) => t >= now - 30 * 86400000).length,
    perWeek: ages.filter((a) => a < span).length / span,
    streak,
  };
}
