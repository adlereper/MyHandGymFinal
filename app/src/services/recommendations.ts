import { parseRecommendations, RecommendationResult } from '@/domain/recommendations';
import { supabase } from '@/services/supabase';

/** Sugerencias calculadas en el servidor (función get_recommendations). Devuelve null si falla. */
export async function fetchRecommendations(): Promise<RecommendationResult | null> {
  const { data, error } = await supabase.rpc('get_recommendations');
  return error ? null : parseRecommendations(data);
}
