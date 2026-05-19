"use client";

import Loading from "../loading";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { PlusIcon } from "lucide-react";
import { useEmissionFactorsData } from "@/hooks/queries/use-emission-factors-data";
import EmissionList from "@/components/emission-factors/emission-factor-list";
import EmissionFactorsEditorModal from "@/components/emission-factors/emission-factor-editor-modal";

export default function Page() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const {
    data: emissionFactors,
    isLoading: isEmissionFactorsLoading,
    isError: isEmissionFactorsError,
  } = useEmissionFactorsData();

  if (isEmissionFactorsLoading) return <Loading />;
  if (isEmissionFactorsError)
    throw new Error("배출 계수 데이터를 불러오지 못했습니다.");

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-between">
        <h1 className="px-2 text-2xl font-bold">배출계수</h1>
        <Button size="lg" onClick={() => setIsModalOpen(true)}>
          <PlusIcon />
          배출계수 추가
        </Button>
      </div>
      <EmissionList emissionFactors={emissionFactors ?? []} />
      <EmissionFactorsEditorModal
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        emissionFactors={emissionFactors ?? []}
      />
    </div>
  );
}
