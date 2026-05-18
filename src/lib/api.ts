import { Activity, EmissionFactor } from "@/types";
import { activities, emissionFactors } from "./seed";

let _activities = [...activities];
let _emissionFactors = [...emissionFactors];

const delay = (ms: number) => new Promise((res) => setTimeout(res, ms));
const jitter = () => 200 + Math.random() * 600;
const maybeFail = () => Math.random() < 0.15;

export async function fetchActivities() {
  await delay(jitter());
  return _activities;
}

export async function fetchEmissionFactors() {
  await delay(jitter());
  return _emissionFactors;
}

export async function createActivity(activity: Omit<Activity, "id">) {
  await delay(jitter());
  if (maybeFail()) throw new Error("Save failed");
  const created = { ...activity, id: crypto.randomUUID() };
  _activities = [..._activities, created];
  return created;
}

export async function createOrUpdateEmissionFactors(
  emissionFactor: Omit<EmissionFactor, "id"> & { id?: string },
) {
  await delay(jitter());
  if (maybeFail()) throw new Error("Save failed");
  if (emissionFactor.id) {
    _emissionFactors = _emissionFactors.map((v) =>
      v.id === emissionFactor.id ? (emissionFactor as EmissionFactor) : v,
    );
    return emissionFactor as EmissionFactor;
  }
  const created = { ...emissionFactor, id: crypto.randomUUID() };
  _emissionFactors = [..._emissionFactors, created];
  return created;
}
