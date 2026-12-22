import { AsyncLocalStorage } from "node:async_hooks";

export interface CloudflareAiBinding {
  run: (model: string, inputs: Record<string, unknown>) => Promise<unknown>;
}

export interface RuntimeEnv {
  AI?: CloudflareAiBinding;
  SUPABASE_URL?: string;
  VITE_SUPABASE_URL?: string;
  SUPABASE_PUBLISHABLE_KEY?: string;
  VITE_SUPABASE_PUBLISHABLE_KEY?: string;
  SUPABASE_SECRET_KEY?: string;
  SUPABASE_SERVICE_ROLE_KEY?: string;
  CLOUDFLARE_ACCOUNT_ID?: string;
  CLOUDFLARE_API_TOKEN?: string;
  [key: string]: unknown;
}

const runtimeEnvStorage = new AsyncLocalStorage<RuntimeEnv>();

function hasKeys(obj: unknown): obj is RuntimeEnv {
  return Boolean(obj && typeof obj === "object" && Object.keys(obj as object).length > 0);
}

/**
 * Wraps a request so server functions can read Cloudflare Workers bindings
 * (like `env.AI`) and runtime secrets whether passed directly via `(req, env)`
 * or attached by Nitro on `globalThis.__env__` / `req.runtime.cloudflare.env`.
 */
export function runWithRuntimeEnv<T>(env: unknown, fn: () => T): T {
  if (hasKeys(env)) {
    return runtimeEnvStorage.run(env, fn);
  }
  return fn();
}

export function getRuntimeEnv(request?: Request): RuntimeEnv {
  const stored = runtimeEnvStorage.getStore();
  if (hasKeys(stored)) return stored;

  const reqEnv = (request as { runtime?: { cloudflare?: { env?: RuntimeEnv } } } | undefined)
    ?.runtime?.cloudflare?.env;
  if (hasKeys(reqEnv)) return reqEnv;

  const globalEnv = (globalThis as { __env__?: RuntimeEnv }).__env__;
  if (hasKeys(globalEnv)) return globalEnv;

  return {};
}

export function getEnvValue(
  name: keyof RuntimeEnv & string,
  request?: Request,
): string | undefined {
  const runtime = getRuntimeEnv(request);
  const runtimeVal = runtime[name];
  if (typeof runtimeVal === "string" && runtimeVal.trim().length > 0) {
    return runtimeVal.trim();
  }
  const procVal = typeof process !== "undefined" ? process.env?.[name] : undefined;
  if (typeof procVal === "string" && procVal.trim().length > 0) {
    return procVal.trim();
  }
  return undefined;
}

export function getAiBinding(request?: Request): CloudflareAiBinding | undefined {
  const binding = getRuntimeEnv(request).AI;
  if (binding && typeof binding.run === "function") {
    return binding;
  }
  return undefined;
}
