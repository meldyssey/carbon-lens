import { EmissionFactor } from "@/types";
import { columns } from "./emission-factor-list-columns";
import { DataTable } from "../ui/data-table";

export default function EmissionList({
  emissionFactors,
}: {
  emissionFactors: EmissionFactor[];
}) {
  return (
    <>
      <DataTable columns={columns} data={emissionFactors} />
    </>
  );
}
