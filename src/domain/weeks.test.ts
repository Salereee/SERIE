import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { addWeeks, trainingStats, weeksBetween } from './weeks';
import { startOfWeek } from './format';

// Tijuana cambia de horario el 8 de marzo y el 1 de noviembre de 2026.
beforeAll(() => {
  vi.stubEnv('TZ', 'America/Tijuana');
});
afterAll(() => {
  vi.unstubAllEnvs();
});

const at = (m: number, d: number, h = 12) => new Date(2026, m - 1, d, h).getTime();

describe('semanas de calendario', () => {
  it('la prueba corre con cambio de horario', () => {
    expect(new Date(at(3, 7)).getTimezoneOffset()).not.toBe(new Date(at(3, 9)).getTimezoneOffset());
  });

  it.each([
    ['marzo', 3, 11],
    ['noviembre', 11, 4],
  ])('cuenta y resta semanas a través del cambio de %s', (_, m, d) => {
    const now = at(m, d);
    for (let k = 0; k < 6; k++) {
      const then = at(m, d - 7 * k);
      expect(weeksBetween(then, now)).toBe(k);
      expect(addWeeks(startOfWeek(now), -k)).toBe(startOfWeek(then));
    }
  });

  it('separa domingo por la noche de lunes temprano', () => {
    expect(weeksBetween(at(3, 8, 23), at(3, 9, 0))).toBe(1);
  });
});

describe('constancia', () => {
  it('promedia solo las semanas desde la primera sesión', () => {
    const now = at(6, 11);
    expect(trainingStats([at(6, 8), at(6, 9), at(6, 10), at(6, 11)], now).perWeek).toBe(4);
    expect(trainingStats([at(6, 1), at(6, 3), at(6, 8), at(6, 9)], now).perWeek).toBe(2);
  });

  it('con más historial promedia las últimas 8 semanas', () => {
    const now = at(6, 11);
    const dates = Array.from({ length: 12 }, (_, k) => [at(6, 8 - 7 * k), at(6, 9 - 7 * k)]).flat();
    expect(trainingStats(dates, now).perWeek).toBe(2);
    expect(trainingStats([at(1, 5)], now).perWeek).toBe(0);
  });

  it('la racha cruza el cambio de horario y tolera la semana en curso vacía', () => {
    // Lunes a las 00:00: el límite exacto de la semana.
    const mondays = [at(2, 23, 0), at(3, 2, 0), at(3, 9, 0)];
    expect(trainingStats(mondays, at(3, 11)).streak).toBe(3);
    expect(trainingStats(mondays, at(3, 18)).streak).toBe(3);
    expect(trainingStats(mondays, at(3, 25)).streak).toBe(0);
  });

  it('sin sesiones todo es cero', () => {
    expect(trainingStats([], at(6, 11))).toEqual({ last30: 0, perWeek: 0, streak: 0 });
  });
});
