"use client";

import { EmissionFactor } from "@/types";
import { ColumnDef } from "@tanstack/react-table";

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
      const { factor, unit } = row.original;
      return (
        <span>
          {factor}{" "}
          <span className="text-muted-foreground text-xs">kgCO₂e/{unit}</span>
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
  {
    accessorKey: "isActive",
    header: "상태",
    cell: ({ row }) =>
      row.original.isActive ? (
        <span className="inline-flex items-center rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-700">
          활성
        </span>
      ) : (
        <span className="inline-flex items-center rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
          비활성
        </span>
      ),
  },
];
