"use client";

import { useEffect, useState } from "react";
import { EmissionFactor } from "@/types";
import { useCreateActivity } from "@/hooks/mutations/use-create-activity";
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

type FormErrors = Partial<
  Record<"date" | "type" | "description" | "amount", string>
>;

export default function ActivityEditorModal({
  open,
  onOpenChange,
  emissionFactors,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  emissionFactors: EmissionFactor[];
}) {
  const [date, setDate] = useState("");
  const [type, setType] = useState("");
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});

  const {
    mutate,
    isPending,
    isError,
    error,
    reset: resetMutation,
  } = useCreateActivity();

  const activeFactors = emissionFactors.filter((ef) => ef.isActive);
  const activityTypes = [...new Set(activeFactors.map((ef) => ef.type))];

  const filteredFactors = type
    ? activeFactors.filter((ef) => ef.type === type)
    : [];

  const selectedUnit = filteredFactors[0]?.unit ?? "";

  useEffect(() => {
    if (!open) {
      setDate("");
      setType("");
      setDescription("");
      setAmount("");
      setErrors({});
      resetMutation();
    }
  }, [open, resetMutation]);

  function validate(): boolean {
    const newErrors: FormErrors = {};
    if (!date) newErrors.date = "일자를 입력해주세요.";
    if (!type) newErrors.type = "활동 유형을 선택해주세요.";
    if (!description.trim()) newErrors.description = "설명을 입력해주세요.";
    if (!amount || Number(amount) <= 0)
      newErrors.amount = "0보다 큰 값을 입력해주세요.";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate() || !type) return;
    mutate(
      { date, type, description, amount: Number(amount), unit: selectedUnit, productId: "CT-045" },
      { onSuccess: () => onOpenChange(false) },
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>활동 데이터 추가</DialogTitle>
          <DialogDescription className="sr-only">
            활동 데이터를 입력하고 저장합니다.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <FieldGroup>
            <Field>
              <FieldTitle>일자</FieldTitle>
              <Input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
              <FieldError>{errors.date}</FieldError>
            </Field>

            <Field>
              <FieldTitle>활동 유형</FieldTitle>
              <Select
                value={type}
                onValueChange={(v) => {
                  setType(v);
                  setDescription("");
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="선택해주세요" />
                </SelectTrigger>
                <SelectContent>
                  {activityTypes.map((t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FieldError>{errors.type}</FieldError>
            </Field>

            <Field>
              <FieldTitle>설명</FieldTitle>
              <Select
                value={description}
                onValueChange={setDescription}
                disabled={!type}
              >
                <SelectTrigger>
                  <SelectValue
                    placeholder={
                      type ? "선택해주세요" : "활동 유형을 먼저 선택해주세요"
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  {filteredFactors.map((ef) => (
                    <SelectItem key={ef.name} value={ef.name}>
                      {ef.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FieldError>{errors.description}</FieldError>
            </Field>

            <Field>
              <FieldTitle>
                량
                {selectedUnit && (
                  <span className="text-muted-foreground ml-1 font-normal">
                    ({selectedUnit})
                  </span>
                )}
              </FieldTitle>
              <Input
                type="number"
                min={0}
                step="any"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0"
              />
              <FieldError>{errors.amount}</FieldError>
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
