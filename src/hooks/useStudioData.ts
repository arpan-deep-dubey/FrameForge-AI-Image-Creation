import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  deleteGenerationFn,
  generateImageFn,
  getStudioOverview,
  getUserSettingsFn,
  toggleFavoriteFn,
  updateUserSettingsFn,
  type StudioOverview,
  type UserSettings,
} from "@/lib/studio-api.functions";
import type { AspectRatioId, StylePreset } from "@/lib/generation-config";

export const STUDIO_QUERY_KEY = ["studio", "overview"] as const;
export const SETTINGS_QUERY_KEY = ["studio", "settings"] as const;

export function useStudioOverview() {
  return useQuery({
    queryKey: STUDIO_QUERY_KEY,
    queryFn: () => getStudioOverview(),
    staleTime: 30_000,
  });
}

export function useGenerateImage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: {
      prompt: string;
      style: StylePreset;
      aspectRatio: AspectRatioId;
      steps: number;
    }) => generateImageFn({ data: input }),
    onSuccess: (res) => {
      qc.setQueryData<StudioOverview>(STUDIO_QUERY_KEY, (prev) => {
        if (!prev) return prev;
        const generations = [res.generation, ...prev.generations];
        const recentPrompts = [
          res.generation.prompt,
          ...prev.recentPrompts.filter((p) => p !== res.generation.prompt),
        ].slice(0, 12);
        return {
          ...prev,
          credits: res.credits,
          totalGenerations: generations.length,
          recentPrompts,
          generations,
        };
      });
      toast.success("Image generated successfully");
    },
    onError: (err) => {
      qc.invalidateQueries({ queryKey: STUDIO_QUERY_KEY });
      toast.error(err instanceof Error ? err.message : "Image generation failed.");
    },
  });
}

export function useToggleFavorite() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: { id: string; favorite: boolean }) =>
      toggleFavoriteFn({ data: input }),
    onMutate: async ({ id, favorite }) => {
      await qc.cancelQueries({ queryKey: STUDIO_QUERY_KEY });
      const previous = qc.getQueryData<StudioOverview>(STUDIO_QUERY_KEY);
      qc.setQueryData<StudioOverview>(STUDIO_QUERY_KEY, (prev) => {
        if (!prev) return prev;
        const generations = prev.generations.map((g) =>
          g.id === id ? { ...g, favorite } : g,
        );
        return {
          ...prev,
          generations,
          favoriteCount: generations.filter((g) => g.favorite).length,
        };
      });
      return { previous };
    },
    onError: (err, _vars, ctx) => {
      if (ctx?.previous) qc.setQueryData(STUDIO_QUERY_KEY, ctx.previous);
      toast.error(err instanceof Error ? err.message : "Could not update favorite.");
    },
  });
}

export function useDeleteGeneration() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteGenerationFn({ data: { id } }),
    onSuccess: ({ id }) => {
      qc.setQueryData<StudioOverview>(STUDIO_QUERY_KEY, (prev) => {
        if (!prev) return prev;
        const generations = prev.generations.filter((g) => g.id !== id);
        return {
          ...prev,
          generations,
          totalGenerations: generations.length,
          favoriteCount: generations.filter((g) => g.favorite).length,
        };
      });
      toast.success("Creation deleted");
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Could not delete creation.");
    },
  });
}

export function useUserSettings() {
  return useQuery({
    queryKey: SETTINGS_QUERY_KEY,
    queryFn: () => getUserSettingsFn(),
    staleTime: 60_000,
  });
}

export function useUpdateUserSettings() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (next: UserSettings) => updateUserSettingsFn({ data: next }),
    onMutate: async (next) => {
      await qc.cancelQueries({ queryKey: SETTINGS_QUERY_KEY });
      const prev = qc.getQueryData<UserSettings>(SETTINGS_QUERY_KEY);
      qc.setQueryData<UserSettings>(SETTINGS_QUERY_KEY, next);
      return { prev };
    },
    onSuccess: () => {
      toast.success("Settings saved");
    },
    onError: (err, _vars, ctx) => {
      if (ctx?.prev) qc.setQueryData(SETTINGS_QUERY_KEY, ctx.prev);
      toast.error(err instanceof Error ? err.message : "Could not save settings.");
    },
  });
}
