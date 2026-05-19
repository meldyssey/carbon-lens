import { createEmissionFactor } from "@/lib/api";
import { UseMutationCallback } from "@/types";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export function useCreateEmissionFactor(callbacks?: UseMutationCallback) {
  const QueryClient = useQueryClient();

  return useMutation({
    mutationFn: createEmissionFactor,
    onSuccess: () => {
      QueryClient.invalidateQueries({ queryKey: ["emissionFactors"] });
      if (callbacks?.onSuccess) callbacks.onSuccess();
    },

    onError: (error) => {
      if (callbacks?.onError) callbacks.onError(error);
    },
  });
}
