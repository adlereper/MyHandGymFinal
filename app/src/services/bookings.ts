import { bookingErrorMessage, cancelErrorMessage, MyBooking } from '@/domain/bookings';
import { supabase } from '@/services/supabase';

export type BookResult = { ok: true; bookingId: string } | { ok: false; message: string; needsCredits: boolean };

export async function bookSession(sessionId: string, fromRecommendation = false): Promise<BookResult> {
  const { data, error } = await supabase.rpc('book_session', { p_session_id: sessionId, p_from_recommendation: fromRecommendation });
  if (error) return { ok: false, ...bookingErrorMessage(error) };
  return { ok: true, bookingId: String(data.booking_id) };
}

export async function fetchMyBookings(): Promise<MyBooking[] | null> {
  const { data, error } = await supabase.from('my_bookings').select('*').order('starts_at', { ascending: true });
  return error ? null : (data as MyBooking[]);
}

/** La reserva confirmada del cliente en esa clase, o null si no tiene (o si falla la consulta). */
export async function fetchActiveBookingForSession(sessionId: string): Promise<MyBooking | null> {
  const { data, error } = await supabase.from('my_bookings').select('*').eq('session_id', sessionId).eq('status', 'confirmed').maybeSingle();
  return error ? null : (data as MyBooking | null);
}

export type CancelResult = { ok: true; refunded: boolean; credits: number } | { ok: false; message: string };

export async function cancelBooking(bookingId: string): Promise<CancelResult> {
  const { data, error } = await supabase.rpc('cancel_booking', { p_booking_id: bookingId });
  if (error) return { ok: false, message: cancelErrorMessage(error) };
  return { ok: true, refunded: Boolean(data.refunded), credits: Number(data.credits_refunded) };
}

export async function fetchBooking(bookingId: string): Promise<MyBooking | null> {
  const { data, error } = await supabase.from('my_bookings').select('*').eq('booking_id', bookingId).maybeSingle();
  return error ? null : (data as MyBooking | null);
}
