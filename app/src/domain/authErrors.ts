import { es } from '@/strings/es';

type AuthLikeError = { code?: string; message?: string; name?: string } | null | undefined;

/** Traduce un error de Supabase Auth a un mensaje para el cliente (sin revelar de más). */
export function authErrorMessage(error: AuthLikeError, context: 'signIn' | 'signUp' | 'changePassword' = 'signIn'): string {
  const text = `${error?.message ?? ''} ${error?.name ?? ''}`.toLowerCase();
  const code = error?.code ?? '';
  if (code === 'user_already_exists' || code === 'email_exists' || text.includes('already registered')) return es.auth.errors.emailTaken;
  if (code === 'invalid_credentials' || text.includes('invalid login credentials')) {
    return context === 'changePassword' ? es.auth.errors.wrongCurrentPassword : es.auth.errors.badCredentials;
  }
  if (code === 'weak_password') return es.auth.errors.weakPassword;
  if (code === 'same_password') return es.auth.errors.samePassword;
  if (code === 'email_address_invalid') return es.auth.errors.invalidEmail;
  if (code.includes('rate_limit') || text.includes('rate limit')) return es.auth.errors.rateLimit;
  if (text.includes('network') || text.includes('fetch') || text.includes('retryable')) return es.auth.errors.network;
  // Solo en desarrollo (Expo Go) se muestra el detalle técnico para poder diagnosticar. En la app publicada no sale.
  const detail = __DEV__ ? ` [${code || error?.name || 'sin código'}: ${(error?.message ?? 'sin mensaje').slice(0, 140)}]` : '';
  return `${es.auth.errors.generic}${detail}`;
}
