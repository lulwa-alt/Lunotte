import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();

const missingVariables = [
  !supabaseUrl && 'VITE_SUPABASE_URL',
  !supabaseAnonKey && 'VITE_SUPABASE_ANON_KEY',
].filter((key): key is string => Boolean(key));

if (missingVariables.length > 0) {
  throw new Error(
    `Missing Supabase configuration: ${missingVariables.join(', ')}. Add these as Replit Secrets and restart the storefront.`,
  );
}

export const supabase = createClient(supabaseUrl!, supabaseAnonKey!);

/**
 * Read-only connectivity check against PostgREST's root endpoint.
 * This verifies the project URL and anon key without reading table data
 * or creating database objects.
 */
export async function verifySupabaseConnection(): Promise<{
  connected: true;
  status: number;
}> {
  const response = await fetch(`${supabaseUrl!.replace(/\/+$/, '')}/rest/v1/`, {
    method: 'GET',
    headers: {
      apikey: supabaseAnonKey!,
      Authorization: `Bearer ${supabaseAnonKey!}`,
      Accept: 'application/openapi+json',
    },
  });

  if (!response.ok) {
    throw new Error(
      `Supabase connection check failed with HTTP ${response.status}. Check the project URL and anon key.`,
    );
  }

  return { connected: true, status: response.status };
}
