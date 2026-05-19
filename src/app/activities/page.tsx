"use client";

import { useActivitiesData } from "@/hooks/queries/use-activities-data";
import Loading from "../loading";
import ActivityList from "@/components/activities/activity-list";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { PlusIcon } from "lucide-react";
import { useEmissionFactorsData } from "@/hooks/queries/use-emission-factors-data";
import ActivityEditorModal from "@/components/activities/activity-editor-modal";

export default function Page() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const {
    data: activities,
    isLoading: isActivitiesLoading,
    isError: isActivitiesError,
  } = useActivitiesData();

  const {
    data: emissionFactors,
    isLoading: isEmissionFactorsLoading,
    isError: isEmissionFactorsError,
  } = useEmissionFactorsData();

  if (isActivitiesLoading || isEmissionFactorsLoading) return <Loading />;
  if (isActivitiesError) throw new Error("활동 데이터를 불러오지 못했습니다.");
  if (isEmissionFactorsError)
    throw new Error("배출 계수 데이터를 불러오지 못했습니다.");

  return (
    <>
      <div className="flex flex-col gap-4">
        <div className="flex justify-between">
          <h1 className="px-2 text-2xl font-bold">활동데이터</h1>
          <Button size="lg" onClick={() => setIsModalOpen(true)}>
            <PlusIcon />
            활동 데이터 추가
          </Button>
        </div>
        <ActivityList activities={activities ?? []} />
        <ActivityEditorModal
          open={isModalOpen}
          onOpenChange={setIsModalOpen}
          emissionFactors={emissionFactors ?? []}
        />
      </div>
    </>
  );
}
