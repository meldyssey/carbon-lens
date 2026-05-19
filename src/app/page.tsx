"use client";

import { MonthEmissionChart } from "@/components/dashboard/month-emission-chart";
import SummaryCards from "@/components/dashboard/summary-cards";
import { useActivitiesData } from "@/hooks/queries/use-activities-data";
import { useEmissionFactorsData } from "@/hooks/queries/use-emssion-factors-data";
import { calculateEmissions } from "@/lib/utils";
import Loading from "./loading";

export default function Home() {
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

  const emissionResults =
    !activities || !emissionFactors
      ? []
      : calculateEmissions({ activities, emissionFactors });

  return (
    <>
      <h1 className="px-2 text-2xl font-bold">대시보드</h1>
      <SummaryCards results={emissionResults} />
      <MonthEmissionChart results={emissionResults} />
    </>
  );
}
