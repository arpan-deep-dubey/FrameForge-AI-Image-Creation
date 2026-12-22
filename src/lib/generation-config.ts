import { z } from "zod";

export const GENERATION_COST = 4;
export const RATE_LIMIT_WINDOW_SECONDS = 60;
export const RATE_LIMIT_MAX_REQUESTS = 6;
export const SIGNED_URL_EXPIRY_SECONDS = 3600; // 1 hour

/**
 * Verified active Cloudflare Workers AI free-tier text-to-image models
 * (verified live on 2026-12-22):
 *
 * 1. `@cf/black-forest-labs/flux-1-schnell`
 *    - Cheapest daily Neuron usage on Cloudflare free tier
 *    - Accepts JSON `{ prompt, steps }` (`steps` 1–8, default 4)
 *    - Natively outputs square 1024×1024 JPEG (base64 JSON)
 *    - Does NOT support custom width/height or aspect ratios
 *
 * 2. `@cf/black-forest-labs/flux-2-klein-4b`
 *    - Official non-deprecated replacement for SDXL-Lightning (deprecated 2026-11-20)
 *    - Accepts `multipart/form-data` with `prompt`, `width`, `height`
 *    - Fixed 4-step distilled inference (`steps` cannot be changed)
 *    - Returns JSON `{ result: { image: "<base64 JPEG>" } }`
 */
export const FLUX_MODEL_ID = "@cf/black-forest-labs/flux-1-schnell" as const;
export const FLUX_2_KLEIN_MODEL_ID = "@cf/black-forest-labs/flux-2-klein-4b" as const;

export const STYLE_PRESETS = [
  "Cinematic",
  "Editorial",
  "Anime",
  "3D Render",
  "Product",
  "Concept",
] as const;

export type StylePreset = (typeof STYLE_PRESETS)[number];

export const STYLE_MODIFIERS: Record<StylePreset, string> = {
  Cinematic: "cinematic film still, dramatic lighting, shallow depth of field, subtle film grain, anamorphic mood",
  Editorial: "high-fashion editorial photography, crisp studio lighting, magazine aesthetic, refined color grading",
  Anime: "high-detail anime illustration, expressive linework, vibrant cel shading, atmospheric background",
  "3D Render": "photorealistic 3D render, global illumination, ray-traced reflections, octane studio aesthetic",
  Product: "luxury commercial product photography, clean studio backdrop, crisp specular highlights, macro detail",
  Concept: "digital concept art painting, dramatic atmospheric perspective, rich environment storytelling",
};

export const ASPECT_RATIO_OPTIONS = [
  {
    id: "1:1",
    label: "1:1",
    width: 1024,
    height: 1024,
    model: FLUX_MODEL_ID,
    modelLabel: "FLUX.1 Schnell",
    supportsSteps: true,
    description: "Square · 1024×1024",
  },
  {
    id: "3:4",
    label: "3:4",
    width: 768,
    height: 1024,
    model: FLUX_2_KLEIN_MODEL_ID,
    modelLabel: "FLUX.2 Klein 4B",
    supportsSteps: false,
    description: "Portrait · 768×1024",
  },
  {
    id: "4:3",
    label: "4:3",
    width: 1024,
    height: 768,
    model: FLUX_2_KLEIN_MODEL_ID,
    modelLabel: "FLUX.2 Klein 4B",
    supportsSteps: false,
    description: "Classic · 1024×768",
  },
  {
    id: "16:9",
    label: "16:9",
    width: 1024,
    height: 576,
    model: FLUX_2_KLEIN_MODEL_ID,
    modelLabel: "FLUX.2 Klein 4B",
    supportsSteps: false,
    description: "Widescreen · 1024×576",
  },
  {
    id: "9:16",
    label: "9:16",
    width: 576,
    height: 1024,
    model: FLUX_2_KLEIN_MODEL_ID,
    modelLabel: "FLUX.2 Klein 4B",
    supportsSteps: false,
    description: "Vertical · 576×1024",
  },
] as const;

export type AspectRatioId = (typeof ASPECT_RATIO_OPTIONS)[number]["id"];

export const ASPECT_RATIO_IDS = ["1:1", "3:4", "4:3", "16:9", "9:16"] as const;

export const STEP_OPTIONS = [
  { value: 4, label: "Fast (4 steps)" },
  { value: 6, label: "Balanced (6 steps)" },
  { value: 8, label: "Detailed (8 steps)" },
] as const;

export function getAspectRatioSpec(id: AspectRatioId) {
  return ASPECT_RATIO_OPTIONS.find((r) => r.id === id) ?? ASPECT_RATIO_OPTIONS[0];
}

export function modelDisplayName(modelId: string): string {
  if (modelId === FLUX_MODEL_ID) return "FLUX.1 Schnell";
  if (modelId === FLUX_2_KLEIN_MODEL_ID) return "FLUX.2 Klein 4B";
  return modelId;
}

export function isValidAvatarUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function extensionForContentType(contentType: string): string {
  if (contentType.includes("png")) return "png";
  if (contentType.includes("webp")) return "webp";
  return "jpg";
}

export const generateInputSchema = z.object({
  prompt: z
    .string()
    .trim()
    .min(3, "Please enter a prompt of at least 3 characters.")
    .max(1000, "Prompt must be 1000 characters or fewer."),
  style: z.enum(STYLE_PRESETS).default("Cinematic"),
  aspectRatio: z.enum(ASPECT_RATIO_IDS).default("1:1"),
  steps: z.number().int().min(4).max(8).default(4),
});

export const toggleFavoriteSchema = z.object({
  id: z.string().uuid(),
  favorite: z.boolean(),
});

export const deleteGenerationSchema = z.object({
  id: z.string().uuid(),
});

export const updateSettingsSchema = z.object({
  notify_complete: z.boolean(),
  marketing_emails: z.boolean(),
  private_by_default: z.boolean(),
});

export const confirmDeleteAccountSchema = z.object({
  confirmation: z.literal("DELETE"),
});
