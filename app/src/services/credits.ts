import type { Lot, PackageItem } from '@/domain/credits';
import { purchaseErrorMessage } from '@/domain/purchaseErrors';
import { supabase } from '@/services/supabase';

export async function fetchPackages(): Promise<PackageItem[] | null> {
  const { data, error } = await supabase.from('packages').select('id, name, credits, price_cents, valid_days').order('sort_order');
  return error ? null : (data as PackageItem[]);
}

export async function fetchActiveLots(nowMs = Date.now()): Promise<Lot[] | null> {
  const { data, error } = await supabase
    .from('credit_lots')
    .select('id, credits_total, credits_remaining, expires_at')
    .gt('credits_remaining', 0)
    .gt('expires_at', new Date(nowMs).toISOString())
    .order('expires_at', { ascending: true });
  return error ? null : (data as Lot[]);
}

export type PurchaseResult = { ok: true; credits: number; expiresAt: string } | { ok: false; message: string };

export async function purchasePackage(packageId: string, idempotencyKey: string): Promise<PurchaseResult> {
  const { data, error } = await supabase.rpc('purchase_package', { p_package_id: packageId, p_idempotency_key: idempotencyKey });
  if (error) return { ok: false, message: purchaseErrorMessage(error) };
  return { ok: true, credits: Number(data.credits), expiresAt: String(data.expires_at) };
}
