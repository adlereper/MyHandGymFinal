import { authErrorMessage } from '@/domain/authErrors';
import { LEGAL_VERSION } from '@/content/documents';
import { normalizeEmail } from '@/domain/validation';
import { supabase } from '@/services/supabase';

export type Result = { ok: true } | { ok: false; message: string };

export async function signUp(fullName: string, email: string, password: string): Promise<Result & { needsConfirmation?: boolean }> {
  const { data, error } = await supabase.auth.signUp({
    email: normalizeEmail(email),
    password,
    options: { data: { full_name: fullName.trim(), accepted_legal_version: LEGAL_VERSION } },
  });
  if (error) return { ok: false, message: authErrorMessage(error, 'signUp') };
  return { ok: true, needsConfirmation: !data.session };
}

export async function signIn(email: string, password: string): Promise<Result> {
  const { error } = await supabase.auth.signInWithPassword({ email: normalizeEmail(email), password });
  return error ? { ok: false, message: authErrorMessage(error, 'signIn') } : { ok: true };
}

export async function signOut(): Promise<Result> {
  const { error } = await supabase.auth.signOut();
  return error ? { ok: false, message: authErrorMessage(error) } : { ok: true };
}

/** Comprueba la contraseña actual y luego la cambia (HU-03). */
export async function changePassword(email: string, current: string, next: string): Promise<Result> {
  const check = await supabase.auth.signInWithPassword({ email: normalizeEmail(email), password: current });
  if (check.error) return { ok: false, message: authErrorMessage(check.error, 'changePassword') };
  const { error } = await supabase.auth.updateUser({ password: next });
  return error ? { ok: false, message: authErrorMessage(error, 'changePassword') } : { ok: true };
}

export type Profile = { full_name: string; email: string };

export async function getProfile(): Promise<Profile | null> {
  const { data, error } = await supabase.from('profiles').select('full_name, email').maybeSingle();
  return error ? null : data;
}
