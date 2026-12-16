import { deleteAccountErrorMessage } from '@/domain/account';
import { supabase } from '@/services/supabase';

export type DeleteResult = { ok: true } | { ok: false; message: string };

/** Borra la cuenta y todos sus datos en el servidor (función delete_my_account) y cierra la sesión en este teléfono. */
export async function deleteMyAccount(): Promise<DeleteResult> {
  const { error } = await supabase.rpc('delete_my_account');
  if (error) return { ok: false, message: deleteAccountErrorMessage(error) };
  // La cuenta ya no existe: se cierra solo la sesión local, sin pedirle nada al servidor.
  await supabase.auth.signOut({ scope: 'local' });
  return { ok: true };
}
