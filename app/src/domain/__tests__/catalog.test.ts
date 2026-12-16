import { costLabel, filterSessions, groupByDay, SessionItem, spotsLabel } from '../catalog';

const base = { duration_min: 50, capacity: 10, instructor: 'X', class_type_id: 'c', tier: 'standard' as const, cost_credits: 1, description: '', taken: 0, free_spots: 10 };
const mk = (id: string, slug: string, iso: string, free = 10): SessionItem => ({ ...base, id, slug, name: slug, starts_at: iso, free_spots: free });

const items = [
  mk('3', 'zumba', '2026-12-15T23:00:00Z'), // mar 18:00
  mk('1', 'pilates', '2026-12-14T23:30:00Z'), // lun 18:30
  mk('2', 'pilates', '2026-12-16T01:00:00Z'), // mar 20:00
];

describe('catálogo (HU-05)', () => {
  it('sin filtros devuelve todo', () => expect(filterSessions(items, { slug: null, day: null })).toHaveLength(3));
  it('filtra por tipo (CA2)', () => expect(filterSessions(items, { slug: 'pilates', day: null }).map((s) => s.id)).toEqual(['1', '2']));
  it('filtra por día en hora de Ecuador', () => expect(filterSessions(items, { slug: null, day: '2026-12-15' }).map((s) => s.id).sort()).toEqual(['2', '3']));
  it('tipo sin clases devuelve vacío (CA4)', () => expect(filterSessions(items, { slug: 'zumba', day: '2026-12-14' })).toEqual([]));
  it('agrupa por día y ordena por hora', () => {
    const g = groupByDay(items);
    expect(g.map((x) => x.day)).toEqual(['2026-12-14', '2026-12-15']);
    expect(g[1].data.map((s) => s.id)).toEqual(['3', '2']);
  });
  it('cupos: Llena, singular y plural (CA3)', () => {
    expect(spotsLabel(0)).toBe('Llena');
    expect(spotsLabel(1)).toBe('1 cupo');
    expect(spotsLabel(5)).toBe('5 cupos');
  });
  it('costo en créditos (RN-03, RN-04)', () => {
    expect(costLabel(1)).toBe('1 crédito');
    expect(costLabel(2)).toBe('2 créditos');
  });
});
