"use client";

import { MonthEmissionChart } from "@/components/dashboard/month-emission-chart";
import SummaryCards from "@/components/dashboard/summary-cards";
import { useActivitiesData } from "@/hooks/queries/use-activities-data";
import { useEmissionFactorsData } from "@/hooks/queries/use-emission-factors-data";
import { calculateEmissions } from "@/lib/utils";
import Loading from "./loading";
import { useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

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

  const availableYears = activities
    ? [...new Set(activities.map((a) => a.date.slice(0, 4)))].sort((a, b) =>
        b.localeCompare(a),
      )
    : [];

  const [selectedYear, setSelectedYear] = useState<string | null>(null);
  const year = selectedYear ?? availableYears[0] ?? "";

  if (isActivitiesLoading || isEmissionFactorsLoading) return <Loading />;
  if (isActivitiesError) throw new Error("활동 데이터를 불러오지 못했습니다.");
  if (isEmissionFactorsError)
    throw new Error("배출 계수 데이터를 불러오지 못했습니다.");

  const allResults =
    !activities || !emissionFactors
      ? []
      : calculateEmissions({ activities, emissionFactors });

  const emissionResults = allResults.filter((r) =>
    r.activity.date.startsWith(year),
  );

  return (
    <>
      <div className="flex justify-between">
        <h1 className="px-2 text-2xl font-bold">대시보드</h1>
        <Select value={year} onValueChange={setSelectedYear}>
          <SelectTrigger className="w-28">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {availableYears.map((y) => (
              <SelectItem key={y} value={y}>
                {y}년
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <SummaryCards results={emissionResults} year={year} />
      <MonthEmissionChart results={emissionResults} year={year} />
    </>
  );
}
