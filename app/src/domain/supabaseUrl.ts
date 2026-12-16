/** Deja solo el origen de la URL de Supabase (sin /rest/v1/ ni barras finales) y quita espacios y comillas. */
export function normalizeSupabaseUrl(raw: string): string {
  const cleaned = raw.trim().replace(/^["']|["']$/g, '');
  if (cleaned === '') return '';
  try {
    return new URL(cleaned).origin;
  } catch {
    return cleaned;
  }
}
