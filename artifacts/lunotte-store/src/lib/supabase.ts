import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
const supabaseClientKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();
const defaultPublicSiteUrl = 'https://lunotte-crochet-boutique.replit.app';

const missingVariables = [
  !supabaseUrl && 'VITE_SUPABASE_URL',
  !supabaseClientKey && 'VITE_SUPABASE_ANON_KEY',
].filter((key): key is string => Boolean(key));

if (missingVariables.length > 0) {
  throw new Error(
    `Missing Supabase configuration: ${missingVariables.join(', ')}. Add these as Replit Secrets and restart the storefront.`,
  );
}

export const supabase = createClient(supabaseUrl!, supabaseClientKey!, {
  auth: {
    autoRefreshToken: true,
    detectSessionInUrl: true,
    flowType: 'implicit',
    persistSession: true,
  },
});

/**
 * Confirmation links must return to the published storefront, never the
 * localhost address used by the Replit preview browser.
 */
export function getAuthConfirmationRedirectUrl(): string {
  const configuredSiteUrl =
    import.meta.env.VITE_PUBLIC_SITE_URL?.trim() || defaultPublicSiteUrl;
  let siteUrl: URL;

  try {
    siteUrl = new URL(configuredSiteUrl);
  } catch {
    throw new Error('VITE_PUBLIC_SITE_URL must be a valid public HTTPS URL.');
  }

  const localHosts = new Set(['localhost', '127.0.0.1', '[::1]', '::1']);
  if (
    siteUrl.protocol !== 'https:' ||
    localHosts.has(siteUrl.hostname) ||
    siteUrl.hostname.endsWith('.localhost')
  ) {
    throw new Error('Email confirmation requires the published HTTPS storefront URL.');
  }

  const redirectUrl = new URL('/', siteUrl.origin);
  redirectUrl.searchParams.set('page', 'account');
  return redirectUrl.toString();
}

/**
 * Read-only connectivity check against Supabase Auth's health endpoint.
 * This verifies the project URL and publishable key without accessing tables
 * or creating database objects.
 */
export async function verifySupabaseConnection(): Promise<{
  connected: true;
  status: number;
}> {
  const response = await fetch(`${supabaseUrl!.replace(/\/+$/, '')}/auth/v1/health`, {
    method: 'GET',
    headers: {
      apikey: supabaseClientKey!,
    },
  });

  if (!response.ok) {
    throw new Error(
      `Supabase connection check failed with HTTP ${response.status}. Check the project URL and anon key.`,
    );
  }

  return { connected: true, status: response.status };
}
