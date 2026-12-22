import { useSyncExternalStore } from "react";
import s1 from "@/assets/showcase-1.jpg";
import s2 from "@/assets/showcase-2.jpg";
import s3 from "@/assets/showcase-3.jpg";
import s4 from "@/assets/showcase-4.jpg";
import s5 from "@/assets/showcase-5.jpg";
import s6 from "@/assets/showcase-6.jpg";

export type Generation = {
  id: string;
  src: string;
  prompt: string;
  createdAt: number;
  favorite: boolean;
};

export type StudioState = {
  credits: number;
  creditsMax: number;
  generations: Generation[];
  prompts: string[];
  draftPrompt: string | null;
};

const STORAGE_KEY = "lumen.studio.v1";

const seedPrompts = [
  "Neon rain in Tokyo, cinematic",
  "Editorial portrait, film grain",
  "Chrome liquid form study",
  "Wolf, moonlit teal forest",
];

const seedGenerations = (): Generation[] => {
  const now = Date.now();
  return [s1, s2, s3, s4, s5, s6, s2, s4].map((src, i) => ({
    id: `seed-${i}`,
    src,
    prompt: seedPrompts[i % seedPrompts.length],
    createdAt: now - i * 3_600_000,
    favorite: i === 1 || i === 4,
  }));
};

const initial = (): StudioState => ({
  credits: 2340,
  creditsMax: 3500,
  generations: seedGenerations(),
  prompts: seedPrompts,
  draftPrompt: null,
});

let state: StudioState = initial();
let hydrated = false;
const listeners = new Set<() => void>();

const isBrowser = typeof window !== "undefined";

function hydrate() {
  if (hydrated || !isBrowser) return;
  hydrated = true;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StudioState>;
      state = { ...state, ...parsed };
    }
  } catch {
    // ignore
  }
}

function persist() {
  if (!isBrowser) return;
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        credits: state.credits,
        creditsMax: state.creditsMax,
        generations: state.generations.slice(0, 60),
        prompts: state.prompts.slice(0, 20),
      }),
    );
  } catch {
    // ignore
  }
}

function set(next: Partial<StudioState>) {
  state = { ...state, ...next };
  persist();
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  hydrate();
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function useStudio<T>(selector: (s: StudioState) => T): T {
  return useSyncExternalStore(
    subscribe,
    () => {
      hydrate();
      return selector(state);
    },
    () => selector(initial()),
  );
}

export const studio = {
  get: () => state,
  addGeneration(gen: Omit<Generation, "id" | "createdAt" | "favorite"> & { favorite?: boolean }) {
    const item: Generation = {
      id: `gen-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      createdAt: Date.now(),
      favorite: false,
      ...gen,
    };
    set({ generations: [item, ...state.generations].slice(0, 60) });
    return item;
  },
  toggleFavorite(id: string) {
    set({
      generations: state.generations.map((g) =>
        g.id === id ? { ...g, favorite: !g.favorite } : g,
      ),
    });
  },
  setDraftPrompt(prompt: string | null) {
    set({ draftPrompt: prompt });
  },
  addPrompt(prompt: string) {
    const trimmed = prompt.trim();
    if (!trimmed) return;
    const next = [trimmed, ...state.prompts.filter((p) => p !== trimmed)].slice(0, 12);
    set({ prompts: next });
  },
  spendCredits(n: number) {
    set({ credits: Math.max(0, state.credits - n) });
  },
  addCredits(n: number) {
    const credits = state.credits + n;
    const creditsMax = Math.max(state.creditsMax, credits);
    set({ credits, creditsMax });
  },

};

export async function downloadImage(src: string, filename = "lumen.jpg") {
  try {
    const res = await fetch(src);
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  } catch {
    window.open(src, "_blank");
  }
}
