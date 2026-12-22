import { useSyncExternalStore } from "react";
import { extensionForContentType, type AspectRatioId, type StylePreset } from "./generation-config";

/**
 * Tiny in-memory handoff for clicking "Regenerate" or a recent prompt
 * before navigating to /generate.
 *
 * All real credits, images, favorites, prompts, and settings now live
 * securely in Supabase PostgreSQL + private Storage (NOT localStorage).
 */
export type DraftGeneration = {
  prompt: string;
  style?: StylePreset;
  aspectRatio?: AspectRatioId;
};

let draft: DraftGeneration | null = null;
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((l) => l());
}

export const draftStore = {
  get: () => draft,
  set(next: DraftGeneration | null) {
    draft = next;
    notify();
  },
  consume(): DraftGeneration | null {
    const current = draft;
    draft = null;
    notify();
    return current;
  },
};

export function useDraftGeneration(): DraftGeneration | null {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => draft,
    () => null,
  );
}

/**
 * Downloads a generated image using the real file extension matching its MIME type.
 */
export async function downloadImage(src: string, baseName = "frameforge", contentType?: string) {
  try {
    const res = await fetch(src);
    if (!res.ok) throw new Error("Download failed");
    const blob = await res.blob();
    const mime = contentType || blob.type || "image/jpeg";
    const ext = extensionForContentType(mime);
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${baseName}.${ext}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  } catch {
    window.open(src, "_blank", "noopener,noreferrer");
  }
}

export function downloadJson(data: unknown, filename = "frameforge-export.json") {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
