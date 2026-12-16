import { es } from '@/strings/es';

type Err = { code?: string; message?: string; name?: string } | null | undefined;

export function purchaseErrorMessage(error: Err): string {
  const text = `${error?.message ?? ''} ${error?.name ?? ''}`.toLowerCase();
  if (error?.code === 'P0002' || text.includes('paquete no disponible')) return es.credits.errors.unavailable;
  if (error?.code === '28000' || text.includes('iniciar sesión') || text.includes('jwt')) return es.credits.errors.session;
  if (text.includes('network') || text.includes('fetch') || text.includes('failed to')) return es.credits.errors.network;
  const detail = __DEV__ ? ` [${error?.code ?? error?.name ?? 'sin código'}: ${(error?.message ?? '').slice(0, 140)}]` : '';
  return `${es.credits.errors.generic}${detail}`;
}
