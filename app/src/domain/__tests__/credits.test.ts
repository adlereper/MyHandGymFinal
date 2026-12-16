import { daysUntil, expiringSoon, expiryText, formatPrice, Lot, newIdempotencyKey, pricePerCredit, summarizeBalance } from '../credits';
import { purchaseErrorMessage } from '../purchaseErrors';
import { shortDate } from '../time';

const NOW = Date.parse('2026-12-14T15:00:00Z');
const day = (n: number) => new Date(NOW + n * 24 * 60 * 60 * 1000).toISOString();
const lot = (id: string, remaining: number, expiresIn: number): Lot => ({ id, credits_total: 10, credits_remaining: remaining, expires_at: day(expiresIn) });

describe('saldo (HU-07)', () => {
  it('suma 5 + 10 = 15 y ordena por vencimiento (CA1)', () => {
    const s = summarizeBalance([lot('b', 10, 60), lot('a', 5, 30)], NOW);
    expect(s.total).toBe(15);
    expect(s.lots.map((l) => l.id)).toEqual(['a', 'b']);
  });
  it('no cuenta lotes vencidos ni vacíos (RN-06)', () => {
    expect(summarizeBalance([lot('x', 4, -1), lot('y', 0, 20), lot('z', 3, 5)], NOW).total).toBe(3);
  });
  it('sin lotes el saldo es 0 (CA3)', () => expect(summarizeBalance([], NOW)).toEqual({ total: 0, lots: [] }));
  it('avisa de lo que vence en menos de 7 días (CA2)', () => {
    const r = expiringSoon([lot('a', 5, 6), lot('b', 10, 60)], NOW);
    expect(r?.credits).toBe(5);
    expect(r?.firstExpiresAt).toBe(day(6));
  });
  it('no avisa si nada vence pronto o si ya venció', () => {
    expect(expiringSoon([lot('a', 5, 30)], NOW)).toBeNull();
    expect(expiringSoon([lot('a', 5, -2)], NOW)).toBeNull();
  });
  it('cuenta los días que faltan', () => {
    expect(daysUntil(day(30), NOW)).toBe(30);
    expect(daysUntil(day(-3), NOW)).toBe(0);
  });
  it('texto de vencimiento', () => expect(expiryText(day(30), NOW)).toBe('vence el 13 ene (en 30 días)'));
  it('fecha corta en hora de Ecuador', () => expect(shortDate('2026-01-12T03:00:00Z')).toBe('11 ene'));
});

describe('paquetes (HU-06, RN-01)', () => {
  it('formatea los precios con coma', () => {
    expect(formatPrice(800)).toBe('$8,00');
    expect(formatPrice(11000)).toBe('$110,00');
  });
  it('precio por crédito coincide con el caso de negocio', () => {
    expect(pricePerCredit(800, 1)).toBe('$8,00');
    expect(pricePerCredit(3500, 5)).toBe('$7,00');
    expect(pricePerCredit(6000, 10)).toBe('$6,00');
    expect(pricePerCredit(11000, 20)).toBe('$5,50');
  });
  it('las claves de compra son largas y distintas (CA4)', () => {
    const a = newIdempotencyKey();
    expect(a.length).toBeGreaterThanOrEqual(8);
    expect(newIdempotencyKey()).not.toBe(a);
  });
});

describe('errores de compra (CA3)', () => {
  it('paquete no disponible', () => expect(purchaseErrorMessage({ code: 'P0002', message: 'Paquete no disponible' })).toContain('ya no está disponible'));
  it('sesión vencida', () => expect(purchaseErrorMessage({ code: '28000' })).toContain('sesión expiró'));
  it('sin conexión', () => expect(purchaseErrorMessage({ message: 'Network request failed' })).toContain('Sin conexión'));
  it('error desconocido dice que el saldo no cambió', () => expect(purchaseErrorMessage({ message: 'boom' })).toContain('Tu saldo no cambió'));
});
