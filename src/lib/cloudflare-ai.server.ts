import {
  FLUX_MODEL_ID,
  STYLE_MODIFIERS,
  getAspectRatioSpec,
  type AspectRatioId,
  type StylePreset,
} from "./generation-config";
import { getAiBinding, getEnvValue } from "./runtime-env.server";

export type GeneratedImageResult = {
  bytes: Uint8Array;
  contentType: "image/jpeg" | "image/png" | "image/webp";
  model: string;
  width: number;
  height: number;
  steps: number;
  providerMode: "binding" | "rest";
};

function detectImageContentType(bytes: Uint8Array): "image/jpeg" | "image/png" | "image/webp" {
  // PNG: 89 50 4E 47
  if (bytes.length >= 4 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) {
    return "image/png";
  }
  // WEBP: "RIFF"...."WEBP"
  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 &&
    bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50
  ) {
    return "image/webp";
  }
  // JPEG: FF D8 FF
  return "image/jpeg";
}

function decodeBase64ToBytes(base64: string): Uint8Array {
  const cleaned = base64.replace(/^data:image\/[a-z+]+;base64,/i, "");
  const binary = atob(cleaned);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function normalizeModelOutput(output: unknown): Promise<Uint8Array> {
  if (output instanceof Uint8Array) return output;
  if (output instanceof ArrayBuffer) return new Uint8Array(output);
  if (output instanceof Response) {
    const ab = await output.arrayBuffer();
    return new Uint8Array(ab);
  }
  if (typeof ReadableStream !== "undefined" && output instanceof ReadableStream) {
    const ab = await new Response(output).arrayBuffer();
    return new Uint8Array(ab);
  }
  if (output && typeof output === "object") {
    const obj = output as { image?: unknown; result?: { image?: unknown } };
    if (typeof obj.image === "string" && obj.image.length > 0) {
      return decodeBase64ToBytes(obj.image);
    }
    if (obj.result && typeof obj.result.image === "string" && obj.result.image.length > 0) {
      return decodeBase64ToBytes(obj.result.image);
    }
  }
  throw new Error("Cloudflare Workers AI returned an unexpected response format.");
}

function buildStyledPrompt(prompt: string, style: StylePreset): string {
  const modifier = STYLE_MODIFIERS[style];
  return `${prompt.trim()}, ${modifier}`.slice(0, 2000);
}

/**
 * Invokes Cloudflare Workers AI server-side:
 *   - `1:1` (1024×1024): `@cf/black-forest-labs/flux-1-schnell` (JSON: `{ prompt, steps }`)
 *   - `3:4 / 4:3 / 16:9 / 9:16`: `@cf/black-forest-labs/flux-2-klein-4b` (multipart FormData: `prompt`, `width`, `height`, fixed 4 steps)
 *
 * Uses the native `env.AI` binding on Cloudflare Workers (no API token needed in production!),
 * and falls back to the Cloudflare REST API with server-only `.env` credentials for local Node dev.
 */
export async function generateImageWithCloudflareAI(params: {
  prompt: string;
  style: StylePreset;
  aspectRatio: AspectRatioId;
  steps: number;
}): Promise<GeneratedImageResult> {
  const spec = getAspectRatioSpec(params.aspectRatio);
  const fullPrompt = buildStyledPrompt(params.prompt, params.style);
  const isFlux1 = spec.model === FLUX_MODEL_ID;
  const effectiveSteps = spec.supportsSteps ? Math.max(4, Math.min(8, Math.round(params.steps))) : 4;

  const binding = getAiBinding();
  if (binding) {
    let raw: unknown;
    if (isFlux1) {
      raw = await binding.run(spec.model, {
        prompt: fullPrompt,
        steps: effectiveSteps,
      });
    } else {
      // FLUX.2 Klein 4B requires multipart form data wrapped in a Response for `env.AI.run`.
      const form = new FormData();
      form.append("prompt", fullPrompt);
      form.append("width", String(spec.width));
      form.append("height", String(spec.height));
      const formResponse = new Response(form);
      raw = await binding.run(spec.model, {
        multipart: {
          body: formResponse.body,
          contentType: formResponse.headers.get("content-type") ?? "multipart/form-data",
        },
      });
    }

    const bytes = await normalizeModelOutput(raw);
    if (bytes.length < 512) {
      throw new Error("Generated image appears empty. Please try a different prompt.");
    }
    return {
      bytes,
      contentType: detectImageContentType(bytes),
      model: spec.model,
      width: spec.width,
      height: spec.height,
      steps: effectiveSteps,
      providerMode: "binding",
    };
  }

  // Fallback for local Node dev using Cloudflare REST API (server-side only).
  const accountId = getEnvValue("CLOUDFLARE_ACCOUNT_ID");
  const apiToken = getEnvValue("CLOUDFLARE_API_TOKEN");

  if (!accountId || !apiToken) {
    throw new Error(
      "AI generation is not configured yet. Deploy with a Cloudflare Workers AI binding (`env.AI`) or set server-side `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN` in `.env`.",
    );
  }

  const endpoint = `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(accountId)}/ai/run/${spec.model}`;
  let response: Response;
  if (isFlux1) {
    response = await fetch(endpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ prompt: fullPrompt, steps: effectiveSteps }),
    });
  } else {
    const form = new FormData();
    form.append("prompt", fullPrompt);
    form.append("width", String(spec.width));
    form.append("height", String(spec.height));
    response = await fetch(endpoint, {
      method: "POST",
      headers: { Authorization: `Bearer ${apiToken}` },
      body: form,
    });
  }

  if (!response.ok) {
    const errText = await response.text().catch(() => "");
    console.error("[Cloudflare AI Error]", response.status, errText);
    if (response.status === 429) {
      throw new Error("Cloudflare Workers AI free-tier daily limit or rate limit reached. Please try again later.");
    }
    if (response.status === 401 || response.status === 403) {
      throw new Error("Cloudflare AI authentication failed. Check CLOUDFLARE_API_TOKEN permissions.");
    }
    throw new Error("AI image generation failed upstream. Your credits were not charged.");
  }

  const contentTypeHeader = response.headers.get("content-type") ?? "";
  let bytes: Uint8Array;
  if (contentTypeHeader.includes("application/json")) {
    const json = (await response.json()) as {
      success?: boolean;
      errors?: Array<{ message?: string }>;
      result?: { image?: string };
      image?: string;
    };
    if (json.success === false) {
      const msg = json.errors?.[0]?.message ?? "AI generation rejected by Cloudflare.";
      throw new Error(msg);
    }
    bytes = await normalizeModelOutput(json);
  } else {
    const ab = await response.arrayBuffer();
    bytes = new Uint8Array(ab);
  }

  if (bytes.length < 512) {
    throw new Error("Generated image appears empty. Please try a different prompt.");
  }

  return {
    bytes,
    contentType: detectImageContentType(bytes),
    model: spec.model,
    width: spec.width,
    height: spec.height,
    steps: effectiveSteps,
    providerMode: "rest",
  };
}
