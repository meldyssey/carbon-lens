import { createEmissionFactor } from "@/lib/api";
import { EmissionFactor, UseMutationCallback } from "@/types";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export function useCreateEmissionFactor(callbacks?: UseMutationCallback) {
  const QueryClient = useQueryClient();

  return useMutation({
    mutationFn: createEmissionFactor,
    onSuccess: (newEmissionFactor) => {
      QueryClient.setQueryData<EmissionFactor[]>(
        ["emissionFactors"],
        (prevEmissionFactor) => {
          if (!prevEmissionFactor) return [newEmissionFactor];
          return [...prevEmissionFactor, newEmissionFactor];
        },
      );
      if (callbacks?.onSuccess) callbacks.onSuccess();
    },
    onError: (error) => {
      if (callbacks?.onError) callbacks.onError(error);
    },
  });
}
