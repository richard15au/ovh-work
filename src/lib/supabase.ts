import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export type MatchedDocument = {
  id: string;
  content: string;
  metadata: Record<string, unknown> | null;
  similarity: number;
};

/**
 * Server-only Supabase client using the service role key. Never import this
 * from a client component: the key bypasses row level security.
 */
export function getSupabaseAdmin(): SupabaseClient {
  const url = process.env.SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceRoleKey) {
    throw new Error('SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set');
  }

  return createClient(url, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/** Returns the documents closest to `embedding` by cosine similarity. */
export async function matchDocuments(
  embedding: number[],
  matchCount = 5,
): Promise<MatchedDocument[]> {
  const { data, error } = await getSupabaseAdmin().rpc('match_documents', {
    query_embedding: embedding,
    match_count: matchCount,
  });

  if (error) {
    throw new Error(`match_documents failed: ${error.message}`);
  }

  return (data ?? []) as MatchedDocument[];
}
