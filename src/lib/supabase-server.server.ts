import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { getEnvValue } from "./runtime-env.server";

function isNewSupabaseApiKey(value: string): boolean {
  return value.startsWith("sb_publishable_") || value.startsWith("sb_secret_");
}

function createSupabaseFetch(supabaseKey: string): typeof fetch {
  return (input, init) => {
    const headers = new Headers(
      typeof Request !== "undefined" && input instanceof Request ? input.headers : undefined,
    );

    if (init?.headers) {
      new Headers(init.headers).forEach((value, key) => headers.set(key, value));
    }

    // New opaque Supabase API keys (`sb_publishable_` / `sb_secret_`) must not be sent as Bearer JWTs.
    if (isNewSupabaseApiKey(supabaseKey) && headers.get("Authorization") === `Bearer ${supabaseKey}`) {
      headers.delete("Authorization");
    }

    headers.set("apikey", supabaseKey);
    return fetch(input, { ...init, headers });
  };
}

export function getSupabaseServerConfig() {
  const url = getEnvValue("SUPABASE_URL") ?? getEnvValue("VITE_SUPABASE_URL");
  const publishableKey =
    getEnvValue("SUPABASE_PUBLISHABLE_KEY") ?? getEnvValue("VITE_SUPABASE_PUBLISHABLE_KEY");
  // Prefer Supabase's current `sb_secret_...` key; fall back to legacy service role key if present.
  const secretKey =
    getEnvValue("SUPABASE_SECRET_KEY") ?? getEnvValue("SUPABASE_SERVICE_ROLE_KEY");

  return { url, publishableKey, secretKey };
}

/**
 * Privileged server-only Supabase client (bypasses RLS).
 * SECURITY: ONLY call inside server handlers after verifying the user's JWT.
 */
export function createSupabaseServerAdminClient() {
  const { url, secretKey } = getSupabaseServerConfig();

  if (!url || !secretKey) {
    const missing = [
      ...(!url ? ["SUPABASE_URL"] : []),
      ...(!secretKey ? ["SUPABASE_SECRET_KEY (or SUPABASE_SERVICE_ROLE_KEY)"] : []),
    ];
    throw new Error(
      `Server database configuration incomplete. Missing: ${missing.join(", ")}.`,
    );
  }

  return createClient<Database>(url, secretKey, {
    global: { fetch: createSupabaseFetch(secretKey) },
    auth: {
      storage: undefined,
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

/**
 * Verifies the incoming request's Bearer JWT token against Supabase Auth.
 * Returns the authenticated user ID + email + RLS-scoped Supabase client.
 */
export async function authenticateRequest(request: Request | undefined) {
  const { url, publishableKey } = getSupabaseServerConfig();
  if (!url || !publishableKey) {
    throw new Error("Server authentication configuration is incomplete.");
  }

  const authHeader = request?.headers?.get("authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw new Error("Unauthorized: Please sign in to continue.");
  }

  const token = authHeader.slice("Bearer ".length).trim();
  if (!token || token.split(".").length !== 3) {
    throw new Error("Unauthorized: Invalid session token.");
  }

  const supabase = createClient<Database>(url, publishableKey, {
    global: {
      fetch: createSupabaseFetch(publishableKey),
      headers: { Authorization: `Bearer ${token}` },
    },
    auth: {
      storage: undefined,
      persistSession: false,
      autoRefreshToken: false,
    },
  });

  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data?.user?.id) {
    throw new Error("Unauthorized: Your session has expired. Please sign in again.");
  }

  return {
    supabase,
    user: data.user,
    userId: data.user.id,
  };
}
