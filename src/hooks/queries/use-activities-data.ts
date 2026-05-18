import { fetchActivities } from "@/lib/api";
import { useQuery } from "@tanstack/react-query";

export function useActivitiesData() {
  return useQuery({
    queryFn: fetchActivities,
    queryKey: ["activities"],
  });
}
