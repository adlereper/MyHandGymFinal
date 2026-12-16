import type { SessionItem } from '@/domain/catalog';
import { dayKey, dayLabel, formatTime } from '@/domain/time';

export type Recommendation = {
  session_id: string;
  slug: string;
  name: string;
  tier: 'standard' | 'premium';
  cost_credits: number;
  starts_at: string;
  duration_min: number;
  instructor: string;
  free_spots: number;
  reason: string;
  affordable: boolean;
};

export type RecommendationResult = { personalized: boolean; items: Recommendation[] };

const isRec = (x: unknown): x is Recommendation => {
  const r = x as Record<string, unknown> | null;
  return (
    !!r &&
    typeof r.session_id === 'string' &&
    typeof r.slug === 'string' &&
    typeof r.name === 'string' &&
    typeof r.cost_credits === 'number' &&
    typeof r.starts_at === 'string' &&
    typeof r.free_spots === 'number' &&
    typeof r.reason === 'string'
  );
};

/** Valida lo que devuelve el servidor; descarta elementos incompletos. Devuelve null si la forma no es la esperada. */
export function parseRecommendations(data: unknown): RecommendationResult | null {
  const d = data as { personalized?: unknown; items?: unknown } | null;
  if (!d || typeof d.personalized !== 'boolean' || !Array.isArray(d.items)) return null;
  return {
    personalized: d.personalized,
    items: d.items.filter(isRec).map((r) => ({ ...r, affordable: (r as { affordable?: unknown }).affordable !== false })),
  };
}

/** Plan B si falla el recomendador (HU-12 CA4): las próximas clases con cupo, una por tipo, sin etiqueta de IA. */
export function fallbackSessions(items: SessionItem[], max = 3): SessionItem[] {
  const seen = new Set<string>();
  const out: SessionItem[] = [];
  for (const s of [...items].sort((a, b) => Date.parse(a.starts_at) - Date.parse(b.starts_at))) {
    if (s.free_spots <= 0 || seen.has(s.slug)) continue;
    seen.add(s.slug);
    out.push(s);
    if (out.length === max) break;
  }
  return out;
}

/** "Hoy · 18:00", "Mañana · 06:30", "jue 17 · 19:00". */
export function whenLabel(iso: string, nowMs: number): string {
  return `${dayLabel(dayKey(iso), nowMs)} · ${formatTime(iso)}`;
}

/** "porque sueles…" → "Porque sueles…". */
export function capitalizeFirst(text: string): string {
  return text.length === 0 ? text : text[0].toUpperCase() + text.slice(1);
}
