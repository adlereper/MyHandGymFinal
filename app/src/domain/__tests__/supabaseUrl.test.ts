import { normalizeSupabaseUrl } from '../supabaseUrl';

describe('normalizeSupabaseUrl', () => {
  it('deja intacta una URL correcta', () => expect(normalizeSupabaseUrl('https://abc.supabase.co')).toBe('https://abc.supabase.co'));
  it('quita /rest/v1/ y barras finales', () => expect(normalizeSupabaseUrl('https://abc.supabase.co/rest/v1/')).toBe('https://abc.supabase.co'));
  it('quita espacios y comillas', () => expect(normalizeSupabaseUrl('  "https://abc.supabase.co/" ')).toBe('https://abc.supabase.co'));
  it('devuelve vacío si no hay valor', () => expect(normalizeSupabaseUrl('')).toBe(''));
});
