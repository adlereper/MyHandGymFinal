import { dayKey, dayLabel, dayTile, dayStartMs, ecuadorParts, formatTime, longDate, nextDayKeys } from '../time';

// 2026-12-14 es lunes. 11:30 UTC = 06:30 en Ecuador (UTC-5).
const MON_0630 = '2026-12-14T11:30:00Z';

describe('hora de Ecuador', () => {
  it('convierte UTC a hora local', () => expect(formatTime(MON_0630)).toBe('06:30'));
  it('una clase de las 19:30 locales cae al día siguiente en UTC pero el mismo día aquí', () => {
    expect(dayKey('2026-12-15T00:30:00Z')).toBe('2026-12-14');
    expect(formatTime('2026-12-15T00:30:00Z')).toBe('19:30');
  });
  it('identifica el día de la semana', () => expect(ecuadorParts(MON_0630).weekday).toBe(1));
  it('formatea la fecha larga en español', () => expect(longDate('2026-12-16T23:00:00Z')).toBe('miércoles 16 de diciembre'));
  it('el inicio del día local es 05:00 UTC', () => expect(new Date(dayStartMs('2026-12-14')).toISOString()).toBe('2026-12-14T05:00:00.000Z'));
});

describe('días del calendario', () => {
  const now = Date.parse('2026-12-14T15:00:00Z'); // lunes 10:00 en Ecuador
  it('genera 7 días empezando hoy', () => {
    const days = nextDayKeys(now, 7);
    expect(days).toHaveLength(7);
    expect(days[0]).toBe('2026-12-14');
    expect(days[6]).toBe('2026-12-20');
  });
  it('etiqueta Hoy, Mañana y los demás con día y número', () => {
    expect(dayLabel('2026-12-14', now)).toBe('Hoy');
    expect(dayLabel('2026-12-15', now)).toBe('Mañana');
    expect(dayLabel('2026-12-17', now)).toBe('jue 17');
  });
  it('de noche en Ecuador (UTC ya es el día siguiente) sigue siendo hoy', () => {
    const lateNight = Date.parse('2026-12-15T03:00:00Z'); // lunes 22:00 en Ecuador
    expect(nextDayKeys(lateNight, 2)).toEqual(['2026-12-14', '2026-12-15']);
  });
});

describe('cuadritos de día', () => {
  const now = Date.parse('2026-12-14T15:00:00Z'); // lunes 14
  it('hoy se muestra como "Hoy" con su número', () => expect(dayTile('2026-12-14', now)).toMatchObject({ top: 'Hoy', number: 14, isToday: true }));
  it('otro día muestra el día de la semana', () => expect(dayTile('2026-12-17', now)).toMatchObject({ top: 'jue', number: 17, isToday: false }));
  it('describe el día completo para lectores de pantalla', () => expect(dayTile('2026-12-17', now).a11y).toBe('jueves 17 de diciembre'));
});
