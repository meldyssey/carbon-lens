import { createActivity } from "@/lib/api";
import { Activity, UseMutationCallback } from "@/types";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export function useCreateActivity(callbacks?: UseMutationCallback) {
  const QueryClient = useQueryClient();

  return useMutation({
    mutationFn: createActivity,
    onSuccess: (newActivity) => {
      QueryClient.setQueryData<Activity[]>(["activities"], (prevActivities) => {
        if (!prevActivities) return [newActivity];
        return [...prevActivities, newActivity];
      });
      if (callbacks?.onSuccess) callbacks.onSuccess();
    },
    onError: (error) => {
      if (callbacks?.onError) callbacks.onError(error);
    },
  });
}
