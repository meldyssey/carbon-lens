"use client";

import { Activity, ActivityType } from "@/types";
import { ColumnDef } from "@tanstack/react-table";

const UNIT_MAP: Record<ActivityType, string> = {
  전기: "kWh",
  원소재: "kg",
  운송: "ton-km",
};

export const columns: ColumnDef<Activity>[] = [
  {
    accessorKey: "date",
    header: "일자",
  },
  {
    accessorKey: "productId",
    header: "제품명",
  },
  {
    accessorKey: "type",
    header: "활동 유형",
  },
  {
    accessorKey: "description",
    header: "설명",
  },
  {
    accessorKey: "amount",
    header: "량",
  },
  {
    id: "unit",
    header: "단위",
    cell: ({ row }) => UNIT_MAP[row.original.type],
  },
];
