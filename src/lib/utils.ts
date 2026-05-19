import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { Activity, EmissionFactor } from "@/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function calculateEmissions({
  activities,
  emissionFactors,
}: {
  activities: Activity[];
  emissionFactors: EmissionFactor[];
}) {
  return activities
    .map((activity) => {
      const factor = emissionFactors.find(
        (ef) => ef.type === activity.type && ef.name === activity.description && ef.isActive,
      );
      if (!factor) return null;
      return {
        activity,
        factor,
        emissionKgCo2e: activity.amount * factor.factor,
      };
    })
    .filter((r) => r !== null);
}
