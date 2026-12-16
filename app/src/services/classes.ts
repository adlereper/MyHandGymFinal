import type { SessionItem } from '@/domain/catalog';
import { dayStartMs, nextDayKeys } from '@/domain/time';
import { supabase } from '@/services/supabase';

export const CATALOG_DAYS = 7;

/** Clases de los próximos 7 días (hora de Ecuador). Devuelve null si falla la consulta. */
export async function fetchUpcomingSessions(nowMs = Date.now()): Promise<SessionItem[] | null> {
  const days = nextDayKeys(nowMs, CATALOG_DAYS);
  const end = new Date(dayStartMs(days[days.length - 1]) + 24 * 60 * 60 * 1000).toISOString();
  const { data, error } = await supabase
    .from('session_catalog')
    .select('*')
    .gt('starts_at', new Date(nowMs).toISOString())
    .lt('starts_at', end)
    .order('starts_at', { ascending: true });
  return error ? null : (data as SessionItem[]);
}

export async function fetchSession(id: string): Promise<SessionItem | null> {
  const { data, error } = await supabase.from('session_catalog').select('*').eq('id', id).maybeSingle();
  return error ? null : (data as SessionItem | null);
}
