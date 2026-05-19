"use client";

import { useEffect, useState } from "react";
import { EmissionFactor, GhgScope } from "@/types";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldTitle,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCreateEmissionFactor } from "@/hooks/mutations/use-create-emission-factor";




const SCOPE_LABELS: Record<GhgScope, string> = {
  1: "Scope 1 — 직접 배출",
  2: "Scope 2 — 구매 전기/열",
  3: "Scope 3 — 기타 간접",
};

type FormErrors = Partial<
  Record<"type" | "name" | "unit" | "factor" | "scope" | "effectiveDate", string>
>;

export default function EmissionFactorsEditorModal({
  open,
  onOpenChange,
  emissionFactors,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  emissionFactors: EmissionFactor[];
}) {
  const [type, setType] = useState("");
  const [name, setName] = useState("");
  const [unit, setUnit] = useState("");
  const [factor, setFactor] = useState("");
  const [scope, setScope] = useState<GhgScope | "">("");
  const [effectiveDate, setEffectiveDate] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});

  const {
    mutate,
    isPending,
    isError,
    error,
    reset: resetMutation,
  } = useCreateEmissionFactor();

  const activityTypes = [...new Set(emissionFactors.map((ef) => ef.type))];

  useEffect(() => {
    if (!open) {
      setType("");
      setName("");
      setUnit("");
      setFactor("");
      setScope("");
      setEffectiveDate("");
      setErrors({});
      resetMutation();
    }
  }, [open, resetMutation]);

  function validate(): boolean {
    const newErrors: FormErrors = {};
    if (!type.trim()) newErrors.type = "활동 유형을 입력해주세요.";
    if (!name.trim()) newErrors.name = "이름을 입력해주세요.";
    if (!unit.trim()) newErrors.unit = "단위를 입력해주세요.";
    if (!factor || Number(factor) <= 0)
      newErrors.factor = "0보다 큰 값을 입력해주세요.";
    if (!scope) newErrors.scope = "GHG 스코프를 선택해주세요.";
    if (!effectiveDate) newErrors.effectiveDate = "적용 시작일을 입력해주세요.";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate() || !scope) return;
    mutate(
      {
        type: type.trim(),
        name: name.trim(),
        unit: unit.trim(),
        factor: Number(factor),
        scope,
        effectiveDate,
      },
      { onSuccess: () => onOpenChange(false) },
    );
  }

  const existingFactorsForType = type
    ? emissionFactors.filter((ef) => ef.type === type)
    : [];

  const existingNamesForType = [...new Set(existingFactorsForType.map((ef) => ef.name))];

  function handleNameChange(value: string) {
    setName(value);
    const match = existingFactorsForType.find((ef) => ef.name === value);
    if (match) setUnit(match.unit);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>배출 계수 추가</DialogTitle>
          <DialogDescription className="sr-only">
            배출 계수를 입력하고 저장합니다.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <FieldGroup>
            <Field>
              <FieldTitle>활동 유형</FieldTitle>
              <Input
                type="text"
                value={type}
                onChange={(e) => setType(e.target.value)}
                placeholder="예: 전기, 원소재, 운송"
                list="existing-types"
              />
              <datalist id="existing-types">
                {activityTypes.map((t) => (
                  <option key={t} value={t} />
                ))}
              </datalist>
              <FieldError>{errors.type}</FieldError>
            </Field>

            <Field>
              <FieldTitle>이름</FieldTitle>
              <Input
                type="text"
                value={name}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder={
                  existingNamesForType.length > 0
                    ? `예: ${existingNamesForType[0]}`
                    : "예: 한국전력"
                }
                list="existing-names"
              />
              {existingNamesForType.length > 0 && (
                <datalist id="existing-names">
                  {existingNamesForType.map((n) => (
                    <option key={n} value={n} />
                  ))}
                </datalist>
              )}
              <FieldError>{errors.name}</FieldError>
            </Field>

            <Field>
              <FieldTitle>단위</FieldTitle>
              <Input
                type="text"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                placeholder="예: kWh, kg, ton-km"
                list="existing-units"
              />
              {(() => {
                const units = [...new Set(emissionFactors.map((ef) => ef.unit))];
                return (
                  <datalist id="existing-units">
                    {units.map((u) => (
                      <option key={u} value={u} />
                    ))}
                  </datalist>
                );
              })()}
              <FieldError>{errors.unit}</FieldError>
            </Field>

            <Field>
              <FieldTitle>
                배출 계수
                {unit && (
                  <span className="text-muted-foreground ml-1 font-normal">
                    (kgCO₂e/{unit})
                  </span>
                )}
              </FieldTitle>
              <Input
                type="number"
                min={0}
                step="any"
                value={factor}
                onChange={(e) => setFactor(e.target.value)}
                placeholder="0.000"
              />
              <FieldError>{errors.factor}</FieldError>
            </Field>

            <Field>
              <FieldTitle>GHG 스코프</FieldTitle>
              <Select
                value={scope ? String(scope) : ""}
                onValueChange={(v) => setScope(Number(v) as GhgScope)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="선택해주세요" />
                </SelectTrigger>
                <SelectContent>
                  {([1, 2, 3] as GhgScope[]).map((s) => (
                    <SelectItem key={s} value={String(s)}>
                      {SCOPE_LABELS[s]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FieldError>{errors.scope}</FieldError>
            </Field>

            <Field>
              <FieldTitle>적용 시작일</FieldTitle>
              <Input
                type="date"
                value={effectiveDate}
                onChange={(e) => setEffectiveDate(e.target.value)}
              />
              <FieldError>{errors.effectiveDate}</FieldError>
            </Field>

            {isError && (
              <FieldError>
                {error?.message ?? "저장에 실패했습니다. 다시 시도해주세요."}
              </FieldError>
            )}
          </FieldGroup>

          <DialogFooter className="mt-6">
            <DialogClose asChild>
              <Button variant="outline" type="button">
                취소
              </Button>
            </DialogClose>
            <Button type="submit" disabled={isPending}>
              {isPending ? "저장 중..." : "저장"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
