import { SessionItem } from '../catalog';
import { capitalizeFirst, fallbackSessions, parseRecommendations, whenLabel } from '../recommendations';

const item = (over: Record<string, unknown> = {}) => ({
  session_id: 's1', slug: 'pilates', name: 'Pilates', tier: 'standard', cost_credits: 1, starts_at: '2026-12-16T01:00:00Z',
  duration_min: 55, instructor: 'X', free_spots: 5, reason: 'porque sueles ir a Pilates los martes por la noche', affordable: true, ...over,
});

describe('respuesta del recomendador (HU-12)', () => {
  it('lee una respuesta personalizada', () => {
    const r = parseRecommendations({ personalized: true, items: [item()] });
    expect(r?.personalized).toBe(true);
    expect(r?.items[0].name).toBe('Pilates');
  });
  it('plan B: respuesta no personalizada (CA3)', () => expect(parseRecommendations({ personalized: false, items: [item()] })?.personalized).toBe(false));
  it('descarta elementos incompletos sin romper', () => expect(parseRecommendations({ personalized: true, items: [item(), { name: 'roto' }, null] })?.items).toHaveLength(1));
  it('forma inesperada devuelve null (activa el plan B de la app)', () => {
    expect(parseRecommendations(null)).toBeNull();
    expect(parseRecommendations({ items: [] })).toBeNull();
    expect(parseRecommendations({ personalized: true, items: 'x' })).toBeNull();
  });
  it('si falta "affordable" no avisa de falta de saldo', () => expect(parseRecommendations({ personalized: true, items: [item({ affordable: undefined })] })?.items[0].affordable).toBe(true));
  it('detecta cuando el saldo no alcanza', () => expect(parseRecommendations({ personalized: true, items: [item({ affordable: false })] })?.items[0].affordable).toBe(false));
});

describe('plan B sin recomendador (CA4)', () => {
  const s = (id: string, slug: string, iso: string, free = 5): SessionItem => ({
    id, slug, name: slug, starts_at: iso, duration_min: 50, capacity: 10, instructor: 'X', class_type_id: slug, tier: 'standard', cost_credits: 1, description: '', taken: 0, free_spots: free,
  });
  it('toma las más próximas con cupo, una por tipo, máximo 3', () => {
    const out = fallbackSessions([
      s('4', 'zumba', '2026-12-17T10:00:00Z'), s('1', 'pilates', '2026-12-15T10:00:00Z'), s('2', 'pilates', '2026-12-15T12:00:00Z'),
      s('3', 'hiit', '2026-12-16T10:00:00Z', 0), s('5', 'ciclismo', '2026-12-18T10:00:00Z'), s('6', 'aerobicos', '2026-12-19T10:00:00Z'),
    ]);
    expect(out.map((x) => x.id)).toEqual(['1', '4', '5']);
  });
  it('lista vacía si no hay clases', () => expect(fallbackSessions([])).toEqual([]));
});

describe('textos', () => {
  it('pone mayúscula inicial', () => expect(capitalizeFirst('porque sueles ir a Pilates')).toBe('Porque sueles ir a Pilates'));
  it('hora de la clase', () => expect(whenLabel('2026-12-16T01:00:00Z', Date.parse('2026-12-15T15:00:00Z'))).toBe('Hoy · 20:00'));
});
