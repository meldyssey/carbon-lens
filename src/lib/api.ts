import { Activity, EmissionFactor } from "@/types";
import { activities, emissionFactors } from "./seed";

let _activities = [...activities];
let _emissionFactors = [...emissionFactors];

const delay = (ms: number) => new Promise((res) => setTimeout(res, ms));
const jitter = () => 200 + Math.random() * 600;
const maybeFail = () => Math.random() < 0.15;

export async function fetchActivities() {
  await delay(jitter());
  return _activities.sort((a, b) => b.date.localeCompare(a.date));
}

export async function fetchEmissionFactors() {
  await delay(jitter());
  return _emissionFactors.sort((a, b) =>
    b.effectiveDate.localeCompare(a.effectiveDate),
  );
}

export async function createActivity(activity: Omit<Activity, "id">) {
  await delay(jitter());
  if (maybeFail()) throw new Error("Save failed");
  const created = { ...activity, id: crypto.randomUUID() };
  _activities = [..._activities, created];
  return created;
}

export async function createEmissionFactor(
  emissionFactor: Omit<EmissionFactor, "id">,
) {
  await delay(jitter());
  if (maybeFail()) throw new Error("Save failed");
  const created = { ...emissionFactor, id: crypto.randomUUID() };
  _emissionFactors = [..._emissionFactors, created];
  return created;
}
