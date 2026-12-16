import { es } from '@/strings/es';

export const REFUND_HOURS = 5; // RN-11
const HOUR_MS = 3600 * 1000;

export type MyBooking = {
  booking_id: string;
  session_id: string;
  status: 'confirmed' | 'cancelled';
  cost_credits: number;
  no_refund: boolean;
  from_waitlist: boolean;
  qr_token: string;
  created_at: string;
  cancelled_at: string | null;
  starts_at: string;
  duration_min: number;
  instructor: string;
  slug: string;
  name: string;
  tier: 'standard' | 'premium';
};

/** Próximas = confirmadas que aún no empiezan (de la más cercana a la más lejana). Historial = el resto (la más reciente primero). */
export function splitBookings(items: MyBooking[], nowMs: number): { upcoming: MyBooking[]; history: MyBooking[] } {
  const upcoming = items
    .filter((b) => b.status === 'confirmed' && Date.parse(b.starts_at) > nowMs)
    .sort((a, b) => Date.parse(a.starts_at) - Date.parse(b.starts_at));
  const ids = new Set(upcoming.map((b) => b.booking_id));
  const history = items.filter((b) => !ids.has(b.booking_id)).sort((a, b) => Date.parse(b.starts_at) - Date.parse(a.starts_at));
  return { upcoming, history };
}

export function bookingStatusLabel(b: MyBooking, nowMs: number): string {
  if (b.status === 'cancelled') return es.bookings.cancelled;
  return Date.parse(b.starts_at) > nowMs ? es.bookings.confirmed : es.bookings.done;
}

type Err = { code?: string; message?: string; name?: string } | null | undefined;

/** Traduce los errores de la función book_session (códigos BK001 a BK005) a un mensaje claro. */
export function bookingErrorMessage(error: Err): { message: string; needsCredits: boolean } {
  const e = es.bookings.errors;
  const text = `${error?.message ?? ''} ${error?.name ?? ''}`.toLowerCase();
  switch (error?.code) {
    case 'BK001': return { message: e.unavailable, needsCredits: false };
    case 'BK002': return { message: e.started, needsCredits: false };
    case 'BK003': return { message: e.full, needsCredits: false };
    case 'BK004': return { message: e.duplicate, needsCredits: false };
    case 'BK005': return { message: e.noCredits, needsCredits: true };
    case '28000': return { message: e.session, needsCredits: false };
  }
  if (text.includes('network') || text.includes('fetch') || text.includes('failed to')) return { message: e.network, needsCredits: false };
  const detail = __DEV__ ? ` [${error?.code ?? error?.name ?? 'sin código'}: ${(error?.message ?? '').slice(0, 140)}]` : '';
  return { message: `${e.generic}${detail}`, needsCredits: false };
}

export type RefundStatus = 'refundable' | 'late' | 'noRefund' | 'started' | 'cancelled';

/** Qué pasaría hoy al cancelar esta reserva (RN-11, RN-13, RN-18). Con 5 horas exactas todavía hay reembolso. */
export function refundStatus(b: MyBooking, nowMs: number): RefundStatus {
  if (b.status === 'cancelled') return 'cancelled';
  const left = Date.parse(b.starts_at) - nowMs;
  if (left <= 0) return 'started';
  if (b.no_refund) return 'noRefund';
  return left >= REFUND_HOURS * HOUR_MS ? 'refundable' : 'late';
}

/** Última hora con reembolso completo. */
export function refundDeadlineIso(startsAt: string): string {
  return new Date(Date.parse(startsAt) - REFUND_HOURS * HOUR_MS).toISOString();
}

/** Traduce los errores de la función cancel_booking (CN001 a CN003). */
export function cancelErrorMessage(error: Err): string {
  const e = es.bookings.cancelErrors;
  const text = `${error?.message ?? ''} ${error?.name ?? ''}`.toLowerCase();
  switch (error?.code) {
    case 'CN001': return e.notFound;
    case 'CN002': return e.already;
    case 'CN003': return e.started;
    case '28000': return e.session;
  }
  if (text.includes('network') || text.includes('fetch') || text.includes('failed to')) return e.network;
  const detail = __DEV__ ? ` [${error?.code ?? error?.name ?? 'sin código'}: ${(error?.message ?? '').slice(0, 140)}]` : '';
  return `${e.generic}${detail}`;
}
