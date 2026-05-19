"use client";

import { Activity } from "@/types";
import { ColumnDef } from "@tanstack/react-table";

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
    accessorKey: "unit",
    header: "단위",
  },
];
