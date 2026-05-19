export interface Activity {
  id: string;
  date: string; // "2025-01-01"
  type: string; // "전기", "원소재", "운송" 등
  description: string; // "한국전력", "플라스틱 1" 등
  amount: number;
  unit: string; // "kWh", "kg", "ton-km" 등
  productId: string; // 확장성을 위해 포함 (현재: "CT-045")
}

export type GhgScope = 1 | 2 | 3;

export interface EmissionFactor {
  id: string;
  type: string; // "전기", "원소재", "운송" 등
  name: string; // "한국전력", "플라스틱 1" 등
  unit: string; // "kWh", "kg", "ton-km" 등
  factor: number; // kgCO₂e / 단위
  scope: GhgScope; // 1: 직접, 2: 구매 전기/열, 3: 기타 간접
  effectiveDate: string; // "2025-01-01"
  isActive: boolean; // 현재 유효한 계수 여부 (버전 이력 관리)
}

export interface EmissionResult {
  activity: Activity;
  factor: EmissionFactor;
  emissionKgCo2e: number; // amount × factor
}

export type UseMutationCallback = {
  onSuccess?: () => void;
  onError?: (error: Error) => void;
  onMutate?: () => void;
  onSettled?: () => void;
};
