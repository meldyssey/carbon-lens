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

function computeIsActive(factors: EmissionFactor[]): EmissionFactor[] {
  const latestByKey = new Map<string, string>();
  for (const f of factors) {
    const key = `${f.type}|${f.name}|${f.scope}`;
    const current = latestByKey.get(key);
    if (!current || f.effectiveDate > current) {
      latestByKey.set(key, f.effectiveDate);
    }
  }
  return factors.map((f) => ({
    ...f,
    isActive:
      f.effectiveDate === latestByKey.get(`${f.type}|${f.name}|${f.scope}`),
  }));
}

export async function fetchEmissionFactors() {
  await delay(jitter());
  return computeIsActive(_emissionFactors).sort((a, b) =>
    b.effectiveDate.localeCompare(a.effectiveDate),
  );
}

export async function createActivity(activity: Omit<Activity, "id">) {
  await delay(jitter());
  if (maybeFail())
    throw new Error(
      "활동 데이터 생성에 실패했습니다. 잠시 후 다시 시도해주세요.",
    );
  const created = { ...activity, id: crypto.randomUUID() };
  _activities = [..._activities, created];
  return created;
}

export async function createEmissionFactor(
  emissionFactor: Omit<EmissionFactor, "id" | "isActive">,
) {
  await delay(jitter());
  if (maybeFail())
    throw new Error("배출계수 생성에 실패했습니다. 잠시 후 다시 시도해주세요.");
  const created = {
    ...emissionFactor,
    id: crypto.randomUUID(),
    isActive: false,
  };
  _emissionFactors = [..._emissionFactors, created];
  return created;
}
