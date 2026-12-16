import { shortDate } from '@/domain/time';

export type Lot = { id: string; credits_total: number; credits_remaining: number; expires_at: string };
export type PackageItem = { id: string; name: string; credits: number; price_cents: number; valid_days: number };

const DAY_MS = 24 * 60 * 60 * 1000;

/** Lotes vigentes con saldo, ordenados por vencimiento (RN-05, RN-06), y el total. */
export function summarizeBalance(lots: Lot[], nowMs: number): { total: number; lots: Lot[] } {
  const valid = lots
    .filter((l) => l.credits_remaining > 0 && Date.parse(l.expires_at) > nowMs)
    .sort((a, b) => Date.parse(a.expires_at) - Date.parse(b.expires_at));
  return { total: valid.reduce((sum, l) => sum + l.credits_remaining, 0), lots: valid };
}

/** Créditos que vencen dentro de `days` días (HU-07 CA2), o null si no hay. */
export function expiringSoon(lots: Lot[], nowMs: number, days = 7): { credits: number; firstExpiresAt: string } | null {
  const soon = summarizeBalance(lots, nowMs).lots.filter((l) => Date.parse(l.expires_at) - nowMs < days * DAY_MS);
  if (soon.length === 0) return null;
  return { credits: soon.reduce((s, l) => s + l.credits_remaining, 0), firstExpiresAt: soon[0].expires_at };
}

export function daysUntil(iso: string, nowMs: number): number {
  return Math.max(0, Math.ceil((Date.parse(iso) - nowMs) / DAY_MS));
}

export function formatPrice(cents: number): string {
  return `$${(cents / 100).toFixed(2).replace('.', ',')}`;
}

export function pricePerCredit(priceCents: number, credits: number): string {
  return formatPrice(Math.round(priceCents / credits));
}

export function expiryText(iso: string, nowMs: number): string {
  const d = daysUntil(iso, nowMs);
  return `vence el ${shortDate(iso)} (${d === 1 ? 'en 1 día' : `en ${d} días`})`;
}

/** Clave para que tocar "Confirmar" dos veces no compre dos veces. */
export function newIdempotencyKey(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}-${Math.random().toString(36).slice(2, 12)}`;
}
