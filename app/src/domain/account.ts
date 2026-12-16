import { es } from '@/strings/es';

/** Palabra que hay que escribir para confirmar. Debe coincidir exactamente (se ignoran espacios en los extremos). */
export function isDeleteConfirmed(text: string): boolean {
  return text.trim() === es.account.confirmWord;
}

type Err = { code?: string; message?: string; name?: string } | null | undefined;

export function deleteAccountErrorMessage(error: Err): string {
  const e = es.account.errors;
  const text = `${error?.message ?? ''} ${error?.name ?? ''}`.toLowerCase();
  if (error?.code === '28000' || text.includes('iniciar sesión') || text.includes('jwt')) return e.session;
  if (text.includes('network') || text.includes('fetch') || text.includes('failed to')) return e.network;
  const detail = __DEV__ ? ` [${error?.code ?? error?.name ?? 'sin código'}: ${(error?.message ?? '').slice(0, 140)}]` : '';
  return `${e.generic}${detail}`;
}
