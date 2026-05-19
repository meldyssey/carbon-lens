"use client";

import { ActivityType, EmissionFactor } from "@/types";
import { ColumnDef } from "@tanstack/react-table";

const UNIT_MAP: Record<ActivityType, string> = {
  전기: "kgCO₂e/kWh",
  원소재: "kgCO₂e/kg",
  운송: "kgCO₂e/ton-km",
};

export const columns: ColumnDef<EmissionFactor>[] = [
  {
    accessorKey: "type",
    header: "활동 유형",
  },
  {
    accessorKey: "name",
    header: "이름",
  },
  {
    accessorKey: "factor",
    header: "배출 계수",
    cell: ({ row }) => {
      const { factor, type } = row.original;
      return (
        <span>
          {factor}{" "}
          <span className="text-muted-foreground text-xs">
            {UNIT_MAP[type]}
          </span>
        </span>
      );
    },
  },
  {
    accessorKey: "scope",
    header: "Scope",
  },
  {
    accessorKey: "effectiveDate",
    header: "적용일",
  },
];
