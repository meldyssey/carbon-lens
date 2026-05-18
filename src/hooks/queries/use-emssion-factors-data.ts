import { fetchEmissionFactors } from "@/lib/api";
import { useQuery } from "@tanstack/react-query";

export function useEmissionFactorsData() {
  return useQuery({
    queryFn: fetchEmissionFactors,
    queryKey: ["emissionFactors"],
  });
}
