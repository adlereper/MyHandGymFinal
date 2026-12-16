import { dayKey } from '@/domain/time';

export type SessionItem = {
  id: string;
  starts_at: string;
  duration_min: number;
  capacity: number;
  instructor: string;
  class_type_id: string;
  slug: string;
  name: string;
  tier: 'standard' | 'premium';
  cost_credits: number;
  description: string;
  taken: number;
  free_spots: number;
};

export type Filters = { slug: string | null; day: string | null };

export function filterSessions(items: SessionItem[], filters: Filters): SessionItem[] {
  return items.filter((s) => (filters.slug === null || s.slug === filters.slug) && (filters.day === null || dayKey(s.starts_at) === filters.day));
}

export function spotsLabel(freeSpots: number): string {
  if (freeSpots <= 0) return 'Llena';
  return freeSpots === 1 ? '1 cupo' : `${freeSpots} cupos`;
}

export function costLabel(credits: number): string {
  return credits === 1 ? '1 crédito' : `${credits} créditos`;
}

/** Agrupa por día manteniendo el orden por hora. */
export function groupByDay(items: SessionItem[]): { day: string; data: SessionItem[] }[] {
  const sorted = [...items].sort((a, b) => Date.parse(a.starts_at) - Date.parse(b.starts_at));
  const groups: { day: string; data: SessionItem[] }[] = [];
  for (const s of sorted) {
    const k = dayKey(s.starts_at);
    const last = groups[groups.length - 1];
    if (last && last.day === k) last.data.push(s);
    else groups.push({ day: k, data: [s] });
  }
  return groups;
}
