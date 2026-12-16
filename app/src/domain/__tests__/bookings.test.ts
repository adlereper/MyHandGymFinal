import { bookingErrorMessage, bookingStatusLabel, cancelErrorMessage, MyBooking, refundDeadlineIso, refundStatus, splitBookings } from '../bookings';

const NOW = Date.parse('2026-12-14T15:00:00Z');
const hours = (h: number) => new Date(NOW + h * 3600 * 1000).toISOString();
const mk = (id: string, status: 'confirmed' | 'cancelled', startsInHours: number): MyBooking => ({
  booking_id: id, session_id: 's' + id, status, cost_credits: 1, no_refund: false, from_waitlist: false, qr_token: 'q' + id,
  created_at: hours(-100), cancelled_at: null, starts_at: hours(startsInHours), duration_min: 50, instructor: 'X', slug: 'pilates', name: 'Pilates', tier: 'standard',
});

describe('Mis reservas (HU-08 CA1, HU-11 CA1)', () => {
  const items = [mk('far', 'confirmed', 48), mk('near', 'confirmed', 5), mk('past', 'confirmed', -3), mk('canc', 'cancelled', 10)];
  it('separa próximas y ordena por cercanía', () => expect(splitBookings(items, NOW).upcoming.map((b) => b.booking_id)).toEqual(['near', 'far']));
  it('el historial incluye pasadas y canceladas, la más reciente primero', () =>
    expect(splitBookings(items, NOW).history.map((b) => b.booking_id)).toEqual(['canc', 'past']));
  it('sin reservas ambas listas quedan vacías (HU-11 CA3)', () => expect(splitBookings([], NOW)).toEqual({ upcoming: [], history: [] }));
  it('etiquetas de estado', () => {
    expect(bookingStatusLabel(items[0], NOW)).toBe('Confirmada');
    expect(bookingStatusLabel(items[2], NOW)).toBe('Realizada');
    expect(bookingStatusLabel(items[3], NOW)).toBe('Cancelada');
  });
});

describe('errores de reserva', () => {
  it('BK003 clase llena (CA6)', () => expect(bookingErrorMessage({ code: 'BK003' }).message).toBe('La clase se llenó. Elige otra.'));
  it('BK004 ya reservada (CA5)', () => expect(bookingErrorMessage({ code: 'BK004' }).message).toBe('Ya tienes una reserva en esta clase.'));
  it('BK005 sin saldo ofrece comprar créditos (CA3)', () => {
    const r = bookingErrorMessage({ code: 'BK005', message: 'Saldo insuficiente: necesitas 2 y tienes 0' });
    expect(r.needsCredits).toBe(true);
    expect(r.message).toContain('créditos suficientes');
  });
  it('BK002 clase empezada y BK001 no disponible', () => {
    expect(bookingErrorMessage({ code: 'BK002' }).message).toContain('ya empezó');
    expect(bookingErrorMessage({ code: 'BK001' }).message).toContain('ya no está disponible');
  });
  it('sin conexión dice que no cambió nada', () => expect(bookingErrorMessage({ message: 'Network request failed' }).message).toContain('no cambiaron'));
  it('error desconocido no pide comprar y no cambia créditos', () => {
    const r = bookingErrorMessage({ message: 'boom' });
    expect(r.needsCredits).toBe(false);
    expect(r.message).toContain('Tus créditos no cambiaron');
  });
});


describe('cancelación (HU-09, RN-11, RN-13, RN-18)', () => {
  const at = (h: number, extra: Partial<MyBooking> = {}) => ({ ...mk('x', 'confirmed', h), ...extra });
  it('con más de 5 horas hay reembolso (CA1)', () => expect(refundStatus(at(48), NOW)).toBe('refundable'));
  it('con exactamente 5 horas todavía hay reembolso', () => expect(refundStatus(at(5), NOW)).toBe('refundable'));
  it('con 4 h 59 min ya no hay reembolso (CA2)', () => expect(refundStatus(at(5 - 1 / 60), NOW)).toBe('late'));
  it('quien ascendió tarde de la lista no recibe reembolso (RN-18)', () => expect(refundStatus(at(48, { no_refund: true }), NOW)).toBe('noRefund'));
  it('si la clase ya empezó no se puede cancelar (CA3)', () => expect(refundStatus(at(-1), NOW)).toBe('started'));
  it('una reserva cancelada queda como cancelada', () => expect(refundStatus(mk('c', 'cancelled', 48), NOW)).toBe('cancelled'));
  it('la hora límite es 5 horas antes de la clase', () => expect(refundDeadlineIso(hours(10))).toBe(hours(5)));
  it('errores de cancelación (CA4)', () => {
    expect(cancelErrorMessage({ code: 'CN002' })).toContain('ya estaba cancelada');
    expect(cancelErrorMessage({ code: 'CN003' })).toContain('ya empezó');
    expect(cancelErrorMessage({ code: 'CN001' })).toContain('No encontramos');
    expect(cancelErrorMessage({ message: 'Network request failed' })).toContain('no cambiaron');
    expect(cancelErrorMessage({ message: 'boom' })).toContain('no cambiaron');
  });
});
